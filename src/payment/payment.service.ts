import { BadRequestException, Injectable } from '@nestjs/common';
import {
  CreatePaymentDto,
  UpdatePaymentDto,
  PaymentPaginationDto,
  PaymentDetailDto,
} from './dto';

import { Payment, PaymentDetails } from './entities';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { Between, DataSource, Like, Repository } from 'typeorm';
import { PaginatedDto } from 'src/common/dto';

import { Order } from '../order/entities';
import { Client } from '../client/entities';
import { helper } from '../common/helpers';
@Injectable()
export class PaymentService {
  constructor(
    @InjectRepository(Client)
    private clientRepo: Repository<Client>,
    @InjectRepository(Order)
    private orderRepo: Repository<Order>,

    @InjectRepository(Payment)
    private paymentRepo: Repository<Payment>,
    @InjectRepository(PaymentDetails)
    private paymentDetailRepo: Repository<PaymentDetails>,
    @InjectDataSource() private dataSource: DataSource,
    private helper: helper,
  ) {}

  async generateNo(type: string): Promise<string> {
    const range: any = this.helper.getFinancialYearRange();
    //range.payment_type = type;
    let itemCount = await this.paymentRepoFinYearCount(range);
    itemCount = +itemCount + 1;
    const orderNumber = await this.helper.generateNo(type, itemCount);
    return orderNumber;
  }

  async paymentRepoFinYearCount(params: any): Promise<any> {
    const options: any = {};

    if (params.client_id) {
      options.where = options.where || [];
      options.where.push({
        client_id: params.client_id,
      });
    }

    if (params.vendor_id) {
      options.where = options.where || [];
      options.where.push({
        vendor_id: params.vendor_id,
      });
    }
    if (params.payment_type) {
      options.where = options.where || [];
      options.where.push({
        payment_type: params.payment_type,
      });
    }

    if (params.status) {
      options.where = options.where || [];
      options.where.push({
        status: params.status,
      });
    }

    if (params.startDate && params.endDate) {
      options.where = options.where || [];
      options.where.push({
        createdAt: Between(params.startDate, params.endDate),
      });
    }
    console.log('options', options, 'params', params);

    // convert or to and
    if (options.where) {
      const whereArray = options.where;
      delete options.where;
      const whereObject = whereArray.reduce((acc, obj) => {
        return { ...acc, ...obj };
      }, {});
      options.where = whereObject;
    }

    // const [data, itemCount] = await this.paymentRepo.findAndCount(options);
    const count = await this.paymentRepo.count(options);

    //console.log('count', count);

    /***:- Return PaginatedDto  -:***/
    return count;
  }

  async create(dto: CreatePaymentDto) {
    const queryRunner = this.paymentRepo.manager.connection.createQueryRunner();

    // Start a new transaction
    await queryRunner.startTransaction();

    try {
      const paymentDetails = dto.paymentDetails;
      const amount = dto.amount;
      const deductedAmount = dto.deducted_amount;
      const tdsCharges = dto.tds_charges;

      // Generate payment receipt number
      dto.money_receipt_no = await this.generateNo('PR');

      let itemTotalCount = 0;
      for (const key in paymentDetails) {
        if (Object.prototype.hasOwnProperty.call(paymentDetails, key)) {
          const element = paymentDetails[key];
          itemTotalCount += element.amount;
        }
      }

      let adv_deposit = 0;
      const crAndDrCount = await this.crAndDrCount(dto.client_id);

      if (crAndDrCount) {
        if (amount > itemTotalCount + deductedAmount) {
          adv_deposit = amount - (deductedAmount + tdsCharges + itemTotalCount);
          dto.adv_amount = adv_deposit;
          dto.adv_tt = 'cr';
          dto.previous_amount = adv_deposit + crAndDrCount;
        } else {
          adv_deposit = amount - (deductedAmount + tdsCharges + itemTotalCount);
          dto.adv_amount = Math.abs(adv_deposit);
          dto.adv_tt = 'dr';
          dto.previous_amount = crAndDrCount - dto.adv_amount;
        }
      } else {
        if (amount > itemTotalCount + deductedAmount) {
          adv_deposit = amount - (deductedAmount + tdsCharges + itemTotalCount);
          dto.adv_amount = adv_deposit;
          dto.adv_tt = 'cr';
          dto.previous_amount = adv_deposit;
        }
      }

      // Insert payment info in the transaction
      const payInfo = await queryRunner.manager.save(Payment, dto);

      const payID = payInfo.id;

      // Iterate over payment details and save them as part of the transaction
      for (const item of paymentDetails) {
        item.payment_id = payID;

        const netAmount = await this.orderById(item.order_id);

        if (netAmount) {
          const totalPaidAmount = await this.orderAmountSum(item.order_id);

          const net_order_amount = +netAmount.net_order_amount || 0;
          const totalAmount =
            totalPaidAmount +
            (item.amount + item.absorb_charges + item.tds_charges);
          const dueAmount = net_order_amount - totalAmount;

          if (net_order_amount >= totalAmount) {
            const paymentDetail = await queryRunner.manager.save(
              PaymentDetails,
              item,
            );

            const is_paid = dueAmount === 0 ? 1 : 2;
            await queryRunner.manager.update(Order, item.order_id, {
              due_amount: dueAmount,
              is_paid,
            });
          } else {
            const msg = `Order id ${item.order_id} due amount: ${dueAmount} is greater than the total amount: ${totalAmount}`;
            throw new BadRequestException(msg);
          }
        }
      }

      // Commit the transaction
      await queryRunner.commitTransaction();

      // Return the saved payment info
      return await this.findOne(payID);
    } catch (error) {
      // Rollback the transaction if anything fails
      await queryRunner.rollbackTransaction();
      throw new BadRequestException(error);
    } finally {
      // Release the query runner, regardless of success or failure
      await queryRunner.release();
    }
  }

  async crAndDrCount(client_id: number, id?: number): Promise<number> {
    try {
      const params: any = {
        client_id,
      };
      let query = 'payment.client_id = :client_id AND payment.status =1 ';

      if (id) {
        params.id = id;
        query += ' AND id !=:id ';
      }
      const result = await this.paymentRepo
        .createQueryBuilder('payment')
        .where(query, params)
        .select('payment.adv_tt AS type')
        .addSelect('SUM(payment.adv_amount) AS totalAdvAmount')
        .groupBy('payment.adv_tt')
        .getRawMany();

      // Initialize totals
      let totalCr = 0;
      let totalDr = 0;

      // Check if result is defined and not empty
      if (result && result.length > 0) {
        // Sum the amounts based on type
        await result.forEach((record) => {
          const totalAdvAmount = parseFloat(record.totalAdvAmount) || 0; // Ensure it's a number

          if (record.type === 'cr') {
            totalCr += totalAdvAmount;
          } else if (record.type === 'dr') {
            totalDr += totalAdvAmount;
          }
        });
      }

      // Calculate available advance amount
      const availableAdvance = totalCr - totalDr;

      return availableAdvance;
    } catch (error) {
      console.error('Error fetching sum:', error);
      throw new Error('Unable to retrieve sum');
    }
  }

  async totalOrderDueAmount(client_id: number, id?: number): Promise<any> {
    try {
      const params: any = {
        client_id,
      };
      let query = 'orders.client_id = :client_id AND orders.status =1 ';

      if (id) {
        params.id = id;
        query += ' AND id !=:id ';
      }
      const result = await this.orderRepo
        .createQueryBuilder('orders')
        .where(query, params)
        .select('orders.client_id')
        .addSelect('SUM(orders.due_amount) AS totalDueAmount')
        .groupBy('orders.client_id')
        .getRawMany();

      const availableBal = await this.crAndDrCount(client_id);
      const dd = { ...result[0], availableBal };
      return {
        orders_client_id: dd.orders_client_id,
        totalDueAmount: dd.totalDueAmount,
        availableBal: dd.availableBal,
        total: dd.availableBal - dd.totalDueAmount,
      };
    } catch (error) {
      console.error('Error fetching sum:', error);
      throw new Error('Unable to retrieve sum');
    }
  }

  async orderDueAmount(orderId: number): Promise<any> {
    try {
      const netAmount = await this.orderById(orderId);
      const totalPaidAmount = await this.orderAmountSum(orderId);
      const net_order_amount = +netAmount.net_order_amount || 0;
      const dueAmount = net_order_amount - totalPaidAmount;
      return dueAmount.toFixed(2);
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async orderById(id: number): Promise<Order> {
    try {
      return await this.orderRepo.findOneOrFail({
        where: { id },
      });
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async lastPaymentInfo(client_id: number): Promise<Payment> {
    try {
      return await this.paymentRepo.findOne({
        where: { client_id },
        order: { id: 'desc' },
      });
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async orderAmountSum(order_id: number, id?: number): Promise<number> {
    try {
      const params: any = {
        order_id,
      };
      let query =
        ' paymentDetails.order_id = :order_id AND paymentDetails.status =1 AND paymentDetails.payment_id IS NOT NULL  ';

      if (id) {
        params.id = id;
        query += ' AND id !=:id';
      }

      const result = await this.paymentDetailRepo
        .createQueryBuilder('paymentDetails')
        .where(query, params)
        .select(
          '(SUM(COALESCE(paymentDetails.amount,0))+SUM(COALESCE(paymentDetails.absorb_charges,0))+SUM(COALESCE(paymentDetails.tds_charges,0)))',
          // '(SUM(paymentDetails.amount)+SUM(paymentDetails.absorb_charges))',
          'sum',
        )
        .getRawOne();

      const sum = parseFloat(result?.sum) || 0;
      return sum;
    } catch (error) {
      console.error('Error fetching sum:', error);
      throw new Error('Unable to retrieve sum');
    }
  }

  async findAll(dto: PaymentPaginationDto): Promise<PaginatedDto<Payment>> {
    const {
      page,
      limit,
      sort,
      sortDirection,
      search,
      payment_start_date,
      payment_end_date,
      order_number,
      client_id,
      vendor_id,
      order_id,
      money_receipt_no,
    } = dto;

    /***:- Construct query options  -:***/
    const options: any = {
      relations: [
        'paymentDetails',
        'paymentDetails.orders',
        'paymentDetails.deductionReasons',
        'client',
        // 'vendor',
        'deductionReasons',
      ], // Load the ClientType relation
      take: limit,
      skip: (page - 1) * limit,
    };

    /***:- Searching  -:***/
    if (search) {
      options.where = options.where || [];
      options.where = [{ client_name: `%${search}%` }];
      options.where.push({
        clientContact: {
          fname: search,
        },
      });
    }

    if (order_number) {
      options.where = options.where || [];
      options.where.push({
        paymentDetails: {
          orders: {
            order_no: order_number,
          },
        },
      });
    }

    if (order_id) {
      options.where = options.where || [];
      options.where.push({
        paymentDetails: {
          order_id: order_id,
        },
      });
    }

    // /***:- Filter by Client Type  -:***/
    if (client_id) {
      options.where = options.where || [];
      options.where.push({ client_id: client_id });
    }

    if (vendor_id) {
      options.where = options.where || [];
      options.where.push({ vendor_id: vendor_id });
    }

    if (money_receipt_no) {
      options.where = options.where || [];
      // options.where.push({ money_receipt_no: Like(`%${money_receipt_no}%`) });
      options.where.push({ money_receipt_no: money_receipt_no });
    }

    if (payment_start_date && payment_end_date) {
      options.where = options.where || [];
      options.where.push({
        payment_date: Between(payment_start_date, payment_end_date),
      });
    }

    /***:- Sorting  -:***/
    if (sort) {
      options.order = {
        [sort]: sortDirection ? sortDirection.toUpperCase() : 'ASC',
      }; // Default to ascending order
    }

    // convert or to and
    if (options.where) {
      const whereArray = options.where;
      delete options.where;
      const whereObject = whereArray.reduce((acc, obj) => {
        return { ...acc, ...obj };
      }, {});
      options.where = whereObject;
    }
    /***:- Fetch data and total count  -:***/
    const [data, itemCount] = await this.paymentRepo.findAndCount(options);

    /***:- Return PaginatedDto  -:***/
    return new PaginatedDto(data, page, limit, itemCount);
  }

  async findOne(id: number): Promise<Payment> {
    try {
      return await this.paymentRepo.findOneOrFail({
        where: { id },
        relations: [
          'paymentDetails',
          'paymentDetails.deductionReasons',
          'paymentDetails.orders',
          'deductionReasons',
          // 'vendor',
          'client',
          'client.clientContact',
          'paymentMethodProviders',
          'paymentMethods',
        ],
      });
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async update(id: number, dto: UpdatePaymentDto): Promise<Payment> {
    // First, check if the payment exists
    const payment = await this.findOne(id);

    const queryRunner = this.paymentRepo.manager.connection.createQueryRunner();

    // Start a new transaction
    await queryRunner.startTransaction();

    try {
      const paymentDetails: any = dto.paymentDetails;
      delete dto.paymentDetails;

      const amount = dto.amount;
      const deducted_amount = dto.deducted_amount;
      const tdsCharges = dto.tds_charges;

      let itemTotalCount = 0;

      for (const key in paymentDetails) {
        if (Object.prototype.hasOwnProperty.call(paymentDetails, key)) {
          const element = paymentDetails[key];
          itemTotalCount += element.amount;
        }
      }

      let adv_deposit = 0;
      const crAndDrCount = await this.crAndDrCount(dto.client_id);
      // console.log(crAndDrCount);

      if (crAndDrCount) {
        if (amount > itemTotalCount + deducted_amount) {
          adv_deposit =
            amount - (deducted_amount + tdsCharges + itemTotalCount);
          dto.adv_amount = adv_deposit;
          dto.adv_tt = 'cr';
          // dto.previous_amount = adv_deposit + crAndDrCount;
        } else {
          adv_deposit =
            amount - (deducted_amount + tdsCharges + itemTotalCount);
          adv_deposit = Math.abs(adv_deposit);
          // dto.adv_amount = Math.abs(adv_deposit);
          if (payment.adv_amount >= adv_deposit) {
            dto.adv_amount = payment.adv_amount - adv_deposit;
            dto.adv_tt = 'cr';
          } else {
            dto.adv_amount = adv_deposit;
            dto.adv_tt = 'dr';
          }
          // dto.previous_amount = crAndDrCount - dto.adv_amount;
        }
      } else {
        if (amount > itemTotalCount + deducted_amount) {
          adv_deposit =
            amount - (deducted_amount + tdsCharges + itemTotalCount);
          dto.adv_amount = adv_deposit;
          dto.adv_tt = 'cr';
          // dto.previous_amount = adv_deposit;
        }
      }

      // console.log(dto);

      // Update the payment info in the transaction
      await queryRunner.manager.update(Payment, id, dto);

      const payID = id;

      for (const item of paymentDetails) {
        item.payment_id = payID;

        const netAmount = await this.orderById(item.order_id);

        if (netAmount) {
          const totalPaidAmount = await this.orderAmountSum(
            item.order_id,
            item.id,
          );

          const net_order_amount = +netAmount.net_order_amount || 0;
          const totalAmount =
            totalPaidAmount +
            (item.amount + item.absorb_charges + item.tds_charges);
          const dueAmount = net_order_amount - totalAmount;

          if (net_order_amount >= totalAmount) {
            // Check if payment detail exists and update or create it
            const exPayDetail = await this.paymentDetailRepo.findOne({
              where: { id: item.id },
            });

            if (exPayDetail) {
              // Update existing payment detail
              await queryRunner.manager.update(
                PaymentDetails,
                exPayDetail.id,
                item,
              );
            } else {
              // Create new payment detail
              const paymentDetail = await queryRunner.manager.create(
                PaymentDetails,
                item,
              );
              await queryRunner.manager.save(paymentDetail);
            }

            // Update order due amount
            const is_paid = dueAmount === 0 ? 1 : 2;
            await queryRunner.manager.update(Order, item.order_id, {
              due_amount: dueAmount,
              is_paid,
            });
          } else {
            const msg = `Order id ${item.order_id} due amount: ${dueAmount} is greater than the total amount: ${totalAmount}`;
            throw new BadRequestException(msg);
          }
        }
      }

      // Commit the transaction if everything is successful
      await queryRunner.commitTransaction();

      // Return the updated payment info
      return await this.findOne(payID);
    } catch (error) {
      // Rollback the transaction in case of an error
      await queryRunner.rollbackTransaction();
      throw new BadRequestException(error);
    } finally {
      // Release the query runner after the transaction is done
      await queryRunner.release();
    }
  }

  async findPaymentDetails(id: number): Promise<PaymentDetails> {
    /***:- checking existing  -:***/
    try {
      const exPayDetail = await this.paymentDetailRepo.findOneOrFail({
        where: { id: id },
      });

      return exPayDetail;
    } catch (error) {
      throw new BadRequestException(error);
    }
  }
  async updatePaymentDetails(
    id: number,
    dto: PaymentDetailDto,
  ): Promise<PaymentDetails> {
    /***:- checking existing  -:***/
    try {
      await this.findPaymentDetails(id);
      await this.paymentDetailRepo.update(id, dto);
      return await this.findPaymentDetails(id);
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async remove(id: number): Promise<any> {
    try {
      await this.findOne(id);
      const paymentDetails = await this.paymentDetailRepo.find({
        where: { payment_id: id },
      });
      if (paymentDetails && paymentDetails.length > 0) {
        await paymentDetails.forEach(async (item) => {
          // update the payment advance count
          const payInfo = await this.findOne(item.payment_id);
          if (payInfo) {
            /***:- insert payment info  -:***/
            let adv_amount = +payInfo.adv_amount;
            const item_amount = +item.amount;
            if (payInfo.adv_tt == 'cr') {
              adv_amount += item_amount;
            } else if (payInfo.adv_tt == 'dr') {
              adv_amount -= item_amount;
            }

            await this.paymentRepo.update(item.payment_id, {
              adv_amount: adv_amount,
            });
          }

          /***:- checking the net amount of current order  -:***/
          const netAmount = await this.orderById(item.order_id);

          if (netAmount) {
            const totalPaidAmount = await this.orderAmountSum(
              item.order_id,
              item.id,
            );

            const net_order_amount = +netAmount.net_order_amount || 0;
            const totalAmount = totalPaidAmount;
            const dueAmount = net_order_amount - totalAmount;

            if (net_order_amount >= totalAmount) {
              /***:- insert or update payment details  -:***/
              await this.paymentDetailRepo.update(item.id, {
                status: 0,
              });
              /***:- update order due amount  -:***/
              const is_paid = dueAmount == 0 ? 1 : 2;
              await this.orderRepo.update(item.order_id, {
                due_amount: dueAmount,
                is_paid,
              });
            } else {
              console.log(
                `order id ${item.order_id} due amount: ${dueAmount} is greater than the total amount: ${totalAmount}`,
              );
            }
          }
        });
      }
      // return await this.paymentRepo.delete(id);

      return await this.paymentRepo.update(id, {
        status: 0,
      });
    } catch (error) {
      throw new BadRequestException('Invalid payment id.');
    }
  }

  async removePaymentDetail(id: number): Promise<any> {
    /***:- checking duplicate email  -:***/
    const paymentDetails = await this.paymentDetailRepo.find({
      where: { id: id },
    });
    if (!paymentDetails) {
      throw new BadRequestException('Invalid payment detail id.');
    }

    if (paymentDetails && paymentDetails.length > 0) {
      await paymentDetails.forEach(async (item) => {
        // update the payment advance count
        const payInfo = await this.findOne(item.payment_id);
        if (payInfo) {
          /***:- insert payment info  -:***/
          let adv_amount = +payInfo.adv_amount;
          const item_amount = +item.amount;
          if (payInfo.adv_tt == 'cr') {
            adv_amount += item_amount;
          } else if (payInfo.adv_tt == 'dr') {
            adv_amount -= item_amount;
          }

          await this.paymentRepo.update(item.payment_id, {
            adv_amount: adv_amount,
          });
        }

        /***:- checking the net amount of current order  -:***/
        const netAmount = await this.orderById(item.order_id);

        if (netAmount) {
          const totalPaidAmount = await this.orderAmountSum(
            item.order_id,
            item.id,
          );

          const net_order_amount = +netAmount.net_order_amount || 0;
          const totalAmount = totalPaidAmount;
          const dueAmount = net_order_amount - totalAmount;

          if (net_order_amount >= totalAmount) {
            /***:- insert or update payment details  -:***/
            await this.paymentDetailRepo.delete({
              id: item.id,
            });
            /***:- update order due amount  -:***/
            const is_paid = dueAmount == 0 ? 1 : 2;
            await this.orderRepo.update(item.order_id, {
              due_amount: dueAmount,
              is_paid,
            });
          } else {
            console.log(
              `order id ${item.order_id} due amount: ${dueAmount} is greater than the total amount: ${totalAmount}`,
            );
          }
        }
      });
    }

    //  await this.paymentDetailRepo.delete(id);

    return await this.paymentDetailRepo.update(id, {
      status: 0,
    });
  }
}
