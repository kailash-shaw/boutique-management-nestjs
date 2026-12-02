import { BadRequestException, Injectable } from '@nestjs/common';

import {
  CreatePoPaymentDto,
  PoPaymentDetailDto,
  UpdatePoPaymentDto,
  PoPaymentPaginationDto,
} from './dto/';

import { PoPayment, PoPaymentDetails } from './entities';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { Between, DataSource, Like, Repository } from 'typeorm';
import { PaginatedDto } from 'src/common/dto';

import { ProcurementPo } from '../procurement/entities';

import { helper } from '../common/helpers';
@Injectable()
export class PoPaymentService {
  constructor(
    @InjectRepository(ProcurementPo)
    private orderRepo: Repository<ProcurementPo>,

    @InjectRepository(PoPayment)
    private paymentRepo: Repository<PoPayment>,
    @InjectRepository(PoPaymentDetails)
    private paymentDetailRepo: Repository<PoPaymentDetails>,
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

    if (params.vendor_id) {
      options.where = options.where || [];
      options.where.push({
        vendor_id: params.vendor_id,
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

    /***:- Return PaginatedDto  -:***/
    return count;
  }

  async create_bkp_1_1_2025(dto: CreatePoPaymentDto) {
    const queryRunner = this.paymentRepo.manager.connection.createQueryRunner();

    // Start a new transaction
    await queryRunner.connect(); // Ensure connection is established
    try {
      await queryRunner.startTransaction();

      const paymentDetails = dto.paymentDetails;
      delete dto.paymentDetails;

      const amount = dto.amount;
      const deductedAmount = dto.deducted_amount;

      let itemTotalCount = 0;
      for (const key in paymentDetails) {
        if (Object.prototype.hasOwnProperty.call(paymentDetails, key)) {
          const element = paymentDetails[key];
          itemTotalCount += element.amount;
        }
      }

      let adv_deposit = 0;
      const crAndDrCount = await this.crAndDrCount(dto.vendor_id);

      if (crAndDrCount) {
        if (amount > itemTotalCount + deductedAmount) {
          adv_deposit = amount - (deductedAmount + itemTotalCount);
          dto.adv_amount = adv_deposit;
          dto.adv_tt = 'cr';
          dto.previous_amount = adv_deposit + crAndDrCount;
        } else {
          adv_deposit = amount - (deductedAmount + itemTotalCount);
          dto.adv_amount = Math.abs(adv_deposit);
          dto.adv_tt = 'dr';
          dto.previous_amount = crAndDrCount - dto.adv_amount;
        }
      } else {
        if (amount > itemTotalCount + deductedAmount) {
          adv_deposit = amount - (deductedAmount + itemTotalCount);
          dto.adv_amount = adv_deposit;
          dto.adv_tt = 'cr';
          dto.previous_amount = adv_deposit;
        }
      }

      // Insert payment info in the transaction
      const payInfo = await queryRunner.manager.save(PoPayment, dto);

      const payID = payInfo.id;
      // console.log('dto before saved', dto);

      // Iterate over payment details and save them as part of the transaction
      for (const item of paymentDetails) {
        item.po_payment_id = payID;

        const netAmount = await this.procurementPoById(item.procurement_po_id);

        if (netAmount) {
          const totalPaidAmount = await this.orderAmountSum(
            item.procurement_po_id,
          );

          const net_order_amount = +netAmount.gross_procurement_amount || 0;
          const totalAmount =
            totalPaidAmount + (item.amount + item.absorb_charges);
          const dueAmount = net_order_amount - totalAmount;

          if (net_order_amount >= totalAmount) {
            const paymentDetail = await queryRunner.manager.save(
              PoPaymentDetails,
              item,
            );

            const payment_status = dueAmount === 0 ? 1 : 2;
            await queryRunner.manager.update(
              ProcurementPo,
              item.procurement_po_id,
              {
                payment_status,
                due_amount: dueAmount,
              },
            );
          } else {
            const msg = `Procurement po id ${item.procurement_po_id} due amount: ${dueAmount} is greater than the total amount: ${totalAmount}`;
            throw new BadRequestException(msg);
          }
        }
      }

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

  async create(dto: CreatePoPaymentDto) {
    const queryRunner = this.paymentRepo.manager.connection.createQueryRunner();

    // Start a new transaction
    await queryRunner.connect(); // Ensure connection is established
    try {
      await queryRunner.startTransaction();

      const paymentDetails = dto.paymentDetails;
      delete dto.paymentDetails;

      const amount = dto.amount;
      // const deductedAmount = dto.deducted_amount;
      const deductedAmount = dto.tds_charges;
      dto.money_receipt_no = await this.generateNo('PV');

      let itemTotalCount = 0;
      for (const key in paymentDetails) {
        if (Object.prototype.hasOwnProperty.call(paymentDetails, key)) {
          const element = paymentDetails[key];
          itemTotalCount += element.amount;
        }
      }

      let adv_deposit = 0;
      const crAndDrCount = await this.crAndDrCount(dto.vendor_id);

      if (crAndDrCount) {
        if (amount > itemTotalCount + deductedAmount) {
          adv_deposit = amount - (deductedAmount + itemTotalCount);
          dto.adv_amount = adv_deposit;
          dto.adv_tt = 'cr';
          dto.previous_amount = adv_deposit + crAndDrCount;
        } else {
          adv_deposit = amount - (deductedAmount + itemTotalCount);
          dto.adv_amount = Math.abs(adv_deposit);
          dto.adv_tt = 'dr';
          dto.previous_amount = crAndDrCount - dto.adv_amount;
        }
      } else {
        if (amount > itemTotalCount + deductedAmount) {
          adv_deposit = amount - (deductedAmount + itemTotalCount);
          dto.adv_amount = adv_deposit;
          dto.adv_tt = 'cr';
          dto.previous_amount = adv_deposit;
        }
      }

      // Insert payment info in the transaction
      const payInfo = await queryRunner.manager.save(PoPayment, dto);

      const payID = payInfo.id;
      // console.log('dto before saved', dto);

      // Iterate over payment details and save them as part of the transaction
      for (const item of paymentDetails) {
        item.po_payment_id = payID;

        const netAmount = await this.procurementPoById(item.procurement_po_id);

        if (netAmount) {
          const totalPaidAmount = await this.orderAmountSum(
            item.procurement_po_id,
          );

          const net_order_amount = +netAmount.gross_procurement_amount || 0;
          const amount = +item.amount || 0;
          const tds_charges = +item.tds_charges || 0;
          const totalAmount = totalPaidAmount + (amount + tds_charges);
          // const totalAmount =
          //   totalPaidAmount + (item.amount + item.absorb_charges);

          const dueAmount = net_order_amount - totalAmount;

          if (net_order_amount >= totalAmount) {
            const paymentDetail = await queryRunner.manager.save(
              PoPaymentDetails,
              item,
            );

            const payment_status = dueAmount === 0 ? 1 : 2;
            await queryRunner.manager.update(
              ProcurementPo,
              item.procurement_po_id,
              {
                payment_status,
                due_amount: dueAmount,
              },
            );
          } else {
            const msg = `Procurement po id ${item.procurement_po_id} due amount: ${dueAmount} is greater than the total amount: ${totalAmount}`;
            throw new BadRequestException(msg);
          }
        }
      }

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

  async crAndDrCount(vendor_id: number, id?: number): Promise<number> {
    try {
      const params: any = {
        vendor_id,
      };
      let query = 'payment.vendor_id = :vendor_id AND payment.status =1 ';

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

  async procurementDueAmount(orderId: number): Promise<any> {
    try {
      const netAmount = await this.procurementPoById(orderId);
      const totalPaidAmount = await this.orderAmountSum(orderId);
      const net_order_amount = +netAmount.gross_procurement_amount || 0;
      const dueAmount = net_order_amount - totalPaidAmount;
      return dueAmount.toFixed(2);
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async procurementPoById(id: number): Promise<ProcurementPo> {
    try {
      return await this.orderRepo.findOneOrFail({
        where: { id },
      });
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async lastPaymentInfo(vendor_id: number): Promise<PoPayment> {
    try {
      return await this.paymentRepo.findOne({
        where: { vendor_id },
        order: { id: 'desc' },
      });
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async orderAmountSum(
    procurement_po_id: number,
    id?: number,
  ): Promise<number> {
    try {
      const params: any = {
        procurement_po_id,
      };
      let query =
        ' paymentDetails.procurement_po_id = :procurement_po_id AND paymentDetails.status =1 AND paymentDetails.po_payment_id IS NOT NULL  ';

      if (id) {
        params.id = id;
        query += ' AND id !=:id';
      }

      const result = await this.paymentDetailRepo
        .createQueryBuilder('paymentDetails')
        .where(query, params)
        .select(
          '(SUM(COALESCE(paymentDetails.amount,0))+SUM(COALESCE(paymentDetails.tds_charges,0)))',
          // '(SUM(COALESCE(paymentDetails.amount,0))+SUM(COALESCE(paymentDetails.absorb_charges,0)))',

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

  async findAll(dto: PoPaymentPaginationDto): Promise<PaginatedDto<PoPayment>> {
    const {
      page,
      limit,
      sort,
      sortDirection,
      vendor_name,
      payment_start_date,
      payment_end_date,
      po_number,
      vendor_id,

      po_payment_id,
      bill_number,
      procurement_po_id,
      status,
    } = dto;

    /***:- Construct query options  -:***/
    const options: any = {
      relations: [
        'poPaymentDetails',
        'poPaymentDetails.procurementPos',
        'poPaymentDetails.deductionReasons',
        'vendors',
        'deductionReasons',
      ],
      take: limit,
      skip: (page - 1) * limit,
    };

    /***:- Searching  -:***/
    if (vendor_name) {
      options.where = options.where || [];

      options.where.push({
        vendors: {
          vendor_name: Like(`%${vendor_name}%`),
        },
      });
    }

    if (po_number) {
      options.where = options.where || [];
      options.where.push({
        poPaymentDetails: {
          procurementPos: {
            po_number: po_number,
          },
        },
      });
    }
    if (procurement_po_id) {
      options.where = options.where || [];
      options.where.push({
        poPaymentDetails: {
          procurement_po_id: procurement_po_id,
        },
      });
    }

    if (po_payment_id) {
      options.where = options.where || [];
      options.where.push({
        poPaymentDetails: {
          po_payment_id: po_payment_id,
        },
      });
    }

    // /***:- Filter by Client Type  -:***/
    if (vendor_id) {
      options.where = options.where || [];
      options.where.push({ vendor_id: vendor_id });
    }
    if (status != null || status != undefined) {
      options.where = options.where || [];
      options.where.push({ status: status });
    }

    if (bill_number) {
      options.where = options.where || [];
      // options.where.push({ money_receipt_no: Like(`%${money_receipt_no}%`) });
      options.where.push({ bill_number: bill_number });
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

  async findOne(id: number): Promise<PoPayment> {
    try {
      return await this.paymentRepo.findOneOrFail({
        where: { id },
        relations: [
          'poPaymentDetails',
          'poPaymentDetails.procurementPos',
          'poPaymentDetails.deductionReasons',
          'vendors',
          'deductionReasons',
        ],
      });
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async update(id: number, dto: UpdatePoPaymentDto): Promise<PoPayment> {
    // First, check if the payment exists
    await this.findOne(id);

    const queryRunner = this.paymentRepo.manager.connection.createQueryRunner();

    // Start a new transaction
    await queryRunner.startTransaction();

    try {
      const paymentDetails: any = dto.paymentDetails;
      delete dto.paymentDetails;

      const amount = dto.amount;
      // const deducted_amount = dto.deducted_amount;
      const deducted_amount = dto.tds_charges;

      let itemTotalCount = 0;

      for (const key in paymentDetails) {
        if (Object.prototype.hasOwnProperty.call(paymentDetails, key)) {
          const element = paymentDetails[key];
          itemTotalCount += element.amount;
        }
      }

      let adv_deposit = 0;
      const crAndDrCount = await this.crAndDrCount(dto.vendor_id, id);

      if (crAndDrCount) {
        if (amount > itemTotalCount + deducted_amount) {
          adv_deposit = amount - (deducted_amount + itemTotalCount);
          dto.adv_amount = adv_deposit;
          dto.adv_tt = 'cr';
          dto.previous_amount = adv_deposit + crAndDrCount;
        } else {
          adv_deposit = amount - (deducted_amount + itemTotalCount);
          dto.adv_amount = Math.abs(adv_deposit);
          dto.adv_tt = 'dr';
          dto.previous_amount = crAndDrCount - dto.adv_amount;
        }
      } else {
        if (amount > itemTotalCount + deducted_amount) {
          adv_deposit = amount - (deducted_amount + itemTotalCount);
          dto.adv_amount = adv_deposit;
          dto.adv_tt = 'cr';
          dto.previous_amount = adv_deposit;
        }
      }

      // Update the payment info in the transaction
      await queryRunner.manager.update(PoPayment, id, dto);

      const payID = id;

      for (const item of paymentDetails) {
        item.po_payment_id = payID;

        const netAmount = await this.procurementPoById(item.procurement_po_id);

        if (netAmount) {
          const totalPaidAmount = await this.orderAmountSum(
            item.procurement_po_id,
            item.id,
          );

          const net_order_amount = +netAmount.gross_procurement_amount || 0;
          const amount = +item.amount || 0;
          const tds_charges = +item.tds_charges || 0;
          const totalAmount = totalPaidAmount + (amount + tds_charges);

          // const totalAmount =
          //   totalPaidAmount + (item.amount + item.absorb_charges);
          const dueAmount = net_order_amount - totalAmount;

          if (net_order_amount >= totalAmount) {
            // Check if payment detail exists and update or create it
            const exPayDetail = await this.paymentDetailRepo.findOne({
              where: { id: item.id },
            });

            if (exPayDetail) {
              // Update existing payment detail
              await queryRunner.manager.update(
                PoPaymentDetails,
                exPayDetail.id,
                item,
              );
            } else {
              // Create new payment detail
              const paymentDetail = await queryRunner.manager.create(
                PoPaymentDetails,
                item,
              );
              await queryRunner.manager.save(paymentDetail);
            }

            // Update order due amount
            const payment_status = dueAmount === 0 ? 1 : 2;
            await queryRunner.manager.update(
              ProcurementPo,
              item.procurement_po_id,
              {
                payment_status,
                due_amount: dueAmount,
              },
            );
          } else {
            const msg = `Procurement po id ${item.procurement_po_id} due amount: ${dueAmount} is greater than the total amount: ${totalAmount}`;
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

  async findPaymentDetails(id: number): Promise<PoPaymentDetails> {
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
    dto: PoPaymentDetailDto,
  ): Promise<PoPaymentDetails> {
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
        where: { po_payment_id: id },
      });
      if (paymentDetails && paymentDetails.length > 0) {
        await paymentDetails.forEach(async (item) => {
          // update the payment advance count
          const payInfo = await this.findOne(item.po_payment_id);
          if (payInfo) {
            /***:- insert payment info  -:***/
            let adv_amount = +payInfo.adv_amount;
            const item_amount = +item.amount;
            if (payInfo.adv_tt == 'cr') {
              adv_amount += item_amount;
            } else if (payInfo.adv_tt == 'dr') {
              adv_amount -= item_amount;
            }

            await this.paymentRepo.update(item.po_payment_id, {
              adv_amount: adv_amount,
            });
          }

          /***:- checking the net amount of current order  -:***/
          const netAmount = await this.procurementPoById(
            item.procurement_po_id,
          );

          if (netAmount) {
            const totalPaidAmount = await this.orderAmountSum(
              item.procurement_po_id,
              item.id,
            );

            const net_order_amount = +netAmount.gross_procurement_amount || 0;
            const totalAmount = totalPaidAmount;
            const dueAmount = net_order_amount - totalAmount;

            if (net_order_amount >= totalAmount) {
              /***:- insert or update payment details  -:***/
              await this.paymentDetailRepo.update(item.id, {
                status: 0,
              });
              /***:- update order due amount  -:***/
              const payment_status = dueAmount == 0 ? 1 : 2;
              await this.orderRepo.update(item.procurement_po_id, {
                payment_status,
                due_amount: dueAmount,
              });
            } else {
              console.log(
                `procurement id ${item.procurement_po_id} due amount: ${dueAmount} is greater than the total amount: ${totalAmount}`,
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
        const payInfo = await this.findOne(item.po_payment_id);
        if (payInfo) {
          /***:- insert payment info  -:***/
          let adv_amount = +payInfo.adv_amount;
          const item_amount = +item.amount;
          if (payInfo.adv_tt == 'cr') {
            adv_amount += item_amount;
          } else if (payInfo.adv_tt == 'dr') {
            adv_amount -= item_amount;
          }

          await this.paymentRepo.update(item.po_payment_id, {
            adv_amount: adv_amount,
          });
        }

        /***:- checking the net amount of current order  -:***/
        const netAmount = await this.procurementPoById(item.procurement_po_id);

        if (netAmount) {
          const totalPaidAmount = await this.orderAmountSum(
            item.procurement_po_id,
            item.id,
          );

          const net_order_amount = +netAmount.gross_procurement_amount || 0;
          const totalAmount = totalPaidAmount;
          const dueAmount = net_order_amount - totalAmount;

          if (net_order_amount >= totalAmount) {
            /***:- insert or update payment details  -:***/
            /*await this.paymentDetailRepo.delete({
              id: item.id,
            });*/
            /***:- update order due amount  -:***/
            const payment_status = dueAmount == 0 ? 1 : 2;
            await this.orderRepo.update(item.procurement_po_id, {
              payment_status,
              due_amount: dueAmount,
            });
          } else {
            console.log(
              `procurement_po id ${item.procurement_po_id} due amount: ${dueAmount} is greater than the total amount: ${totalAmount}`,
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
