import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { Between, DataSource, Repository } from 'typeorm';
import { Cancellation, CancellationDetails } from './entities';
import { OrderLineItem } from '../order/entities';
import { OrderDeliveryEntity } from '../order-delivery/entities/order-delivery.entity';
import { helper } from '../common/helpers';
import {
  CreateCancellationDto,
  UpdateCancellationDto,
  CancelPaginationDto,
} from './dto';
import { OrderService } from '../order/order.service';
import { PaginatedDto } from 'src/common/dto';
import { Order } from '../order/entities';
import { OrderShipmentService } from '../order-shipment/order-shipment.service';

@Injectable()
export class CancellationService {
  constructor(
    @InjectRepository(Order)
    private orderRepo: Repository<Order>,

    @InjectRepository(Cancellation)
    private cancellationRepo: Repository<Cancellation>,
    @InjectRepository(CancellationDetails)
    private canDetailsRepo: Repository<CancellationDetails>,
    @InjectRepository(OrderLineItem)
    private orderLineItemRepo: Repository<OrderLineItem>,
    @InjectRepository(OrderDeliveryEntity)
    private OrderDeliveryRepo: Repository<OrderDeliveryEntity>,

    @InjectDataSource() private dataSource: DataSource,
    private orderService: OrderService,
    private orderShipmentService: OrderShipmentService,
    private helper: helper,

  ) {}

  async create(dto: CreateCancellationDto) {
    console.log('dto', dto);

    /***:- payment insert  -:***/
    const cancellationDetail: any = dto.cancellationDetail;
    /***:- advance calculation  -:***/

    // const refund_amount = dto.refund_amount;

    const refundAmountSum: number = dto.refund_amount;
    // let deducted_amount: number = 0;
    // let amount: number = 0;
    const totalPaidAmount = await this.orderService.totalOrderPaidAmount(
      dto.order_id,
    );

    //console.log('totalPaidAmount', totalPaidAmount);

    /*for (const key in cancellationDetail) {
      if (Object.prototype.hasOwnProperty.call(cancellationDetail, key)) {
        const element = cancellationDetail[key];
        refundAmountSum += element.refund_amount;
        // deducted_amount += element.absorb_charges;
      }
    }*/

    if (refundAmountSum > totalPaidAmount) {
      throw new BadRequestException(
        'Refund amount must be less than the total paid amount',
      );
    } else {
      /***:- insert payment info  -:***/
     
      dto.refund_status = totalPaidAmount == refundAmountSum ? 1 : 2;
      dto.credit_invoice_no=await this.generateNo('PC')
      const cancelInfo = await this.cancellationRepo.create(dto);
      const cancelData = await this.cancellationRepo.save(cancelInfo);
      const cancelID = cancelData.id;

      //const itemReturnArray=[];
      //const cancelDate = dto.cancel_date;
      //const orderId = dto.order_id;
      /*
      const order_shipment:any = {};
      order_shipment.order_id=dto.order_id;
      order_shipment.shipping_provider_id=null;
      order_shipment.delivery_date=dto.cancel_date;
      order_shipment.status=1;
      */

      for (let i = 0; i < cancellationDetail.length; i++) {
        //await cancellationDetail.forEach(async (item) => {
        let item = cancellationDetail[i];
        item.slot_id = cancelID;
        /***:- insert payment details  -:***/
        const canDetail = await this.canDetailsRepo.create(item);
        await this.canDetailsRepo.save(canDetail);

        // return to the delivery section
        // start for order line update
        // const returnQty = item.returned_qty-item.replaced_qty;
        const returnQty = item.returned_qty;
        const cancelQty = item.cancelled_qty;
        const lineItemId = item.line_item_id;
        const checkOrderLineItem = await this.orderLineItemRepo.findOne({
          where: { id: lineItemId },
        });
        if (checkOrderLineItem != null) {
          const existCancelQty = checkOrderLineItem.cancel_quantity;
          let newExistCancelQty = existCancelQty + cancelQty;

          const existReturnQty = checkOrderLineItem.return_quantity;
          const newExistReturnQty = existReturnQty + item.returned_qty;

          const existReplaceQty = checkOrderLineItem.replacement_quantity;
          const newExistReplaceQty = existReplaceQty + item.replaced_qty;

          const existdeliveryQty = checkOrderLineItem.delivery_quantity;
          let newExistDeliveryQty = 0;
          if (existdeliveryQty >= returnQty) {
            newExistDeliveryQty = existdeliveryQty - returnQty;
          }

          // console.log(newExistCancelQty, newExistDeliveryQty);

          await this.orderLineItemRepo.update(lineItemId, {
            cancel_quantity: newExistCancelQty,
            delivery_quantity: newExistDeliveryQty,
            return_quantity: newExistReturnQty,
            replacement_quantity: newExistReplaceQty,
          });
        }

        // });
      }

      //if(itemReturnArray.length > 0)
      // {
      /*
          order_shipment.orderDelivery=itemReturnArray;
          console.log(order_shipment);
          await this.orderShipmentService.create(order_shipment);
          */

      //  }

      /***:- update order due amount  -:***/
      /*
      const netAmount = await this.orderService.findOne(cancelInfo.order_id);
      const dueAmount =
        netAmount.net_order_amount -
        (totalPaidAmount - cancelInfo.refund_amount);

      await this.orderRepo.update(dto.order_id, {
        due_amount: dueAmount,
      });
      */

      return await this.findOne(cancelID);
    }
  }

  async findAll(dto: CancelPaginationDto): Promise<PaginatedDto<Cancellation>> {
    const {
      page,
      limit,
      sort,
      sortDirection,
      search,
      order_number,
      order_id,
      refund_start_date,
      refund_end_date,
    } = dto;

    /***:- Construct query options  -:***/
    const options: any = {
      relations: ['cancellationDetails', 'orders', 'orders.orderLineItem'], // Load the ClientType relation
      take: limit,
      skip: (page - 1) * limit,
    };

    if (order_number) {
      options.where = options.where || [];
      options.where.push({
        orders: {
          order_no: order_number,
        },
      });
    }

    if (order_id) {
      options.where = options.where || [];
      options.where.push({
        orders: {
          id: order_id,
        },
      });
    }

    if (refund_start_date && refund_end_date) {
      options.where = options.where || [];
      options.where.push({
        cancel_date: Between(refund_start_date, refund_end_date),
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
    const [data, itemCount] = await this.cancellationRepo.findAndCount(options);

    // const dd = await this.groupBy(data);

    /***:- Return PaginatedDto  -:***/
    return new PaginatedDto(data, page, limit, itemCount);
  }

  /***:- groupedByCancelDate  -:***/
  async groupBy(data: any = []) {
    // Group by cancel_date
    const groupedByCancelDate = await data.reduce((acc, curr) => {
      const cancelDate = curr.cancel_date;

      // If this cancel_date hasn't been encountered before, create a new array
      if (!acc[cancelDate]) {
        acc[cancelDate] = [];
      }

      // Push the current item into the group for the cancel_date
      acc[cancelDate].push(curr);
      return acc;
    }, {});

    return groupedByCancelDate;
  }

  async findOne(id: number): Promise<Cancellation> {
    try {
      return await this.cancellationRepo.findOneOrFail({
        where: { id },
        relations: [
          'cancellationDetails',
          'cancellationDetails.orderLineItem',
          'orders',
          'orders.orderLineItem',
        ],
      });
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async totalRefundAmount(orderID: number): Promise<any> {
    const result = await this.cancellationRepo
      .createQueryBuilder('cancel')
      //.leftJoin('cancel.cancellationDetails', 'cancellationDetails')
      .where('cancel.order_id = :orderID AND cancel.status = 1', { orderID })
      // .andWhere(
      //   `cancellationDetails.status = 1 and cancellationDetails.slot_id IS NOT NULL `,
      // )
      .select('SUM(COALESCE(cancel.refund_amount, 0)) ', 'total_refund_amount')
      .getRawOne();
    return result.total_refund_amount ? result.total_refund_amount : 0;
  }

  // update(id: number, updateCancellationDto: UpdateCancellationDto) {
  //   return `This action updates a #${id} cancellation`;
  // }

  async update(id: number, dto: UpdateCancellationDto): Promise<Cancellation> {
    /***:- checking existing  -:***/
    try {
      const canInfo = await this.findOne(id);

      const cancellationDetail: any = dto.cancellationDetail;
      delete dto.cancellationDetail;

      const refundAmountSum: number = dto.refund_amount;

      const totalPaidAmount = await this.orderService.totalOrderPaidAmount(
        dto.order_id,
      );
      /*for (const key in cancellationDetail) {
        if (Object.prototype.hasOwnProperty.call(cancellationDetail, key)) {
          const element = cancellationDetail[key];
          refundAmountSum += element.refund_amount;
        }
      }*/

      if (refundAmountSum > totalPaidAmount) {
        throw new BadRequestException(
          'Refund amount must be less than the total paid amount',
        );
      } else {
        const orderInfo = await this.orderService.findOne(dto.order_id);

        /***:- insert payment info  -:***/
        dto.refund_status = totalPaidAmount == refundAmountSum ? 1 : 2;
        await this.cancellationRepo.update(id, dto);
        const slotID = id;

        for (let i = 0; i < cancellationDetail.length; i++) {
          // await cancellationDetail.forEach(async (item) => {
          const item = cancellationDetail[i];
          item.slot_id = slotID;

          const exDetail = await this.canDetailsRepo.findOne({
            where: { id: item.id },
          });

          // start for order line update
          // const returnQty = item.returned_qty-item.replaced_qty;
          const returnQty = item.returned_qty;
          const cancelQty = item.cancelled_qty;
          const lineItemId = item.line_item_id;

          const checkOrderLineItem = await this.orderLineItemRepo.findOne({
            where: { id: lineItemId },
          });
          if (checkOrderLineItem != null) {
            const existCancelQty = checkOrderLineItem.cancel_quantity;

            let newExistCancelQty = existCancelQty + cancelQty;

            // total return quantity exclude the current item
            const totalReturn = await this.totoalReturn(lineItemId, item.id);
            const existdeliveryQty = await this.quantitySum(lineItemId); // checkOrderLineItem.delivery_quantity;

            let newExistDeliveryQty = 0;
            /*
            if (existdeliveryQty >= returnQty) {
              newExistDeliveryQty = existdeliveryQty - returnQty;
            }
            */

            newExistDeliveryQty = existdeliveryQty - returnQty - totalReturn;

            const existReturnQty = checkOrderLineItem.return_quantity;
            let newExistReturnQty = existReturnQty + item.returned_qty;

            const existReplaceQty = checkOrderLineItem.replacement_quantity;
            let newExistReplaceQty = existReplaceQty + item.replaced_qty;

            if (exDetail) {
              newExistCancelQty = newExistCancelQty - exDetail.cancelled_qty;
              // newExistDeliveryQty=newExistDeliveryQty-(exDetail.returned_qty-exDetail.replaced_qty);
              /*
              newExistDeliveryQty =
                newExistDeliveryQty + exDetail.returned_qty;
                */
              newExistReturnQty = newExistReturnQty - exDetail.returned_qty;
              newExistReplaceQty = newExistReplaceQty - exDetail.replaced_qty;
            }
            await this.orderLineItemRepo.update(lineItemId, {
              cancel_quantity: newExistCancelQty,
              delivery_quantity: newExistDeliveryQty,
              return_quantity: newExistReturnQty,
              replacement_quantity: newExistReplaceQty,
            });
          }

          /***:- update or create  -:***/
          if (exDetail) {
            await this.canDetailsRepo.update(exDetail.id, item);
          } else {
            const paymentDetail = await this.canDetailsRepo.create(item);
            await this.canDetailsRepo.save(paymentDetail);
          }

          // });
          // return to the delivery section
        }
        /*
        const dueAmount =
          orderInfo.net_order_amount - (totalPaidAmount - refundAmountSum);

        await this.orderRepo.update(dto.order_id, {
          due_amount: dueAmount,
        });
        */

        return await this.findOne(slotID);
      }
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async remove(id: number): Promise<any> {
    try {
      const cancelInfo = await this.findOne(id);
      const canDetails = await this.canDetailsRepo.find({
        where: { slot_id: id },
      });
      if (canDetails && canDetails.length > 0) {
        await canDetails.forEach(async (item) => {
          await this.canDetailsRepo.update(item.id, {
            status: 0,
          });
        });
      }
      // return await this.paymentRepo.delete(id);
      const totalPaidAmount = await this.orderService.totalOrderPaidAmount(
        cancelInfo.order_id,
      );
      const netAmount = await this.orderService.findOne(cancelInfo.order_id);
      /*
      const dueAmount =
        netAmount.net_order_amount -
        (totalPaidAmount - cancelInfo.refund_amount);

      await this.orderRepo.update(cancelInfo.order_id, {
        due_amount: dueAmount,
      });
      */

      return await this.cancellationRepo.update(id, {
        status: 0,
      });
    } catch (error) {
      throw new BadRequestException('Invalid payment id.');
    }
  }

  async quantitySum(line_item_id: number, id?: number): Promise<number> {
    try {
      const params: any = {
        line_item_id,
      };
      let query = 'orderDelivery.line_item_id = :line_item_id';

      if (id) {
        params.id = id;
        query += ' AND id !=:id';
      }
      const result = await this.OrderDeliveryRepo.createQueryBuilder(
        'orderDelivery',
      )
        .where(query, params)
        .select('SUM(orderDelivery.quantity)', 'sum')
        .getRawOne();

      const sum = parseInt(result?.sum) || 0;

      return sum;
    } catch (error) {
      console.error('Error fetching sum:', error);
      throw new Error('Unable to retrieve sum');
    }
  }

  async totoalReturn(line_item_id: number, id?: number): Promise<number> {
    try {
      const params: any = {
        line_item_id,
      };
      let query = 'CancellationDetails.line_item_id = :line_item_id';

      if (id) {
        params.id = id;
        query += ' AND id !=:id';
      }
      const result = await this.canDetailsRepo
        .createQueryBuilder('CancellationDetails')
        .where(query, params)
        .select('SUM(CancellationDetails.returned_qty)', 'sum')
        .getRawOne();

      const sum = parseInt(result?.sum) || 0;

      return sum;
    } catch (error) {
      console.error('Error fetching sum:', error);
      throw new Error('Unable to retrieve sum');
    }
  }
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
    const count = await this.cancellationRepo.count(options);

    console.log('count', count);

    /***:- Return PaginatedDto  -:***/
    return count;
  }
}
