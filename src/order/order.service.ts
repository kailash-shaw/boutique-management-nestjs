import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import {
  Repository,
  DataSource,
  Like,
  Between,
  MoreThanOrEqual,
  LessThanOrEqual,
  Not,
  EntityManager,
} from 'typeorm';
import { Order } from './entities/order.entity';
import { OrderLineItem } from './entities/order-line-item.entity';
import { Client } from '../client/entities';
import { ClientService } from '../client/client.service';
import { ProductService } from '../product/product.service';
import {
  OrderDto,
  CreateOrderDto,
  UpdateOrderDto,
  OrderPaginationDto,
  OrderSummeryDto,
} from './dto';
import { PaginatedDto } from '../common/dto';
import { helper } from '../common/helpers';
import { ProductMediaService } from '../product-media/product-media.service';
// import { PaymentService } from '../payment/payment.service';
@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(Client)
    private clientRepo: Repository<Client>,
    @InjectRepository(OrderLineItem)
    private orderLineItemRepository: Repository<OrderLineItem>,
    private clientService: ClientService,
    private productService: ProductService,
    private mediaService: ProductMediaService,
    private helper: helper,
    private readonly entityManager: EntityManager,
  ) {}

  async findAll(
    orderPaginationDto: OrderPaginationDto,
  ): Promise<PaginatedDto<Order>> {
    const {
      page,
      limit,
      sort,
      sortDirection,
      search,
      status,
      order_no,
      client_id,
      sales_man_id,
      order_start_date,
      order_end_date,
      ordered_delivery_start_date,
      ordered_delivery_end_date,
      shipping_start_date,
      shipping_end_date,
      is_paid,
      invoice_no,
    } = orderPaginationDto;

    const options: any = {
      relations: [
        'client',
        'user',
        'paymentDetails',
        'orderLineItem.productMedias',
        'paymentTerm',
      ],
      take: limit,
      skip: (page - 1) * limit,
    };

    /***:- Sorting  -:***/
    if (sort) {
      options.order = {
        [sort]: sortDirection ? sortDirection.toUpperCase() : 'ASC',
      }; // Default to ascending order
    }

    if (order_no) {
      options.where = options.where || [];
      options.where.push({
        order_no: Like(`%${order_no}%`),
      });
    }

    if (invoice_no) {
      options.where = options.where || [];
      options.where.push({
        invoice_no: invoice_no,
      });
    }

    if (client_id) {
      options.where = options.where || [];
      options.where.push({
        client_id: client_id,
      });
    }

    if (status) {
      options.where = options.where || [];
      options.where.push({
        status: status,
      });
    }

    if (is_paid) {
      options.where = options.where || [];
      if (is_paid == 5) {
        options.where.push({
          is_paid: Not(1),
        });
      } else {
        options.where.push({
          is_paid: is_paid,
        });
      }
    }

    if (sales_man_id) {
      options.where = options.where || [];
      options.where.push({
        sales_man_id: sales_man_id,
      });
    }

    if (order_start_date && order_end_date) {
      options.where = options.where || [];
      options.where.push({
        order_date: Between(order_start_date, order_end_date),
      });
    }

    if (ordered_delivery_start_date && ordered_delivery_end_date) {
      options.where = options.where || [];
      options.where.push({
        ordered_delivery_date: Between(
          ordered_delivery_start_date,
          ordered_delivery_end_date,
        ),
      });
    }

    if (shipping_start_date && shipping_end_date) {
      options.where = options.where || [];
      options.where.push({
        shipping_date: Between(shipping_start_date, shipping_end_date),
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

    const [data, itemCount] = await this.orderRepository.findAndCount(options);

    /***:- Return PaginatedDto  -:***/
    return new PaginatedDto(data, page, limit, itemCount);
  }

  findOne(id: number): Promise<Order> {
    return this.orderRepository.findOne({
      relations: [
        'client',
        'client.state',
        'user',
        'paymentMethod',
        'paymentTerm',
        'orderShipments',
        'orderShipments.orderDelivery',
        'orderShipments.orderDelivery',
        'orderShipments.shippingProviders',
        'shippingProvider',
        'orderLineItem',
        'orderLineItem.product',
        'orderLineItem.product.productMedia',
        'orderLineItem.productMedias',
        'orderLineItem.procurementPo',
        'orderLineItem.procurementPo.vendors',
        'orderLineItem.procurementPo.procurementItem',
        'orderLineItem.procurementPo.procurementItem.vendorTypes',
        'orderLineItem.orderLineItems',
        'orderLineItem.orderLineItems.shippingProvider',

        //'orderLineItem.procurementPo.procurementPoVendorTypeRel',
        //'orderLineItem.procurementPo.procurementPoVendorTypeRel.vendorTypes',
        'paymentDetails',
      ],
      where: { id },
    });
  }

  async acYearList(): Promise<any> {
    return await this.helper.generateAccountingYearList();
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
    const count = await this.orderRepository.count(options);

    console.log('count', count);

    /***:- Return PaginatedDto  -:***/
    return count;
  }

  async create(dto: CreateOrderDto): Promise<Order> {
    try {
      const orderLineItems = dto.orderLineItem;
      delete dto.orderLineItem;

      const orderNo = await this.generateOrderNo();
      // the issue is cgst and sgst addtional val stored in igst
      // vikas did not solve it. So it is solve by api
      const gst_type = dto.requires_gst;
      if (gst_type == 0) {
        dto.cgst = 0;
        dto.sgst = 0;
        dto.igst = 0;
      } else if (gst_type == 1) {
        dto.igst = 0;
      } else if (gst_type == 2) {
        dto.cgst = 0;
        dto.sgst = 0;
      }
      const newInsertDto = {
        ...dto,
        order_no: orderNo,
        invoice_no: await this.generateNo('PS'),
      };
      newInsertDto.due_amount = newInsertDto.net_order_amount;

      const data = this.orderRepository.create(newInsertDto);
      const orderDetails = await this.orderRepository.save(data);
      const orderId = orderDetails.id;
      const orderDate = dto.order_date;

      if (orderLineItems != undefined) {
        /*
      const newOrderLineItems = orderLineItems.map((item) => {
        return { ...item, order_id: orderId };
      });
      */

        //insert the order line items
        for (let i: number = 0; i < orderLineItems.length; i++) {
          const element = orderLineItems[i];
          element.order_id = orderId;
          if (gst_type == 0) {
            element.cgst = 0;
            element.sgst = 0;
            element.igst = 0;
          } else if (gst_type == 1) {
            element.igst = 0;
          } else if (gst_type == 2) {
            element.cgst = 0;
            element.sgst = 0;
          }
          const lineItem = this.orderLineItemRepository.create(element);
          const lineItemDetails =
            await this.orderLineItemRepository.save(lineItem);
          const lineItemId = lineItemDetails.id;
          // console.log('lineItemId', lineItemId);
          //update the order line image
          if (element.orderLineItemMedia != undefined) {
            for (
              let k: number = 0;
              k < element.orderLineItemMedia.length;
              k++
            ) {
              console.log(
                'element.orderLineItemMedia[k]',
                element.orderLineItemMedia[k],
              );
              //process.kill(15);
              const media = element.orderLineItemMedia[k];
              media.order_line_item_id = lineItemId;
              const lineItem = this.mediaService.update(media.id, media);
            }
          }
        }

        // update to product for total order and last update date
        for (let i: number = 0; i < orderLineItems.length; i++) {
          const productId = orderLineItems[i].prod_id;
          if (productId != null && productId != undefined) {
            const totalProductOrder = await this.orderLineItemRepository.count({
              where: { prod_id: productId },
            });
            await this.productService.updateProductLastOrder(
              productId,
              totalProductOrder,
              orderDate,
            );
          }
        }
        //await this.orderLineItemRepository.insert(newOrderLineItems);
      }

      // update client for total order and last update date
      const clientId = dto.client_id;
      const clientDetails = await this.clientService.findOne(clientId);
      const totalOrder = await this.orderRepository.count({
        where: { client_id: clientId, status: 1 },
      });

      await this.clientService.updateClientLastOrder(
        clientId,
        totalOrder,
        orderDate,
      );
      return this.findOne(orderId);
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async update(id: number, dto: UpdateOrderDto): Promise<Order> {
    try {
      const orderLineItems = dto.orderLineItem;
      const orderDate = dto.order_date;
      dto.due_amount = dto.net_order_amount;
      delete dto.orderLineItem;

      // the issue is cgst and sgst addtional val stored in igst
      // vikas did not solve it. So it is solve by api
      const gst_type = dto.requires_gst;
      if (gst_type == 0) {
        dto.cgst = 0;
        dto.sgst = 0;
        dto.igst = 0;
      } else if (gst_type == 1) {
        dto.igst = 0;
      } else if (gst_type == 2) {
        dto.cgst = 0;
        dto.sgst = 0;
      }

      await this.orderRepository.update(id, dto);

      if (orderLineItems != undefined) {
        for (let i: number = 0; i < orderLineItems.length; i++) {
          let lineItemId = orderLineItems[i].id;

          let orderLineItemMedia: any = [];
          if (
            orderLineItems[i].orderLineItemMedia != undefined ||
            orderLineItems[i].orderLineItemMedia != null
          ) {
            orderLineItemMedia = orderLineItems[i].orderLineItemMedia;
            delete orderLineItems[i].orderLineItemMedia;
          }

          if (gst_type == 0) {
            orderLineItems[i].cgst = 0;
            orderLineItems[i].sgst = 0;
            orderLineItems[i].igst = 0;
          } else if (gst_type == 1) {
            orderLineItems[i].igst = 0;
          } else if (gst_type == 2) {
            orderLineItems[i].cgst = 0;
            orderLineItems[i].sgst = 0;
          }

          //const lineItemId = lineItemDetails.id;
          // for insert
          if (lineItemId == null || lineItemId == undefined) {
            const newOrderLineItemsInsert = {
              ...orderLineItems[i],
              order_id: id,
            };
            // await this.orderLineItemRepository.insert(newOrderLineItemsInsert);

            const productId = orderLineItems[i].prod_id;
            if (productId != null && productId != undefined) {
              const totalProductOrder =
                await this.orderLineItemRepository.count({
                  where: { prod_id: productId },
                });
              await this.productService.updateProductLastOrder(
                productId,
                totalProductOrder,
                orderDate,
              );
            }

            // await this.orderLineItemRepository.insert(newOrderLineItemsInsert);
            const lineItem = this.orderLineItemRepository.create(
              newOrderLineItemsInsert,
            );
            const lineItemDetails =
              await this.orderLineItemRepository.save(lineItem);
            lineItemId = lineItemDetails.id;
          } else {
            // update
            await this.orderLineItemRepository.update(
              lineItemId,
              orderLineItems[i],
            );
          }

          //console.log('orderLineItemMedia', orderLineItems[i]);

          //process.kill(15);

          //update the order line image
          if (orderLineItemMedia != undefined || orderLineItemMedia != null) {
            for (let k: number = 0; k < orderLineItemMedia.length; k++) {
              const media = orderLineItemMedia[k];
              media.order_line_item_id = lineItemId;
              const lineItem = await this.mediaService.update(media.id, media);
            }
          }
        }
      }

      return this.findOne(id);
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async removeOrderItems(id: number): Promise<void> {
    await this.orderLineItemRepository.delete(id);
  }

  async generateOrderNo(): Promise<string> {
    const startNumber = 100000;
    const totalOrder = await this.orderRepository.count();

    const orderNo = startNumber + totalOrder + 1;
    const orderNumber = orderNo.toString();

    /*
    const timestamp = Date.now(); // Get current timestamp in milliseconds
    const randomNumber = Math.floor(Math.random() * 10000);
    const orderNumber = `${randomNumber}-${timestamp}`;
    */

    return orderNumber;
  }

  async orderLineItemByID(id: number): Promise<OrderLineItem> {
    return await this.orderLineItemRepository.findOneByOrFail({ id });
  }

  async findOrdersWithDuePayment(clientId: number): Promise<Order[]> {
    const orders = await this.orderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.paymentDetails', 'paymentDetails')
      .where(
        'order.client_id = :clientId AND order.status =1 AND paymentDetails.status =1 AND paymentDetails.payment_id IS NOT NULL',
        { clientId },
      )

      .addSelect(
        'SUM(DISTINCT  COALESCE( order.net_order_amount, 0)) - (SUM(COALESCE(paymentDetails.amount, 0)) + SUM(COALESCE(paymentDetails.absorb_charges, 0)))',
        'order_due_amount',
      )
      .groupBy('order.id')
      .having(
        'SUM(DISTINCT  COALESCE( order.net_order_amount,0)) > SUM(COALESCE(paymentDetails.amount,0))+SUM(COALESCE(paymentDetails.absorb_charges,0))',
      )
      .getMany();

    return orders;
  }

  async totalDueAmount(clientId: number): Promise<any> {
    const result = await this.orderRepository
      .createQueryBuilder('order')
      .leftJoin('order.paymentDetails', 'paymentDetails')
      .where('order.client_id = :clientId AND order.status = 1', { clientId })
      .andWhere(
        `paymentDetails.status = 1 and paymentDetails.payment_id IS NOT NULL `,
      )
      .select(
        'SUM(DISTINCT  COALESCE( order.net_order_amount, 0))-((SUM(COALESCE(paymentDetails.amount, 0)) + SUM(COALESCE(paymentDetails.absorb_charges, 0)))) ',
        'total_due_amount',
      )
      .getRawOne();
    return result.total_due_amount ? result.total_due_amount : 0;
  }

  async totalPaidAmountByClient(clientId: number): Promise<any> {
    const result = await this.orderRepository
      .createQueryBuilder('order')
      .leftJoin('order.paymentDetails', 'paymentDetails')
      .where('order.client_id = :clientId AND order.status = 1', { clientId })
      .andWhere(
        `paymentDetails.status = 1 and paymentDetails.payment_id IS NOT NULL `,
      )
      .select(
        '((SUM(COALESCE(paymentDetails.amount, 0)) + SUM(COALESCE(paymentDetails.absorb_charges, 0))+ SUM(COALESCE(paymentDetails.tds_charges, 0)))) ',
        'total_paid_amount',
      )
      .getRawOne();
    return result.total_paid_amount ? result.total_paid_amount : 0;
  }

  async totalOrderPaidAmount(orderID: number): Promise<any> {
    const result = await this.orderRepository
      .createQueryBuilder('order')
      .leftJoin('order.paymentDetails', 'paymentDetails')
      .where('order.id = :orderID AND order.status = 1', { orderID })
      .andWhere(
        `paymentDetails.status = 1 and paymentDetails.payment_id IS NOT NULL `,
      )
      .select(
        '((SUM(COALESCE(paymentDetails.amount, 0)) + SUM(COALESCE(paymentDetails.absorb_charges, 0))+ SUM(COALESCE(paymentDetails.tds_charges, 0)))) ',
        'total_paid_amount',
      )
      .getRawOne();
    return result.total_paid_amount ? result.total_paid_amount : 0;
  }

  async sellListSummary(
    orderPaginationDto: OrderPaginationDto,
  ): Promise<PaginatedDto<Order>> {
    const {
      page,
      limit,
      sort,
      sortDirection,
      search,
      status,
      order_no,
      client_id,
      sales_man_id,
      order_start_date,
      order_end_date,
      ordered_delivery_start_date,
      ordered_delivery_end_date,
      shipping_start_date,
      shipping_end_date,
      is_paid,
      invoice_no,
      order_type,
      requires_gst,
    } = orderPaginationDto;

    const queryBuilder = this.orderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.client', 'client')
      .leftJoinAndSelect('order.user', 'user')
      .leftJoinAndSelect('order.paymentDetails', 'paymentDetails')
      .leftJoinAndSelect('order.orderLineItem', 'orderLineItem')
      .leftJoinAndSelect('order.cancellations', 'cancellations');
    // .leftJoinAndSelect('orderLineItem.productMedias', 'productMedias')
    // .leftJoinAndSelect('order.paymentTerm', 'paymentTerm');

    /*
    queryBuilder.groupBy('order.id');
    queryBuilder.having(
      'SUM(DISTINCT  COALESCE( order.net_order_amount,0)) = SUM(COALESCE(paymentDetails.amount,0))+SUM(COALESCE(paymentDetails.absorb_charges,0))',
    );*/
    // Filters
    if (requires_gst) {
      queryBuilder.andWhere('order.requires_gst >:requires_gst', {
        requires_gst: 0,
      });
    }

    if (order_no) {
      queryBuilder.andWhere('order.order_no LIKE :order_no', {
        order_no: `%${order_no}%`,
      });
    }

    if (invoice_no) {
      queryBuilder.andWhere('order.invoice_no = :invoice_no', { invoice_no });
    }

    if (client_id) {
      queryBuilder.andWhere('order.client_id = :client_id', { client_id });
    }

    if (status) {
      queryBuilder.andWhere('order.status = :status', { status });
    }

    if (is_paid) {
      if (is_paid == 5) {
        queryBuilder.andWhere('order.is_paid != 1');
      } else {
        queryBuilder.andWhere('order.is_paid = :is_paid', { is_paid });
      }
    }

    if (order_type) {
      queryBuilder.andWhere('order.order_type = :order_type', {
        order_type,
      });
    }

    if (sales_man_id) {
      queryBuilder.andWhere('order.sales_man_id = :sales_man_id', {
        sales_man_id,
      });
    }

    if (order_start_date && order_end_date) {
      queryBuilder.andWhere(
        'order.order_date BETWEEN :order_start_date AND :order_end_date',
        {
          order_start_date,
          order_end_date,
        },
      );
    }

    if (order_start_date && order_end_date) {
      queryBuilder.andWhere(
        'order.order_date BETWEEN :order_start_date AND :order_end_date',
        {
          order_start_date,
          order_end_date,
        },
      );
    }

    if (ordered_delivery_start_date && ordered_delivery_end_date) {
      queryBuilder.andWhere(
        'order.ordered_delivery_date BETWEEN :ordered_delivery_start_date AND :ordered_delivery_end_date',
        {
          ordered_delivery_start_date,
          ordered_delivery_end_date,
        },
      );
    }

    if (shipping_start_date && shipping_end_date) {
      queryBuilder.andWhere(
        'order.shipping_date BETWEEN :shipping_start_date AND :shipping_end_date',
        {
          shipping_start_date,
          shipping_end_date,
        },
      );
    }

    // Sorting
    if (sort) {
      const direction: any = sortDirection
        ? sortDirection.toUpperCase()
        : 'ASC';
      queryBuilder.orderBy(`order.${sort}`, direction);
    } else {
      queryBuilder.orderBy('order.order_date', 'ASC'); // Default sorting by order date
    }

    // Pagination
    queryBuilder.skip((page - 1) * limit).take(limit);

    // Execute the query and get paginated results
    const [data, total] = await queryBuilder.getManyAndCount();

    console.log('data', data);

    return new PaginatedDto(data, page, limit, total);
  }

  async getSalesDataByMonthGraph(
    orderPaginationDto: OrderPaginationDto,
  ): Promise<any> {
    const {
      page,
      limit,
      sort,
      sortDirection,
      search,
      status,
      order_no,
      client_id,
      sales_man_id,
      order_start_date,
      order_end_date,
      ordered_delivery_start_date,
      ordered_delivery_end_date,
      shipping_start_date,
      shipping_end_date,
      is_paid,
      invoice_no,
      order_type,
    } = orderPaginationDto;

    const queryBuilder = this.orderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.client', 'client')
      .leftJoinAndSelect('order.user', 'user')
      .leftJoinAndSelect('order.paymentDetails', 'paymentDetails')
      .leftJoinAndSelect('order.orderLineItem', 'orderLineItem')
      .leftJoinAndSelect('order.cancellations', 'cancellations'); // Join cancellations for refund amount

    // Filters (same as before)

    queryBuilder
      .select("DATE_FORMAT(order.order_date, '%b')", 'month') // Month name abbreviated (Jan, Feb, etc.)
      .addSelect('SUM(order.net_order_amount)', 'total_sales') // Renamed to total_sales
      .addSelect(
        'SUM(paymentDetails.amount + paymentDetails.absorb_charges)',
        'total_amount_received',
      )
      .addSelect(
        'SUM(order.sgst + order.cgst + order.igst)',
        'total_gst_collection',
      ) // GST = SGST + CGST + IGST
      .addSelect('SUM(cancellations.refund_amount)', 'total_refund_amount') // Refund amount from cancellations
      .groupBy('month');

    // queryBuilder.addSelect('SUM(paymentDetails.absorb_charges)', 'total_absorb_charges');

    if (order_no) {
      queryBuilder.andWhere('order.order_no LIKE :order_no', {
        order_no: `%${order_no}%`,
      });
    }

    if (order_no) {
      queryBuilder.andWhere('order.order_no LIKE :order_no', {
        order_no: `%${order_no}%`,
      });
    }

    if (invoice_no) {
      queryBuilder.andWhere('order.invoice_no = :invoice_no', { invoice_no });
    }

    if (client_id) {
      queryBuilder.andWhere('order.client_id = :client_id', { client_id });
    }

    if (status) {
      queryBuilder.andWhere('order.status = :status', { status });
    }

    if (is_paid) {
      if (is_paid == 5) {
        queryBuilder.andWhere('order.is_paid != 1');
      } else {
        queryBuilder.andWhere('order.is_paid = :is_paid', { is_paid });
      }
    }

    if (order_type) {
      queryBuilder.andWhere('order.order_type = :order_type', {
        order_type,
      });
    }

    if (sales_man_id) {
      queryBuilder.andWhere('order.sales_man_id = :sales_man_id', {
        sales_man_id,
      });
    }

    if (order_start_date && order_end_date) {
      queryBuilder.andWhere(
        'order.order_date BETWEEN :order_start_date AND :order_end_date',
        {
          order_start_date,
          order_end_date,
        },
      );
    }

    if (order_start_date && order_end_date) {
      queryBuilder.andWhere(
        'order.order_date BETWEEN :order_start_date AND :order_end_date',
        {
          order_start_date,
          order_end_date,
        },
      );
    }

    if (ordered_delivery_start_date && ordered_delivery_end_date) {
      queryBuilder.andWhere(
        'order.ordered_delivery_date BETWEEN :ordered_delivery_start_date AND :ordered_delivery_end_date',
        {
          ordered_delivery_start_date,
          ordered_delivery_end_date,
        },
      );
    }

    if (shipping_start_date && shipping_end_date) {
      queryBuilder.andWhere(
        'order.shipping_date BETWEEN :shipping_start_date AND :shipping_end_date',
        {
          shipping_start_date,
          shipping_end_date,
        },
      );
    }

    // Sorting
    if (sort) {
      queryBuilder.orderBy('month', 'ASC'); // Default sorting by month
    }

    //queryBuilder.skip((page - 1) * limit).take(limit);

    // Execute the query and get raw results
    const data = await queryBuilder.getRawMany();

    // Check the structure of the data
    console.log('Raw Data:', data);

    // Transform the data into the desired format
    const allMonths = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];
    const categories = allMonths;
    const salesData = new Array(12).fill(0);
    const amountReceivedData = new Array(12).fill(0);
    // const absorbChargesData = new Array(12).fill(0);
    const gstCollectionData = new Array(12).fill(0);
    const refundData = new Array(12).fill(0);

    // Map the data to the correct months
    data.forEach((item) => {
      const monthIndex = allMonths.indexOf(item.month);
      if (monthIndex !== -1) {
        // Set data for the month
        salesData[monthIndex] = parseFloat(item.total_sales) || 0;
        amountReceivedData[monthIndex] =
          parseFloat(item.total_amount_received) || 0;
        // absorbChargesData[monthIndex] =
        //   parseFloat(item.total_absorb_charges) || 0;
        gstCollectionData[monthIndex] =
          parseFloat(item.total_gst_collection) || 0; // Adding GST data
        refundData[monthIndex] = parseFloat(item.total_refund_amount) || 0; // Adding Refund data
      }
    });

    const series = [
      {
        name: 'Total Sales',
        data: salesData,
      },
      {
        name: 'Total Amount Received',
        data: amountReceivedData,
      },
      // {
      //   name: 'Total Absorb Charges',
      //   data: absorbChargesData,
      // },
      {
        name: 'Total GST Collection',
        data: gstCollectionData,
      },
      {
        name: 'Total Refund Amount',
        data: refundData,
      },
    ];

    console.log('Formatted Series:', series);

    // Return the result in the format you need
    return {
      series,
      categories,
    };
  }

  async totalSumReport(orderPaginationDto: OrderPaginationDto): Promise<any> {
    console.log('orderPaginationDto', orderPaginationDto);

    const {
      page,
      limit,
      sort,
      sortDirection,
      search,
      status,
      order_no,
      client_id,
      sales_man_id,
      order_start_date,
      order_end_date,
      ordered_delivery_start_date,
      ordered_delivery_end_date,
      shipping_start_date,
      shipping_end_date,
      is_paid,
      invoice_no,
      order_type,
      requires_gst,
    } = orderPaginationDto;

    const queryBuilder = this.orderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.client', 'client')
      .leftJoinAndSelect('order.user', 'user')
      .leftJoinAndSelect('order.paymentDetails', 'paymentDetails')
      // .leftJoinAndSelect('order.orderLineItem', 'orderLineItem')
      .leftJoinAndSelect('order.cancellations', 'cancellations'); // Join cancellations for refund amount

    // Apply filters
    if (requires_gst) {
      queryBuilder.andWhere('order.requires_gst >:requires_gst', {
        requires_gst: 0,
      });
    }
    if (order_no) {
      queryBuilder.andWhere('order.order_no LIKE :order_no', {
        order_no: `%${order_no}%`,
      });
    }

    if (invoice_no) {
      queryBuilder.andWhere('order.invoice_no = :invoice_no', { invoice_no });
    }

    if (client_id) {
      queryBuilder.andWhere('order.client_id = :client_id', { client_id });
    }

    if (status) {
      queryBuilder.andWhere('order.status = :status', { status });
    }

    if (is_paid) {
      if (is_paid === 5) {
        queryBuilder.andWhere('order.is_paid != 1');
      } else {
        queryBuilder.andWhere('order.is_paid = :is_paid', { is_paid });
      }
    }

    if (order_type) {
      queryBuilder.andWhere('order.order_type = :order_type', { order_type });
    }

    if (sales_man_id) {
      queryBuilder.andWhere('order.sales_man_id = :sales_man_id', {
        sales_man_id,
      });
    }

    if (order_start_date && order_end_date) {
      queryBuilder.andWhere(
        'order.order_date BETWEEN :order_start_date AND :order_end_date',
        { order_start_date, order_end_date },
      );
    }

    if (ordered_delivery_start_date && ordered_delivery_end_date) {
      queryBuilder.andWhere(
        'order.ordered_delivery_date BETWEEN :ordered_delivery_start_date AND :ordered_delivery_end_date',
        { ordered_delivery_start_date, ordered_delivery_end_date },
      );
    }

    if (shipping_start_date && shipping_end_date) {
      queryBuilder.andWhere(
        'order.shipping_date BETWEEN :shipping_start_date AND :shipping_end_date',
        { shipping_start_date, shipping_end_date },
      );
    }

    // Perform aggregation without grouping by order.id (no need for groupBy here)
    queryBuilder
      // .addSelect('COUNT(DISTINCT order.id)', 'total_record_count')
      .select('COUNT(DISTINCT order.id)', 'total_record_count')
      .addSelect('SUM(order.net_order_amount)', 'total_sales')
      .addSelect(
        'SUM(COALESCE(paymentDetails.amount, 0) + COALESCE(paymentDetails.absorb_charges, 0))',
        'total_amount_received',
      )
      .addSelect('SUM(COALESCE(order.sgst, 0))', 'total_sgst')
      .addSelect('SUM(COALESCE(order.cgst, 0))', 'total_cgst')
      .addSelect('SUM(COALESCE(order.igst, 0))', 'total_igst')
      .addSelect('SUM(COALESCE(order.tds, 0))', 'total_tds')
      .addSelect(
        'SUM(COALESCE(order.sgst, 0) + COALESCE(order.cgst, 0) + COALESCE(order.igst, 0))',
        'total_gst_collection',
      )
      .addSelect(
        'SUM(COALESCE(cancellations.refund_amount, 0))',
        'total_refund_amount',
      );

    // const sql = await queryBuilder.getQuery();
    // console.log('dddd', sql);

    // Sorting
    // if (sort) {
    //   const direction: any = sortDirection
    //     ? sortDirection.toUpperCase()
    //     : 'ASC';
    //   queryBuilder.orderBy(`order.${sort}`, direction);
    // } else {
    //   queryBuilder.orderBy('order.order_date', 'ASC'); // Default sorting by order date
    // }

    // Pagination
    //queryBuilder.skip((page - 1) * limit).take(limit);

    // Execute the query and get raw result
    const data = await queryBuilder.getRawOne();

    return data;
  }

  /***:- gst report  -:***/

  async gstReportClientWise(
    orderPaginationDto: OrderPaginationDto,
  ): Promise<any> {
    const {
      page,
      limit,
      sort,
      sortDirection,
      search,
      status,
      order_no,
      client_id,
      sales_man_id,
      order_start_date,
      order_end_date,
      ordered_delivery_start_date,
      ordered_delivery_end_date,
      shipping_start_date,
      shipping_end_date,
      is_paid,
      invoice_no,
      order_type,
    } = orderPaginationDto;

    const queryBuilder = this.orderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.client', 'client')
      .leftJoinAndSelect('order.user', 'user');
    // .leftJoinAndSelect('order.paymentDetails', 'paymentDetails')
    // .leftJoinAndSelect('order.orderLineItem', 'orderLineItem')
    // .leftJoinAndSelect('order.cancellations', 'cancellations'); // Join cancellations for refund amount

    queryBuilder

      .select('client.client_name AS client_name')

      .addSelect('SUM(order.net_order_amount)', 'total_sales')

      .addSelect('SUM(order.sgst)', 'total_sgst')
      .addSelect('SUM( order.cgst)', 'total_cgst')
      .addSelect('SUM(order.igst)', 'total_igst')
      .addSelect(
        'SUM(order.sgst + order.cgst + order.igst)',
        'total_gst_collection',
      )
      .groupBy('order.client_id');

    /*queryBuilder

      .select("DATE_FORMAT(order.order_date, '%b')", 'month') 
      .addSelect('SUM(order.net_order_amount)', 'total_sales') 
      .addSelect(
        'SUM(paymentDetails.amount + paymentDetails.absorb_charges)',
        'total_amount_paid',
      )
      .addSelect(
        'SUM(order.sgst + order.cgst + order.igst)',
        'total_gst_collection',
      )
      .addSelect('SUM(cancellations.refund_amount)', 'total_refund_amount') 
      .groupBy('month');*/

    // queryBuilder.addSelect('SUM(paymentDetails.absorb_charges)', 'total_absorb_charges');

    if (order_no) {
      queryBuilder.andWhere('order.order_no LIKE :order_no', {
        order_no: `%${order_no}%`,
      });
    }

    if (order_no) {
      queryBuilder.andWhere('order.order_no LIKE :order_no', {
        order_no: `%${order_no}%`,
      });
    }

    if (invoice_no) {
      queryBuilder.andWhere('order.invoice_no = :invoice_no', { invoice_no });
    }

    if (client_id) {
      queryBuilder.andWhere('order.client_id = :client_id', { client_id });
    }

    if (status) {
      queryBuilder.andWhere('order.status = :status', { status });
    }

    if (is_paid) {
      if (is_paid == 5) {
        queryBuilder.andWhere('order.is_paid != 1');
      } else {
        queryBuilder.andWhere('order.is_paid = :is_paid', { is_paid });
      }
    }

    if (order_type) {
      queryBuilder.andWhere('order.order_type = :order_type', {
        order_type,
      });
    }

    if (sales_man_id) {
      queryBuilder.andWhere('order.sales_man_id = :sales_man_id', {
        sales_man_id,
      });
    }

    if (order_start_date && order_end_date) {
      queryBuilder.andWhere(
        'order.order_date BETWEEN :order_start_date AND :order_end_date',
        {
          order_start_date,
          order_end_date,
        },
      );
    }

    if (order_start_date && order_end_date) {
      queryBuilder.andWhere(
        'order.order_date BETWEEN :order_start_date AND :order_end_date',
        {
          order_start_date,
          order_end_date,
        },
      );
    }

    if (ordered_delivery_start_date && ordered_delivery_end_date) {
      queryBuilder.andWhere(
        'order.ordered_delivery_date BETWEEN :ordered_delivery_start_date AND :ordered_delivery_end_date',
        {
          ordered_delivery_start_date,
          ordered_delivery_end_date,
        },
      );
    }

    if (shipping_start_date && shipping_end_date) {
      queryBuilder.andWhere(
        'order.shipping_date BETWEEN :shipping_start_date AND :shipping_end_date',
        {
          shipping_start_date,
          shipping_end_date,
        },
      );
    }

    // Sorting
    if (sort) {
      const direction: any = sortDirection
        ? sortDirection.toUpperCase()
        : 'ASC';
      queryBuilder.orderBy(`order.${sort}`, direction);
    } else {
      queryBuilder.orderBy('order.order_date', 'ASC'); // Default sorting by order date
    }

    // Pagination
    queryBuilder.skip((page - 1) * limit).take(limit);

    // Execute the query and get raw results
    const data = await queryBuilder.getRawMany();

    // Check the structure of the data
    console.log('Raw Data:', data);

    return new PaginatedDto(data, page, limit, data.length);
  }
  /***:- partial gst report  -:***/

  async partialGstReport(dto: OrderPaginationDto): Promise<any> {
    const {
      page,
      limit,
      sort,
      sortDirection,
      order_no,
      client_id,
      sales_man_id,
      order_start_date,
      order_end_date,
      invoice_no,
      order_type,
    } = dto;

    let rawQuery =
      'SELECT `order`.`id` AS `order_id`, `order`.`order_no` AS `order_order_no`, `order`.`invoice_no` AS `order_invoice_no`, `order`.`order_date` AS `order_order_date`, `order`.`client_id` AS `order_client_id`, `order`.`country` AS `order_country`, `order`.`net_order_amount` AS `order_net_order_amount`, `order`.`due_amount` AS `order_due_amount`, `order`.`payment_method_id` AS `order_payment_method_id`, `order`.`shipping_amount` AS `order_shipping_amount`, `order`.`shipping_date` AS `order_shipping_date`, `order`.`requires_gst` AS `order_requires_gst`, `order`.`sgst` AS `order_sgst`, `order`.`cgst` AS `order_cgst`, `order`.`igst` AS `order_igst`, `order`.`tds` AS `order_tds`, `order`.`shopify_order_id` AS `order_shopify_order_id`, `order`.`order_ref_no` AS `order_order_ref_no`, `order`.`sales_man_id` AS `order_sales_man_id`, `order`.`order_type` AS `order_order_type`, `order`.`is_paid` AS `order_is_paid`, `order`.`status` AS `order_status`, `client`.`id` AS `client_id`, `client`.`client_name` AS `client_client_name`, `client`.`status` AS `client_status`,  (COALESCE(`order`.`net_order_amount`, 0) - COALESCE(`order`.`due_amount`, 0))  AS `total_paid_amount`, SUM(`order`.`sgst` + `order`.`cgst` + `order`.`igst`) AS `total_gst_charge`,  (`order`.`net_order_amount`-`order`.`due_amount`-(`order`.`net_order_amount`-(`order`.`cgst`+`order`.`sgst`+`order`.`igst`)-`order`.`shipping_amount`)) AS `total_gst_collection` FROM `orders` `order` LEFT JOIN `clients` `client` ON `client`.`id`=`order`.`client_id` WHERE `order`.`is_paid` = 2 AND `order`.`requires_gst` > 0 ';

    if (sales_man_id) {
      rawQuery += ' AND `order`.`sales_man_id` =' + sales_man_id;
    }

    if (invoice_no) {
      rawQuery += ' AND order.invoice_no = ' + `"${invoice_no}"`;
    }

    if (client_id != null && client_id != '') {
      rawQuery += ' AND client.id = ' + `${client_id}`;
    }

    if (order_no) {
      rawQuery += ' AND `order`.`order_no` =' + `"${order_no}"`;
    }

    if (order_type) {
      rawQuery += ' AND `order`.`order_type` =' + `"${order_type}"`;
    }

    if (order_start_date && order_end_date) {
      rawQuery +=
        ' AND `order`.`order_date` BETWEEN ' +
        `"${order_start_date}"` +
        ' AND ' +
        `"${order_end_date}"`;
    }

    rawQuery += ' GROUP BY  `order`.`id` ';
    rawQuery += ' having  total_gst_collection > 0 ';

    if (sort) {
      const direction: any = sortDirection
        ? sortDirection.toUpperCase()
        : 'ASC';
      let mrg = '';
      if (sort == 'order_date' || sort == 'id') {
        mrg = 'order.';
      }
      rawQuery += ' ORDER BY ' + `${mrg}${sort}` + ` ${direction} `;
    } else {
      rawQuery += ' ORDER BY  total_gst_collection DESC ';
    }

    const rawCount = rawQuery;
    console.log('rawCount', rawCount);

    rawQuery += ` LIMIT ${limit} OFFSET ${(page - 1) * limit}`;

    const data = await this.entityManager.query(rawQuery);
    const totalCount = await this.entityManager.query(rawCount);

    return new PaginatedDto(data, page, limit, totalCount.length);
  }

  async partialGstReportSummary(dto: OrderPaginationDto): Promise<any> {
    const {
      page,
      limit,
      sort,
      sortDirection,
      order_no,
      client_id,
      sales_man_id,
      order_start_date,
      order_end_date,
      invoice_no,
      order_type,
    } = dto;

    let rawQuery =
      'SELECT count(`order`.`id`) AS `rows_number`,  SUM(COALESCE(`order`.`net_order_amount`, 0) - COALESCE(`order`.`due_amount`, 0))  AS `total_paid_amount`, SUM(`order`.`sgst` + `order`.`cgst` + `order`.`igst`) AS `total_gst_charge`,  (`order`.`net_order_amount`-`order`.`due_amount`-(`order`.`net_order_amount`-(`order`.`cgst`+`order`.`sgst`+`order`.`igst`)-`order`.`shipping_amount`)) AS `total_gst_collection` FROM `orders` `order` LEFT JOIN `clients` `client` ON `client`.`id`=`order`.`client_id` WHERE `order`.`is_paid` = 2 AND `order`.`requires_gst` > 0 ';

    if (sales_man_id) {
      rawQuery += ' AND `order`.`sales_man_id` =' + sales_man_id;
    }

    if (invoice_no) {
      rawQuery += ' AND `order`.`invoice_no` = ' + `"${invoice_no}"`;
    }

    if (client_id != null && client_id != '') {
      rawQuery += ' AND `client`.`id` = ' + `${client_id}`;
    }

    if (order_no) {
      rawQuery += ' AND `order`.`order_no` =' + `"${order_no}"`;
    }

    if (order_type) {
      rawQuery += ' AND `order`.`order_type` =' + `"${order_type}"`;
    }

    if (order_start_date && order_end_date) {
      rawQuery +=
        ' AND `order`.`order_date` BETWEEN ' +
        `"${order_start_date}"` +
        ' AND ' +
        `"${order_end_date}"`;
    }

    // rawQuery += ' GROUP BY  `order`.`id` ';
    rawQuery += ' having  total_gst_collection > 0 ';

    if (sort) {
      const direction: any = sortDirection
        ? sortDirection.toUpperCase()
        : 'ASC';
      let mrg = '';
      if (sort == 'order_date' || sort == 'id') {
        mrg = 'order.';
      }
      rawQuery += ' ORDER BY ' + `${mrg}${sort}` + ` ${direction} `;
    } else {
      rawQuery += ' ORDER BY  total_gst_collection DESC ';
    }

    const rawCount = rawQuery;
    console.log('rawCount', rawCount);

    rawQuery += ` LIMIT ${limit} OFFSET ${(page - 1) * limit}`;

    const data = await this.entityManager.query(rawQuery);
    //const totalCount = await this.entityManager.query(rawCount);

    return data;
  }

  async gstReportPaidReport(dto: OrderPaginationDto): Promise<any> {
    const {
      page,
      limit,
      sort,
      sortDirection,
      order_no,
      client_id,
      sales_man_id,
      order_start_date,
      order_end_date,
      invoice_no,
      order_type,
    } = dto;

    let rawQuery =
      'SELECT `order`.`id` AS `order_id`, `order`.`order_no` AS `order_order_no`, `order`.`invoice_no` AS `order_invoice_no`, `order`.`order_date` AS `order_order_date`, `order`.`client_id` AS `order_client_id`, `order`.`country` AS `order_country`, `order`.`net_order_amount` AS `order_net_order_amount`, `order`.`due_amount` AS `order_due_amount`, `order`.`payment_method_id` AS `order_payment_method_id`, `order`.`shipping_amount` AS `order_shipping_amount`, `order`.`shipping_date` AS `order_shipping_date`, `order`.`requires_gst` AS `order_requires_gst`, `order`.`sgst` AS `order_sgst`, `order`.`cgst` AS `order_cgst`, `order`.`igst` AS `order_igst`, `order`.`tds` AS `order_tds`, `order`.`shopify_order_id` AS `order_shopify_order_id`, `order`.`order_ref_no` AS `order_order_ref_no`, `order`.`sales_man_id` AS `order_sales_man_id`, `order`.`order_type` AS `order_order_type`, `order`.`is_paid` AS `order_is_paid`, `order`.`status` AS `order_status`, `client`.`id` AS `client_id`, `client`.`client_name` AS `client_client_name`, `client`.`status` AS `client_status`,  (COALESCE(`order`.`net_order_amount`, 0) - COALESCE(`order`.`due_amount`, 0))  AS `total_paid_amount`, SUM(`order`.`sgst` + `order`.`cgst` + `order`.`igst`) AS `total_gst_charge`,  (`order`.`net_order_amount`-`order`.`due_amount`-(`order`.`net_order_amount`-(`order`.`cgst`+`order`.`sgst`+`order`.`igst`)-`order`.`shipping_amount`)) AS `total_gst_collection` FROM `orders` `order` LEFT JOIN `clients` `client` ON `client`.`id`=`order`.`client_id` WHERE `order`.`is_paid` = 1 AND `order`.`requires_gst` > 0 ';

    if (sales_man_id) {
      rawQuery += ' AND `order`.`sales_man_id` =' + sales_man_id;
    }

    if (invoice_no) {
      rawQuery += ' AND order.invoice_no = ' + `"${invoice_no}"`;
    }

    if (client_id != null && client_id != '') {
      rawQuery += ' AND client.id = ' + `${client_id}`;
    }

    if (order_no) {
      rawQuery += ' AND `order`.`order_no` =' + `"${order_no}"`;
    }

    if (order_type) {
      rawQuery += ' AND `order`.`order_type` =' + `"${order_type}"`;
    }

    if (order_start_date && order_end_date) {
      rawQuery +=
        ' AND `order`.`order_date` BETWEEN ' +
        `"${order_start_date}"` +
        ' AND ' +
        `"${order_end_date}"`;
    }

    rawQuery += ' GROUP BY  `order`.`client_id` ';
    rawQuery += ' having  total_gst_collection = total_gst_charge ';

    if (sort) {
      const direction: any = sortDirection
        ? sortDirection.toUpperCase()
        : 'ASC';
      let mrg = '';
      if (sort == 'order_date' || sort == 'id') {
        mrg = '`order`.';
      }
      rawQuery += ' ORDER BY ' + `${mrg}${sort}` + ` ${direction} `;
    } else {
      rawQuery += ' ORDER BY  total_gst_collection DESC ';
    }

    const rawCount = rawQuery;
    console.log('rawCount', rawCount);

    rawQuery += ` LIMIT ${limit} OFFSET ${(page - 1) * limit}`;

    const data = await this.entityManager.query(rawQuery);
    const totalCount = await this.entityManager.query(rawCount);

    return new PaginatedDto(data, page, limit, totalCount.length);
  }

  async gstReportPaidSummery(dto: OrderPaginationDto): Promise<any> {
    const {
      page,
      limit,
      sort,
      sortDirection,
      order_no,
      client_id,
      sales_man_id,
      order_start_date,
      order_end_date,
      invoice_no,
      order_type,
    } = dto;

    let rawQuery =
      'SELECT count(`order`.`id`) AS `rows_number`,  SUM(COALESCE(`order`.`net_order_amount`, 0) - COALESCE(`order`.`due_amount`, 0))  AS `total_paid_amount`, SUM(`order`.`sgst` + `order`.`cgst` + `order`.`igst`) AS `total_gst_charge`,  (`order`.`net_order_amount`-`order`.`due_amount`-(`order`.`net_order_amount`-(`order`.`cgst`+`order`.`sgst`+`order`.`igst`)-`order`.`shipping_amount`)) AS `total_gst_collection` FROM `orders` `order` LEFT JOIN `clients` `client` ON `client`.`id`=`order`.`client_id` WHERE `order`.`is_paid` = 1 AND `order`.`requires_gst` > 0 ';

    if (sales_man_id) {
      rawQuery += ' AND `order`.`sales_man_id` =' + sales_man_id;
    }

    if (invoice_no) {
      rawQuery += ' AND `order`.`invoice_no` = ' + `"${invoice_no}"`;
    }

    if (client_id != null && client_id != '') {
      rawQuery += ' AND `client`.`id` = ' + `${client_id}`;
    }

    if (order_no) {
      rawQuery += ' AND `order`.`order_no` =' + `"${order_no}"`;
    }

    if (order_type) {
      rawQuery += ' AND `order`.`order_type` =' + `"${order_type}"`;
    }

    if (order_start_date && order_end_date) {
      rawQuery +=
        ' AND `order`.`order_date` BETWEEN ' +
        `"${order_start_date}"` +
        ' AND ' +
        `"${order_end_date}"`;
    }

    rawQuery += ' GROUP BY  `order`.`client_id` ';
    rawQuery += ' having  total_gst_collection = total_gst_charge ';

    if (sort) {
      const direction: any = sortDirection
        ? sortDirection.toUpperCase()
        : 'ASC';
      let mrg = '';
      if (sort == 'order_date' || sort == 'id') {
        mrg = '`order`.';

        console.log('mrg', mrg);
      }
      rawQuery += ' ORDER BY ' + `${mrg}${sort}` + ` ${direction} `;
    } else {
      rawQuery += ' ORDER BY  total_gst_collection DESC ';
    }

    const rawCount = rawQuery;
    console.log('rawCount', rawCount);

    // rawQuery += ` LIMIT ${limit} OFFSET ${(page - 1) * limit}`;

    const data = await this.entityManager.query(rawQuery);

    const summedResults = data.reduce(
      (acc, row) => {
        acc.rows_number += parseFloat(row.rows_number);
        acc.total_paid_amount += parseFloat(row.total_paid_amount);
        acc.total_gst_charge += parseFloat(row.total_gst_charge);
        acc.total_gst_collection += parseFloat(row.total_gst_collection);
        return acc;
      },
      {
        rows_number: 0,
        total_paid_amount: 0,
        total_gst_charge: 0,
        total_gst_collection: 0,
      },
    );

    // Return both the result data and the summed totals
    return {
      // data,
      ...summedResults,
    };
  }

  async tdsReportClientWise_bkp_27_12_2024(
    orderPaginationDto: OrderPaginationDto,
  ): Promise<any> {
    const {
      page,
      limit,
      sort,
      sortDirection,
      search,
      status,
      order_no,
      client_id,
      sales_man_id,
      order_start_date,
      order_end_date,
      ordered_delivery_start_date,
      ordered_delivery_end_date,
      shipping_start_date,
      shipping_end_date,
      is_paid,
      invoice_no,
      order_type,
    } = orderPaginationDto;
    console.log('orderPaginationDto', orderPaginationDto);

    const queryBuilder = this.orderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.client', 'client')
      .leftJoinAndSelect('order.user', 'user')
      .leftJoinAndSelect('order.paymentDetails', 'paymentDetails');

    // Select aggregations
    queryBuilder
      .addSelect(
        'SUM(COALESCE(paymentDetails.absorb_charges, 0))',
        'total_absorb_charges',
      )
      .addSelect(
        'SUM(COALESCE(paymentDetails.amount, 0))',
        'total_amount_received',
      )
      .addSelect('SUM(COALESCE(order.net_order_amount, 0))', 'total_sales')
      .groupBy('order.client_id')
      .addGroupBy('order.id');

    // Deduction Reason ID filter
    queryBuilder.andWhere(
      'paymentDetails.deduction_reason_id = :deduction_reason_id',
      {
        deduction_reason_id: 36, // Assuming 36 is the relevant deduction reason ID
      },
    );

    // Apply filters from pagination DTO
    if (order_no) {
      queryBuilder.andWhere('order.order_no LIKE :order_no', {
        order_no: `%${order_no}%`,
      });
    }

    if (invoice_no) {
      queryBuilder.andWhere('order.invoice_no = :invoice_no', { invoice_no });
    }

    if (client_id) {
      queryBuilder.andWhere('order.client_id = :client_id', { client_id });
    }

    if (status) {
      queryBuilder.andWhere('order.status = :status', { status });
    }

    if (is_paid) {
      if (is_paid === 5) {
        queryBuilder.andWhere('order.is_paid != 1');
      } else {
        queryBuilder.andWhere('order.is_paid = :is_paid', { is_paid });
      }
    }

    if (order_type) {
      queryBuilder.andWhere('order.order_type = :order_type', { order_type });
    }

    if (sales_man_id) {
      queryBuilder.andWhere('order.sales_man_id = :sales_man_id', {
        sales_man_id,
      });
    }

    if (order_start_date && order_end_date) {
      queryBuilder.andWhere(
        'order.order_date BETWEEN :order_start_date AND :order_end_date',
        {
          order_start_date,
          order_end_date,
        },
      );
    }

    if (ordered_delivery_start_date && ordered_delivery_end_date) {
      queryBuilder.andWhere(
        'order.ordered_delivery_date BETWEEN :ordered_delivery_start_date AND :ordered_delivery_end_date',
        {
          ordered_delivery_start_date,
          ordered_delivery_end_date,
        },
      );
    }

    if (shipping_start_date && shipping_end_date) {
      queryBuilder.andWhere(
        'order.shipping_date BETWEEN :shipping_start_date AND :shipping_end_date',
        {
          shipping_start_date,
          shipping_end_date,
        },
      );
    }

    // Sorting logic
    if (sort) {
      const direction: any = sortDirection
        ? sortDirection.toUpperCase()
        : 'ASC';
      queryBuilder.orderBy(`order.${sort}`, direction);
    } else {
      queryBuilder.orderBy('order.order_date', 'ASC'); // Default sorting by order date
    }

    // Pagination logic
    queryBuilder.skip((page - 1) * limit).take(limit);

    // Uncomment below to log the SQL query for debugging
    // const sql = await queryBuilder.getQuery();
    // console.log('Generated SQL:', sql);

    // Execute the query and get raw results
    const data = await queryBuilder.getRawMany();

    // Handle pagination and returning data
    const totalCount = await queryBuilder.getCount(); // Get the total number of rows without pagination
    return new PaginatedDto(data, page, limit, totalCount); // Return paginated data
  }

  async tdsReportClientWise(
    orderPaginationDto: OrderPaginationDto,
  ): Promise<any> {
    const {
      page,
      limit,
      sort,
      sortDirection,
      order_no,
      client_id,
      sales_man_id,
      order_start_date,
      order_end_date,
      is_paid,
      invoice_no,
      order_type,
      requires_gst,
    } = orderPaginationDto;

    let rawQuery =
      'SELECT `order`.`id` AS `order_id`, `order`.`order_no` AS `order_order_no`, `order`.`invoice_no` AS `order_invoice_no`, `order`.`order_date` AS `order_order_date`, `order`.`client_id` AS `order_client_id`, `order`.`country` AS `order_country`, `order`.`net_order_amount` AS `order_net_order_amount`, `order`.`due_amount` AS `order_due_amount`, `order`.`payment_method_id` AS `order_payment_method_id`, `order`.`payment_term_id` AS `order_payment_term_id`, `order`.`order_instruction` AS `order_order_instruction`, `order`.`is_delivered` AS `order_is_delivered`, `order`.`delivery_method` AS `order_delivery_method`, `order`.`ordered_delivery_date` AS `order_ordered_delivery_date`, `order`.`shipping_tracking_info` AS `order_shipping_tracking_info`, `order`.`shipping_note` AS `order_shipping_note`, `order`.`shipping_amount` AS `order_shipping_amount`, `order`.`shipping_date` AS `order_shipping_date`, `order`.`requires_gst` AS `order_requires_gst`, `order`.`sgst` AS `order_sgst`, `order`.`cgst` AS `order_cgst`, `order`.`igst` AS `order_igst`, `order`.`tds` AS `order_tds`, `order`.`sales_man_id` AS `order_sales_man_id`, `order`.`order_type` AS `order_order_type`, `order`.`is_paid` AS `order_is_paid`, `order`.`status` AS `order_status`, `client`.`id` AS `client_id`, `client`.`ctype_id` AS `client_ctype_id`, `client`.`default_payment_terms_id` AS `client_default_payment_terms_id`, `client`.`client_name` AS `client_client_name`, `client`.`total_order` AS `client_total_order`, `client`.`last_order_date` AS `client_last_order_date`, `client`.`status` AS `client_status`, `user`.`id` AS `user_id`,`paymentDetails`.`id` AS `paymentDetails_id`, `paymentDetails`.`procurement_id` AS `paymentDetails_procurement_id`, `paymentDetails`.`deduction_reason_id` AS `paymentDetails_deduction_reason_id`, `paymentDetails`.`order_id` AS `paymentDetails_order_id`, `paymentDetails`.`payment_id` AS `paymentDetails_payment_id`, `paymentDetails`.`amount` AS `paymentDetails_amount`, `paymentDetails`.`absorb_charges` AS `paymentDetails_absorb_charges`, `paymentDetails`.`status` AS `paymentDetails_status`, SUM(COALESCE(`paymentDetails`.`absorb_charges`, 0)) AS `total_absorb_charges`, SUM(COALESCE(`paymentDetails`.`amount`, 0)) AS `total_amount_received`, SUM(COALESCE(`order`.`net_order_amount`, 0)) AS `total_sales` FROM `orders` `order` LEFT JOIN `clients` `client` ON `client`.`id`=`order`.`client_id`  LEFT JOIN `users` `user` ON `user`.`id`=`order`.`sales_man_id`  LEFT JOIN `payment_details` `paymentDetails` ON `paymentDetails`.`order_id`=`order`.`id` WHERE `paymentDetails`.`deduction_reason_id` = 36 and `order`.`status` = 1 ';

    if (requires_gst) {
      rawQuery += ' AND `order`.`requires_gst` > 0 ';
    }

    if (is_paid) {
      rawQuery += ' AND `order`.`is_paid` = 1 ';
    }

    if (sales_man_id) {
      rawQuery += ' AND `order`.`sales_man_id` =' + sales_man_id;
    }

    if (invoice_no) {
      rawQuery += ' AND order.invoice_no = ' + `"${invoice_no}"`;
    }

    if (client_id != null) {
      rawQuery += ' AND client.id = ' + `${client_id}`;
    }

    if (order_no) {
      rawQuery += ' AND `order`.`order_no` =' + `"${order_no}"`;
    }

    if (order_type) {
      rawQuery += ' AND `order`.`order_type` =' + `"${order_type}"`;
    }

    if (order_start_date && order_end_date) {
      rawQuery +=
        ' AND `order`.`order_date` BETWEEN ' +
        `"${order_start_date}"` +
        ' AND ' +
        `"${order_end_date}"`;
    }

    rawQuery += ' GROUP BY `order`.`client_id`, `order`.`id` ';

    if (sort) {
      const direction: any = sortDirection
        ? sortDirection.toUpperCase()
        : 'ASC';
      let mrg = '';
      if (sort == 'order_date') {
        mrg = 'order.';
      }
      rawQuery += ' ORDER BY ' + `${mrg}${sort}` + ` ${direction} `;
    } else {
      rawQuery += ' ORDER BY  total_absorb_charges DESC ';
    }

    const rawCount = rawQuery;
    console.log('rawCount', rawCount);

    rawQuery += ` LIMIT ${limit} OFFSET ${(page - 1) * limit}`;

    const data = await this.entityManager.query(rawQuery);
    const totalCount = await this.entityManager.query(rawCount);

    return new PaginatedDto(data, page, limit, totalCount.length);
  }

  async generateProfitAndCostReport5(
    orderPaginationDto: OrderPaginationDto,
  ): Promise<any> {
    const {
      page,
      limit,
      sort,
      sortDirection,
      search,
      status,
      order_no,
      client_id,
      sales_man_id,
      order_start_date,
      order_end_date,
      ordered_delivery_start_date,
      ordered_delivery_end_date,
      shipping_start_date,
      shipping_end_date,
      is_paid,
      invoice_no,
      order_type,
    } = orderPaginationDto;
    console.log('orderPaginationDto', orderPaginationDto);

    const queryBuilder = this.orderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.orderLineItem', 'orderLineItem')
      .leftJoinAndSelect('orderLineItem.product', 'product')
      .leftJoinAndSelect('order.paymentDetails', 'paymentDetails')
      .leftJoinAndSelect('order.client', 'client')
      .leftJoinAndSelect('order.user', 'user');

    // Select aggregations for cost price, sale price and profit
    queryBuilder
      .addSelect(
        '(COALESCE(orderLineItem.quantity, 0) * COALESCE(orderLineItem.line_item_cost_price, 0))',
        'total_cost_price',
      )
      .addSelect(
        '(COALESCE(orderLineItem.quantity, 0) * COALESCE(orderLineItem.line_item_unit_price, 0))',
        'total_sale_price',
      )
      .addSelect(
        'sum(COALESCE(orderLineItem.cgst, 0)+COALESCE(orderLineItem.sgst, 0)+COALESCE(orderLineItem.igst, 0))',
        'total_gst_collection',
      )
      .addSelect(
        '(COALESCE(orderLineItem.quantity, 0) * COALESCE(orderLineItem.line_item_unit_price, 0))-(COALESCE(orderLineItem.quantity, 0) * COALESCE(orderLineItem.line_item_cost_price, 0))',
        'total_profit',
      )
      // .groupBy('order.client_id')
      .addGroupBy('order.id');

    // Apply filters from pagination DTO
    if (order_no) {
      queryBuilder.andWhere('order.order_no LIKE :order_no', {
        order_no: `%${order_no}%`,
      });
    }

    if (invoice_no) {
      queryBuilder.andWhere('order.invoice_no = :invoice_no', { invoice_no });
    }

    if (client_id) {
      queryBuilder.andWhere('order.client_id = :client_id', { client_id });
    }

    if (status) {
      queryBuilder.andWhere('order.status = :status', { status });
    }

    if (is_paid) {
      if (is_paid === 5) {
        queryBuilder.andWhere('order.is_paid != 1');
      } else {
        queryBuilder.andWhere('order.is_paid = :is_paid', { is_paid });
      }
    }

    if (order_type) {
      queryBuilder.andWhere('order.order_type = :order_type', { order_type });
    }

    if (sales_man_id) {
      queryBuilder.andWhere('order.sales_man_id = :sales_man_id', {
        sales_man_id,
      });
    }

    if (order_start_date && order_end_date) {
      queryBuilder.andWhere(
        'order.order_date BETWEEN :order_start_date AND :order_end_date',
        {
          order_start_date,
          order_end_date,
        },
      );
    }

    if (ordered_delivery_start_date && ordered_delivery_end_date) {
      queryBuilder.andWhere(
        'order.ordered_delivery_date BETWEEN :ordered_delivery_start_date AND :ordered_delivery_end_date',
        {
          ordered_delivery_start_date,
          ordered_delivery_end_date,
        },
      );
    }

    if (shipping_start_date && shipping_end_date) {
      queryBuilder.andWhere(
        'order.shipping_date BETWEEN :shipping_start_date AND :shipping_end_date',
        {
          shipping_start_date,
          shipping_end_date,
        },
      );
    }

    // Sorting logic
    if (sort) {
      const direction: any = sortDirection
        ? sortDirection.toUpperCase()
        : 'ASC';
      queryBuilder.orderBy(`order.${sort}`, direction);
    } else {
      queryBuilder.orderBy('order.order_date', 'ASC'); // Default sorting by order date
    }

    // Pagination logic
    queryBuilder.skip((page - 1) * limit).take(limit);

    // Uncomment below to log the SQL query for debugging
    // const sql = await queryBuilder.getQuery();
    // console.log('Generated SQL:', sql);

    // Execute the query and get raw results
    const data = await queryBuilder.getRawMany();

    // Handle pagination and returning data
    const totalCount = await queryBuilder.getCount(); // Get the total number of rows without pagination
    return new PaginatedDto(data, page, limit, totalCount); // Return paginated data
  }

  async generateProfitAndCostReport_bkp_27_12_2024(
    orderPaginationDto: OrderPaginationDto,
  ): Promise<any> {
    const {
      page,
      limit,
      sort,
      sortDirection,
      search,
      status,
      order_no,
      client_id,
      sales_man_id,
      order_start_date,
      order_end_date,
      ordered_delivery_start_date,
      ordered_delivery_end_date,
      shipping_start_date,
      shipping_end_date,
      is_paid,
      invoice_no,
      order_type,
    } = orderPaginationDto;
    console.log('orderPaginationDto', orderPaginationDto);

    const queryBuilder = this.orderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.orderLineItem', 'orderLineItem')
      .leftJoinAndSelect('orderLineItem.product', 'product')
      .leftJoinAndSelect('order.paymentDetails', 'paymentDetails')
      .leftJoinAndSelect('order.client', 'client')
      .leftJoinAndSelect('order.user', 'user');

    // Select aggregations for cost price, sale price and profit
    queryBuilder
      .addSelect(
        '(COALESCE(orderLineItem.quantity, 0) * COALESCE(product.cost_price, 0))',
        'total_cost_price',
      )
      .addSelect(
        '(COALESCE(orderLineItem.quantity, 0) * COALESCE(product.sale_price, 0))',
        'total_sale_price', // Gross sale price (including GST)
      )
      .addSelect(
        // Calculate GST amount (CGST + SGST + IGST) and subtract from the sale price
        'sum(COALESCE(orderLineItem.cgst, 0) + COALESCE(orderLineItem.sgst, 0) + COALESCE(orderLineItem.igst, 0))',
        'total_gst_collection',
      )
      .addSelect(
        // Adjust sale price to exclude GST and calculate profit (Sale price without GST - Cost price)
        '(COALESCE(orderLineItem.quantity, 0) * COALESCE(product.sale_price, 0)) - sum(COALESCE(orderLineItem.cgst, 0) + COALESCE(orderLineItem.sgst, 0) + COALESCE(orderLineItem.igst, 0)) - (COALESCE(orderLineItem.quantity, 0) * COALESCE(product.cost_price, 0))',
        'total_profit',
      )
      .addGroupBy('order.id');

    // Apply filters from pagination DTO
    if (order_no) {
      queryBuilder.andWhere('order.order_no LIKE :order_no', {
        order_no: `%${order_no}%`,
      });
    }

    if (invoice_no) {
      queryBuilder.andWhere('order.invoice_no = :invoice_no', { invoice_no });
    }

    if (client_id) {
      queryBuilder.andWhere('order.client_id = :client_id', { client_id });
    }

    if (status) {
      queryBuilder.andWhere('order.status = :status', { status });
    }

    if (is_paid) {
      if (is_paid === 5) {
        queryBuilder.andWhere('order.is_paid != 1');
      } else {
        queryBuilder.andWhere('order.is_paid = :is_paid', { is_paid });
      }
    }

    if (order_type) {
      queryBuilder.andWhere('order.order_type = :order_type', { order_type });
    }

    if (sales_man_id) {
      queryBuilder.andWhere('order.sales_man_id = :sales_man_id', {
        sales_man_id,
      });
    }

    if (order_start_date && order_end_date) {
      queryBuilder.andWhere(
        'order.order_date BETWEEN :order_start_date AND :order_end_date',
        {
          order_start_date,
          order_end_date,
        },
      );
    }

    if (ordered_delivery_start_date && ordered_delivery_end_date) {
      queryBuilder.andWhere(
        'order.ordered_delivery_date BETWEEN :ordered_delivery_start_date AND :ordered_delivery_end_date',
        {
          ordered_delivery_start_date,
          ordered_delivery_end_date,
        },
      );
    }

    if (shipping_start_date && shipping_end_date) {
      queryBuilder.andWhere(
        'order.shipping_date BETWEEN :shipping_start_date AND :shipping_end_date',
        {
          shipping_start_date,
          shipping_end_date,
        },
      );
    }

    // Sorting logic
    if (sort) {
      const direction: any = sortDirection
        ? sortDirection.toUpperCase()
        : 'ASC';
      queryBuilder.orderBy(`order.${sort}`, direction);
    } else {
      queryBuilder.orderBy('order.order_date', 'ASC'); // Default sorting by order date
    }

    // Pagination logic
    queryBuilder.skip((page - 1) * limit).take(limit);

    // Execute the query and get raw results
    const data = await queryBuilder.getRawMany();

    // Handle pagination and returning data
    const totalCount = await queryBuilder.getCount(); // Get the total number of rows without pagination
    return new PaginatedDto(data, page, limit, totalCount); // Return paginated data
  }

  async generateProfitAndCostReport(
    orderPaginationDto: OrderPaginationDto,
  ): Promise<any> {
    const {
      page,
      limit,
      sort,
      sortDirection,
      search,
      status,
      order_no,
      client_id,
      sales_man_id,
      order_start_date,
      order_end_date,
      ordered_delivery_start_date,
      ordered_delivery_end_date,
      shipping_start_date,
      shipping_end_date,
      is_paid,
      invoice_no,
      order_type,
      requires_gst,
    } = orderPaginationDto;

    let rawQuery =
      'SELECT `order`.`id` AS `order_id`, `order`.`order_no` AS `order_order_no`, `order`.`invoice_no` AS `order_invoice_no`, `order`.`order_date` AS `order_order_date`, `order`.`client_id` AS `order_client_id`, `order`.`country` AS `order_country`, `order`.`net_order_amount` AS `order_net_order_amount`, `order`.`due_amount` AS `order_due_amount`, `order`.`payment_method_id` AS `order_payment_method_id`, `order`.`payment_term_id` AS `order_payment_term_id`, `order`.`order_instruction` AS `order_order_instruction`,  `order`.`requires_gst` AS `order_requires_gst`, `order`.`sgst` AS `order_sgst`, `order`.`cgst` AS `order_cgst`, `order`.`igst` AS `order_igst`, `order`.`tds` AS `order_tds`, `order`.`sales_man_id` AS `order_sales_man_id`, `order`.`order_type` AS `order_order_type`, `order`.`is_paid` AS `order_is_paid`, `order`.`status` AS `order_status`, `orderLineItem`.`id` AS `orderLineItem_id`, `orderLineItem`.`order_id` AS `orderLineItem_order_id`, `orderLineItem`.`prod_id` AS `orderLineItem_prod_id`, `orderLineItem`.`line_item_sku` AS `orderLineItem_line_item_sku`, `orderLineItem`.`line_item_title` AS `orderLineItem_line_item_title`, `orderLineItem`.`line_item_description` AS `orderLineItem_line_item_description`, `orderLineItem`.`quantity` AS `orderLineItem_quantity`, `orderLineItem`.`cgst` AS `orderLineItem_cgst`, `orderLineItem`.`sgst` AS `orderLineItem_sgst`, `orderLineItem`.`igst` AS `orderLineItem_igst`, `orderLineItem`.`cgst_percentage` AS `orderLineItem_cgst_percentage`, `orderLineItem`.`sgst_percentage` AS `orderLineItem_sgst_percentage`, `orderLineItem`.`igst_percentage` AS `orderLineItem_igst_percentage`, `orderLineItem`.`line_item_unit_price` AS `orderLineItem_line_item_unit_price`, `orderLineItem`.`line_item_cost_price` AS `orderLineItem_line_item_cost_price`, `orderLineItem`.`gross_sale_price` AS `orderLineItem_gross_sale_price`, `orderLineItem`.`line_item_order_desc` AS `orderLineItem_line_item_order_desc`, `orderLineItem`.`shopify_order_id` AS `orderLineItem_shopify_order_id`, `orderLineItem`.`delivery_status` AS `orderLineItem_delivery_status`, `orderLineItem`.`status` AS `orderLineItem_status`, `orderLineItem`.`created_at` AS `orderLineItem_created_at`, `orderLineItem`.`updated_at` AS `orderLineItem_updated_at`, `product`.`id` AS `product_id`, `product`.`cat_id` AS `product_cat_id`, `product`.`gst_class_id` AS `product_gst_class_id`, `product`.`p_title` AS `product_p_title`, `product`.`p_desc` AS `product_p_desc`, `product`.`sku` AS `product_sku`, `product`.`price` AS `product_price`, `product`.`sale_price` AS `product_sale_price`, `product`.`cost_price` AS `product_cost_price`, `product`.`unit_inr_price` AS `product_unit_inr_price`, `product`.`unit_usd_price` AS `product_unit_usd_price`, `product`.`wholesale_price` AS `product_wholesale_price`, `product`.`brand` AS `product_brand`, `product`.`uom_weight` AS `product_uom_weight`, `product`.`weight` AS `product_weight`, `product`.`uom_length` AS `product_uom_length`, `product`.`height` AS `product_height`, `product`.`shopify_line_item_id` AS `product_shopify_line_item_id`, `product`.`shopify_sku` AS `product_shopify_sku`, `product`.`total_order` AS `product_total_order`, `product`.`last_order_date` AS `product_last_order_date`, `product`.`is_include_gst` AS `product_is_include_gst`, `product`.`status` AS `product_status`, `product`.`created_at` AS `product_created_at`, `product`.`updated_at` AS `product_updated_at`, `paymentDetails`.`id` AS `paymentDetails_id`, `paymentDetails`.`procurement_id` AS `paymentDetails_procurement_id`, `paymentDetails`.`deduction_reason_id` AS `paymentDetails_deduction_reason_id`, `paymentDetails`.`order_id` AS `paymentDetails_order_id`, `paymentDetails`.`payment_id` AS `paymentDetails_payment_id`, `paymentDetails`.`amount` AS `paymentDetails_amount`, `paymentDetails`.`absorb_charges` AS `paymentDetails_absorb_charges`, `paymentDetails`.`status` AS `paymentDetails_status`, `paymentDetails`.`created_at` AS `paymentDetails_created_at`, `paymentDetails`.`updated_at` AS `paymentDetails_updated_at`, `client`.`id` AS `client_id`, `client`.`ctype_id` AS `client_ctype_id`, `client`.`default_payment_terms_id` AS `client_default_payment_terms_id`, `client`.`client_name` AS `client_client_name`, `client`.`country` AS `client_country`, `client`.`state_id` AS `client_state_id`, `client`.`gst_no` AS `client_gst_no`, `client`.`pan_no` AS `client_pan_no`, `client`.`address` AS `client_address`, `client`.`reg_date` AS `client_reg_date`, `client`.`total_order` AS `client_total_order`, `client`.`last_order_date` AS `client_last_order_date`, `client`.`status` AS `client_status`, `client`.`created_at` AS `client_created_at`, `client`.`updated_at` AS `client_updated_at`, `user`.`id` AS `user_id`, `user`.`company_id` AS `user_company_id`, `user`.`first_name` AS `user_first_name`, `user`.`middle_name` AS `user_middle_name`, `user`.`last_name` AS `user_last_name`, `user`.`primary_ph_no` AS `user_primary_ph_no`, `whatsapp_no` AS `user_whatsapp_no`, `user`.`status` AS `user_status`, (COALESCE(`orderLineItem`.`quantity`, 0) * COALESCE(`orderLineItem`.`line_item_cost_price`, 0)) AS `total_cost_price`, (COALESCE(`orderLineItem`.`quantity`, 0) * COALESCE(`orderLineItem`.`line_item_unit_price`, 0)) AS `total_sale_price`, sum(COALESCE(`orderLineItem`.`cgst`, 0) + COALESCE(`orderLineItem`.`sgst`, 0) + COALESCE(`orderLineItem`.`igst`, 0)) AS `total_gst_collection`, GREATEST((COALESCE(`orderLineItem`.`quantity`, 0) * COALESCE(`orderLineItem`.`line_item_unit_price`, 0)) - (COALESCE(`orderLineItem`.`quantity`, 0) * COALESCE(`orderLineItem`.`line_item_cost_price`, 0)),0) AS `total_profit` FROM `orders` `order` LEFT JOIN `order_line_items` `orderLineItem` ON `orderLineItem`.`order_id`=`order`.`id`  LEFT JOIN `products` `product` ON `product`.`id`=`orderLineItem`.`prod_id`  LEFT JOIN `payment_details` `paymentDetails` ON `paymentDetails`.`order_id`=`order`.`id`  LEFT JOIN `clients` `client` ON `client`.`id`=`order`.`client_id`  LEFT JOIN `users` `user` ON `user`.`id`=`order`.`sales_man_id` WHERE `product`.`status` = 1  ';

    if (requires_gst) {
      rawQuery += ' AND `order`.`requires_gst` > 0 ';
    }

    if (is_paid) {
      rawQuery += ' AND `order`.`is_paid` = 1 ';
    }

    if (sales_man_id) {
      rawQuery += ' AND `order`.`sales_man_id` =' + sales_man_id;
    }

    if (invoice_no) {
      rawQuery += ' AND order.invoice_no = ' + `"${invoice_no}"`;
    }

    if (client_id != null) {
      rawQuery += ' AND client.id = ' + `${client_id}`;
    }

    if (order_no) {
      rawQuery += ' AND `order`.`order_no` =' + `"${order_no}"`;
    }

    if (order_type) {
      rawQuery += ' AND `order`.`order_type` =' + `"${order_type}"`;
    }

    if (order_start_date && order_end_date) {
      rawQuery +=
        ' AND `order`.`order_date` BETWEEN ' +
        `"${order_start_date}"` +
        ' AND ' +
        `"${order_end_date}"`;
    }

    // Group by product ID
    rawQuery += ' GROUP BY `client`.`id` ';

    if (sort) {
      const direction: any = sortDirection
        ? sortDirection.toUpperCase()
        : 'ASC';
      let mrg = '';
      if (sort == 'order_date') {
        mrg = 'order.';
      }
      rawQuery += ' ORDER BY ' + `${mrg}${sort}` + ` ${direction} `;
    } else {
      rawQuery += ' ORDER BY  total_profit DESC ';
    }

    const rawCount = rawQuery;
    // Pagination
    rawQuery += ` LIMIT ${limit} OFFSET ${(page - 1) * limit}`;

    const data = await this.entityManager.query(rawQuery);
    const totalCount = await this.entityManager.query(rawCount);

    return new PaginatedDto(data, page, limit, totalCount.length);
  }

  async salesmanReport_bkp_27_12_2024(
    orderPaginationDto: OrderPaginationDto,
  ): Promise<any> {
    const {
      page,
      limit,
      sort,
      sortDirection,
      search,
      status,
      order_no,
      client_id,
      sales_man_id,
      order_start_date,
      order_end_date,
      ordered_delivery_start_date,
      ordered_delivery_end_date,
      shipping_start_date,
      shipping_end_date,
      is_paid,
      invoice_no,
      order_type,
    } = orderPaginationDto;

    const queryBuilder = this.orderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.orderLineItem', 'orderLineItem')
      .leftJoinAndSelect('orderLineItem.product', 'product')
      .leftJoinAndSelect('order.paymentDetails', 'paymentDetails')
      .leftJoinAndSelect('order.client', 'client')
      .leftJoinAndSelect('order.user', 'user');

    // Select aggregations for cost price, sale price and profit
    queryBuilder.select([
      'order.sales_man_id',
      'count(order.id) as order_count',
      'concat(user.first_name, " ", user.last_name) AS salesman_name',
      'SUM(COALESCE(order.net_order_amount, 0)) AS total_net_amount_sum',
      'SUM(COALESCE(orderLineItem.cgst, 0) + COALESCE(orderLineItem.sgst, 0) + COALESCE(orderLineItem.igst, 0)) AS total_gst_collection',
      'SUM(COALESCE(order.net_order_amount, 0)) + SUM(COALESCE(order.cgst, 0) + COALESCE(order.sgst, 0) + COALESCE(order.igst, 0)) AS total_sales',
    ]);

    // Add subquery to count clients who have exactly one order
    queryBuilder.addSelect(`
      COALESCE((
        SELECT COUNT(DISTINCT o.client_id)
        FROM \`orders\` o
        WHERE o.sales_man_id = order.sales_man_id
        GROUP BY o.sales_man_id
        HAVING COUNT(o.client_id) = 1
      ), 0) AS clients_with_one_order`);

    queryBuilder.addGroupBy('order.sales_man_id');

    queryBuilder.andWhere('order.sales_man_id IS NOT NULL');

    if (status) {
      queryBuilder.andWhere('order.status = :status', { status });
    }

    if (is_paid) {
      if (is_paid === 5) {
        queryBuilder.andWhere('order.is_paid != 1');
      } else {
        queryBuilder.andWhere('order.is_paid = :is_paid', { is_paid });
      }
    }

    if (order_type) {
      queryBuilder.andWhere('order.order_type = :order_type', { order_type });
    }

    if (sales_man_id) {
      queryBuilder.andWhere('order.sales_man_id = :sales_man_id', {
        sales_man_id,
      });
    }

    if (order_start_date && order_end_date) {
      queryBuilder.andWhere(
        'order.order_date BETWEEN :order_start_date AND :order_end_date',
        { order_start_date, order_end_date },
      );
    }

    // Sorting logic
    if (sort) {
      const direction: any = sortDirection
        ? sortDirection.toUpperCase()
        : 'ASC';

      console.log('sort', sort);

      if (
        sort == 'total_sales' ||
        sort == 'order_count' ||
        sort == 'clients_with_one_order'
      ) {
        queryBuilder.orderBy(`${sort}`, direction);
      } else {
        queryBuilder.orderBy(`order.${sort}`, direction);
      }
    } else {
      queryBuilder.orderBy('total_sales', 'DESC'); // Default sorting by total sales
    }

    // Handle pagination and returning data
    const totalCount = await queryBuilder.getCount();

    // Pagination logic
    queryBuilder.skip((page - 1) * limit).take(limit);

    // const sql = await queryBuilder.getQuery();
    // console.log('dddd', sql);

    // Execute the query and get raw results
    const data = await queryBuilder.getRawMany();

    console.log('totalCount', totalCount);

    return new PaginatedDto(data, page, limit, totalCount); // Return paginated data
  }

  async salesmanReport(orderPaginationDto: OrderPaginationDto): Promise<any> {
    const {
      page,
      limit,
      sort,
      sortDirection,
      search,
      status,
      order_no,
      client_id,
      sales_man_id,
      order_start_date,
      order_end_date,
      ordered_delivery_start_date,
      ordered_delivery_end_date,
      shipping_start_date,
      shipping_end_date,
      is_paid,
      invoice_no,
      order_type,
      requires_gst,
    } = orderPaginationDto;

    let rawQuery =
      "SELECT `order`.`sales_man_id` AS `order_sales_man_id`, count(`order`.`id`) as order_count, concat(`user`.`first_name`, ' ', `user`.`last_name`) AS salesman_name, SUM(COALESCE(`order`.`net_order_amount`, 0)) AS total_net_amount_sum, SUM(COALESCE(`orderLineItem`.`cgst`, 0) + COALESCE(`orderLineItem`.`sgst`, 0) + COALESCE(`orderLineItem`.`igst`, 0)) AS total_gst_collection, SUM(COALESCE(`order`.`net_order_amount`, 0)) + SUM(COALESCE(`order`.`cgst`, 0) + COALESCE(`order`.`sgst`, 0) + COALESCE(`order`.`igst`, 0)) AS total_sales, COALESCE(( SELECT COUNT(DISTINCT o.client_id) FROM `orders` o WHERE o.sales_man_id = order.sales_man_id GROUP BY o.sales_man_id HAVING COUNT(o.client_id) = 1), 0) AS clients_with_one_order FROM `orders` `order` LEFT JOIN `order_line_items` `orderLineItem` ON `orderLineItem`.`order_id`=`order`.`id`  LEFT JOIN `products` `product` ON `product`.`id`=`orderLineItem`.`prod_id`  LEFT JOIN `payment_details` `paymentDetails` ON `paymentDetails`.`order_id`=`order`.`id`  LEFT JOIN `clients` `client` ON `client`.`id`=`order`.`client_id`  LEFT JOIN `users` `user` ON `user`.`id`=`order`.`sales_man_id` WHERE `order`.`sales_man_id` IS NOT NULL  and `order`.`status` = 1 ";

    if (requires_gst) {
      rawQuery += ' AND `order`.`requires_gst` > 0 ';
    }

    if (sales_man_id) {
      rawQuery += ' AND `order`.`sales_man_id` =' + `"${sales_man_id}"`;
    }

    if (order_type) {
      rawQuery += ' AND `order`.`order_type` =' + `"${order_type}"`;
    }

    if (order_start_date && order_end_date) {
      rawQuery +=
        ' AND `order`.`order_date` BETWEEN ' +
        `"${order_start_date}"` +
        ' AND ' +
        `"${order_end_date}"`;
    }

    // Group by salesman ID
    rawQuery += ' GROUP BY `order`.`sales_man_id` ';

    // Sorting logic
    if (sort) {
      const direction = sortDirection ? sortDirection.toUpperCase() : 'ASC';
      if (
        ['total_sales', 'order_count', 'clients_with_one_order'].includes(sort)
      ) {
        rawQuery += ` ORDER BY ${sort} ${direction}`;
      } else {
        rawQuery += ` ORDER BY order.${sort} ${direction}`;
      }
    } else {
      rawQuery += ' ORDER BY total_sales DESC'; // Default sorting by total sales
    }
    const rawCount = rawQuery;
    // Pagination
    rawQuery += ` LIMIT ${limit} OFFSET ${(page - 1) * limit}`;

    const data = await this.entityManager.query(rawQuery);
    const totalCount = await this.entityManager.query(rawCount);

    return new PaginatedDto(data, page, limit, totalCount.length); // Return paginated data
  }

  async productReport_bkp_27_12_2024(
    orderPaginationDto: OrderPaginationDto,
  ): Promise<any> {
    const {
      page,
      limit,
      sort,
      sortDirection,
      search,
      status,
      order_no,
      client_id,
      sales_man_id,
      order_start_date,
      order_end_date,
      ordered_delivery_start_date,
      ordered_delivery_end_date,
      shipping_start_date,
      shipping_end_date,
      is_paid,
      invoice_no,
      order_type,
    } = orderPaginationDto;

    // Ensure that the values are valid and not NaN or undefined

    const queryBuilder = this.orderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.orderLineItem', 'orderLineItem')
      .leftJoinAndSelect('orderLineItem.productMedias', 'productMedias')
      .leftJoinAndSelect('orderLineItem.product', 'product')
      .leftJoinAndSelect('order.paymentDetails', 'paymentDetails')
      .leftJoinAndSelect('order.client', 'client')
      .leftJoinAndSelect('order.user', 'user')
      .leftJoinAndSelect('order.cancellations', 'cancellations')
      .leftJoinAndSelect(
        'cancellations.cancellationDetails',
        'cancellationDetails',
      );

    // Select aggregations for product sales count, profit, and refund count
    queryBuilder.select([
      'product.id AS product_id',
      'product.p_title AS product_name',
      'product.sku AS product_sku',
      'product.total_order AS product_total_order',
      'SUM(COALESCE(orderLineItem.quantity, 0)) AS total_sales_count',
      'SUM(COALESCE(orderLineItem.quantity, 0) * COALESCE(product.sale_price, 0)) AS total_sales_value',
      'SUM(COALESCE(orderLineItem.quantity, 0) * COALESCE(product.sale_price, 0) - COALESCE(orderLineItem.quantity, 0) * COALESCE(product.cost_price, 0)) AS total_profit',
      'SUM(COALESCE(cancellationDetails.returned_qty, 0)) AS total_refund_count', // Total refunded quantity
      'SUM(COALESCE(cancellationDetails.refund_amount, 0)) AS total_refund_amount', // Total refund amount

      'MAX(CASE WHEN productMedias.is_primary = 1 AND productMedias.status = 1 THEN productMedias.file_name ELSE NULL END) AS product_default_image',
    ]);
    // Exclude products with NULL IDs
    queryBuilder.andWhere('orderLineItem.prod_id IS NOT NULL');
    queryBuilder.andWhere('product.status =1');
    // Apply filters based on orderPaginationDto
    if (order_no) {
      queryBuilder.andWhere('order.order_no LIKE :order_no', {
        order_no: `%${order_no}%`,
      });
    }

    if (invoice_no) {
      queryBuilder.andWhere('order.invoice_no = :invoice_no', { invoice_no });
    }

    if (client_id != null) {
      queryBuilder.andWhere('order.client_id = :client_id', { client_id });
    }

    if (status) {
      queryBuilder.andWhere('order.status = :status', { status });
    }

    if (is_paid) {
      if (is_paid === 5) {
        queryBuilder.andWhere('order.is_paid != 1');
      } else {
        queryBuilder.andWhere('order.is_paid = :is_paid', { is_paid });
      }
    }

    if (order_type) {
      queryBuilder.andWhere('order.order_type = :order_type', { order_type });
    }

    if (sales_man_id) {
      queryBuilder.andWhere('order.sales_man_id = :sales_man_id', {
        sales_man_id,
      });
    }

    // Filter by date range if provided
    if (order_start_date && order_end_date) {
      queryBuilder.andWhere(
        'order.order_date BETWEEN :order_start_date AND :order_end_date',
        {
          order_start_date,
          order_end_date,
        },
      );
    }

    if (ordered_delivery_start_date && ordered_delivery_end_date) {
      queryBuilder.andWhere(
        'order.ordered_delivery_date BETWEEN :ordered_delivery_start_date AND :ordered_delivery_end_date',
        {
          ordered_delivery_start_date,
          ordered_delivery_end_date,
        },
      );
    }

    if (shipping_start_date && shipping_end_date) {
      queryBuilder.andWhere(
        'order.shipping_date BETWEEN :shipping_start_date AND :shipping_end_date',
        {
          shipping_start_date,
          shipping_end_date,
        },
      );
    }

    // Sorting logic
    if (sort) {
      const direction: any = sortDirection
        ? sortDirection.toUpperCase()
        : 'ASC';
      queryBuilder.orderBy(`order.${sort}`, direction);
    } else {
      queryBuilder.orderBy('total_sales_value', 'DESC'); // Default sorting by sales count
    }

    // Grouping by product to get the aggregation per product
    queryBuilder.addGroupBy('product.id');

    // Pagination logic
    queryBuilder.skip((page - 1) * limit).take(limit);

    // const sql = await queryBuilder.getQuery();
    // console.log('dddd', sql);

    // Execute the query and get raw results
    const data = await queryBuilder.getRawMany();

    // Handle pagination and returning data
    const totalCount = await queryBuilder.getCount();
    return new PaginatedDto(data, page, limit, totalCount);
  }

  async productReport(orderPaginationDto: OrderPaginationDto): Promise<any> {
    const {
      page,
      limit,
      sort,
      sortDirection,
      search,
      status,
      order_no,
      client_id,
      sales_man_id,
      order_start_date,
      order_end_date,
      ordered_delivery_start_date,
      ordered_delivery_end_date,
      shipping_start_date,
      shipping_end_date,
      is_paid,
      invoice_no,
      order_type,
      requires_gst,
    } = orderPaginationDto;

    // Ensure that the values are valid and not NaN or undefined

    let rawQuery =
      ' SELECT `product`.`id` AS product_id, `product`.`p_title` AS product_name, `product`.`sku` AS product_sku, `product`.`total_order` AS product_total_order, SUM(COALESCE(`orderLineItem`.`quantity`, 0)) AS total_sales_count, SUM(COALESCE(`orderLineItem`.`quantity`, 0) * COALESCE(`product`.`sale_price`, 0)) AS total_sales_value, SUM(COALESCE(`orderLineItem`.`quantity`, 0) * COALESCE(`product`.`sale_price`, 0) - COALESCE(`orderLineItem`.`quantity`, 0) * COALESCE(`product`.`cost_price`, 0)) AS total_profit, SUM(COALESCE(`cancellationDetails`.`returned_qty`, 0)) AS total_refund_count, SUM(COALESCE(`cancellationDetails`.`refund_amount`, 0)) AS total_refund_amount, MAX(CASE WHEN `productMedias`.`is_primary` = 1 AND `productMedias`.`status` = 1 THEN `productMedias`.`file_name` ELSE NULL END) AS product_default_image FROM `orders` `order` LEFT JOIN `order_line_items` `orderLineItem` ON `orderLineItem`.`order_id`=`order`.`id`  LEFT JOIN `product_medias` `productMedias` ON `productMedias`.`order_line_item_id`=`orderLineItem`.`id`  LEFT JOIN `products` `product` ON `product`.`id`=`orderLineItem`.`prod_id`  LEFT JOIN `payment_details` `paymentDetails` ON `paymentDetails`.`order_id`=`order`.`id`  LEFT JOIN `clients` `client` ON `client`.`id`=`order`.`client_id`  LEFT JOIN `users` `user` ON `user`.`id`=`order`.`sales_man_id`  LEFT JOIN `cancellation_slot` `cancellations` ON `cancellations`.`order_id`=`order`.`id`  LEFT JOIN `cancellation_slot_details` `cancellationDetails` ON `cancellationDetails`.`slot_id`=`cancellations`.`id` WHERE `orderLineItem`.`prod_id` IS NOT NULL AND `product`.`status` =1 ';

    if (requires_gst) {
      rawQuery += ' AND `order`.`requires_gst` > 0 ';
    }

    if (is_paid) {
      rawQuery += ' AND `order`.`is_paid` = 1';
    }

    if (sales_man_id) {
      rawQuery += ' AND `order`.`sales_man_id` =' + sales_man_id;
    }

    if (order_no) {
      rawQuery += ' AND `order`.`order_no` =' + `"${order_no}"`;
    }

    if (order_type) {
      rawQuery += ' AND `order`.`order_type` =' + `"${order_type}"`;
    }

    if (order_start_date && order_end_date) {
      rawQuery +=
        ' AND `order`.`order_date` BETWEEN ' +
        `"${order_start_date}"` +
        ' AND ' +
        `"${order_end_date}"`;
    }

    // Group by product ID
    rawQuery += ' GROUP BY `product`.`id` ';

    // Sorting logic
    if (sort) {
      const direction = sortDirection ? sortDirection.toUpperCase() : 'ASC';
      if (
        ['total_sales_value', 'total_profit', 'total_refund_count'].includes(
          sort,
        )
      ) {
        rawQuery += ` ORDER BY ${sort} ${direction}`;
      } else {
        rawQuery += ` ORDER BY order.${sort} ${direction}`;
      }
    } else {
      rawQuery += ' ORDER BY total_sales_value DESC'; // Default sorting by total sales
    }
    const rawCount = rawQuery;
    // Pagination
    rawQuery += ` LIMIT ${limit} OFFSET ${(page - 1) * limit}`;

    const data = await this.entityManager.query(rawQuery);
    const totalCount = await this.entityManager.query(rawCount);

    return new PaginatedDto(data, page, limit, totalCount.length); // Return paginated data
  }

  async customerReport_bkp_27_12_2024(
    orderPaginationDto: OrderPaginationDto,
  ): Promise<any> {
    const {
      page,
      limit,
      sort,
      sortDirection,
      search,
      status,
      order_no,
      client_id,
      sales_man_id,
      order_start_date,
      order_end_date,
      ordered_delivery_start_date,
      ordered_delivery_end_date,
      shipping_start_date,
      shipping_end_date,
      is_paid,
      invoice_no,
      order_type,
    } = orderPaginationDto;

    // Ensure that the values are valid and not NaN or undefined

    const queryBuilder = this.clientRepo
      .createQueryBuilder('client')
      .leftJoin('client.order', 'order')
      .leftJoin('client.clientContact', 'clientContact');

    queryBuilder.select([
      'client.id AS client_id',
      'client.client_name AS client_name',
      '(CASE WHEN order.id is not  null  THEN COALESCE(COUNT(order.id),0) ELSE 0 END ) AS total_order_count',
      'MAX(CASE WHEN clientContact.is_primary = 1 AND clientContact.status = 1 THEN clientContact.email ELSE NULL END) AS contact_email',
      'MAX(CASE WHEN clientContact.is_primary = 1 AND clientContact.status = 1 THEN clientContact.ph_no1 ELSE NULL END) AS contact_ph_no1',
      'MAX(CASE WHEN clientContact.is_primary = 1 AND clientContact.status = 1 THEN clientContact.whatsapp_number ELSE NULL END) AS contact_whatsapp_number',
      'MAX(CASE WHEN order.status = 1 THEN TO_CHAR(order.order_date, "DD-MM-YYYY") ELSE NULL END) AS last_order_date',
    ]);

    // Grouping by product to get the aggregation per product
    queryBuilder.addGroupBy('client.id');

    queryBuilder.andWhere('client.status =1');
    // queryBuilder.orWhere('order.id is null');
    // Apply filters based on orderPaginationDto
    if (order_no) {
      queryBuilder.andWhere('order.order_no LIKE :order_no', {
        order_no: `%${order_no}%`,
      });
    }

    if (invoice_no) {
      queryBuilder.andWhere('order.invoice_no = :invoice_no', { invoice_no });
    }

    if (client_id != null) {
      queryBuilder.andWhere('client.id = :client_id', { client_id });
    }

    if (status) {
      queryBuilder.andWhere('order.status = :status', { status });
    }

    if (is_paid) {
      if (is_paid === 5) {
        queryBuilder.andWhere('order.is_paid != 1');
      } else {
        queryBuilder.andWhere('order.is_paid = :is_paid', { is_paid });
      }
    }

    if (order_type) {
      queryBuilder.andWhere('order.order_type = :order_type', { order_type });
    }

    if (sales_man_id) {
      queryBuilder.andWhere('order.sales_man_id = :sales_man_id', {
        sales_man_id,
      });
    }

    // Filter by date range if provided
    if (order_start_date && order_end_date) {
      queryBuilder.andWhere(
        'order.order_date BETWEEN :order_start_date AND :order_end_date',
        {
          order_start_date,
          order_end_date,
        },
      );
    }

    if (ordered_delivery_start_date && ordered_delivery_end_date) {
      queryBuilder.andWhere(
        'order.ordered_delivery_date BETWEEN :ordered_delivery_start_date AND :ordered_delivery_end_date',
        {
          ordered_delivery_start_date,
          ordered_delivery_end_date,
        },
      );
    }

    if (shipping_start_date && shipping_end_date) {
      queryBuilder.andWhere(
        'order.shipping_date BETWEEN :shipping_start_date AND :shipping_end_date',
        {
          shipping_start_date,
          shipping_end_date,
        },
      );
    }

    // Sorting logic
    if (sort) {
      const direction: any = sortDirection
        ? sortDirection.toUpperCase()
        : 'ASC';
      let mrg = '';
      if (sort == 'order_date') {
        mrg = 'order.';
      }
      queryBuilder.orderBy(`${mrg}${sort}`, direction);
    } else {
      queryBuilder.orderBy('total_order_count', 'DESC');
    }

    //queryBuilder.addOrderBy('order.order_date', 'DESC');
    // Pagination logic
    queryBuilder.skip((page - 1) * limit).take(limit);

    // Execute the query and get raw results
    const data = await queryBuilder.getRawMany();

    // Handle pagination and returning data
    const totalCount = await queryBuilder.getCount();
    return new PaginatedDto(data, page, limit, totalCount);
  }

  async customerReport(orderPaginationDto: OrderPaginationDto): Promise<any> {
    const {
      page,
      limit,
      sort,
      sortDirection,
      search,
      status,
      order_no,
      client_id,
      sales_man_id,
      order_start_date,
      order_end_date,
      ordered_delivery_start_date,
      ordered_delivery_end_date,
      shipping_start_date,
      shipping_end_date,
      is_paid,
      invoice_no,
      order_type,
      requires_gst,
    } = orderPaginationDto;

    // Ensure that the values are valid and not NaN or undefined

    let rawQuery =
      'SELECT `client`.`id` AS client_id, `client`.`client_name` AS client_name, (CASE WHEN `order`.`id` is not  null  THEN COALESCE(COUNT(`order`.`id`),0) ELSE 0 END ) AS total_order_count, MAX(CASE WHEN `clientContact`.`is_primary` = 1 AND `clientContact`.`status` = 1 THEN `clientContact`.`email` ELSE NULL END) AS contact_email, MAX(CASE WHEN `clientContact`.`is_primary` = 1 AND `clientContact`.`status` = 1 THEN `clientContact`.`ph_no1` ELSE NULL END) AS contact_ph_no1, MAX(CASE WHEN `clientContact`.`is_primary` = 1 AND `clientContact`.`status` = 1 THEN `clientContact`.`whatsapp_number` ELSE NULL END) AS contact_whatsapp_number, MAX(CASE WHEN `order`.`status` = 1 THEN TO_CHAR(`order`.`order_date`, "DD-MM-YYYY") ELSE NULL END) AS last_order_date FROM `clients` `client` LEFT JOIN `orders` `order` ON `order`.`client_id`=`client`.`id`  LEFT JOIN `client_contacts` `clientContact` ON `clientContact`.`client_id`=`client`.`id` WHERE `client`.`status` =1  and `order`.`status`=1 ';

    if (requires_gst) {
      rawQuery += ' AND `order`.`requires_gst` > 0 ';
    }

    if (is_paid) {
      rawQuery += ' AND `order`.`is_paid` = 1 ';
    }

    if (sales_man_id) {
      rawQuery += ' AND `order`.`sales_man_id` =' + sales_man_id;
    }

    if (invoice_no) {
      rawQuery += ' AND order.invoice_no = ' + `"${invoice_no}"`;
    }

    if (client_id != null) {
      rawQuery += ' AND client.id = ' + `${client_id}`;
    }

    if (order_no) {
      rawQuery += ' AND `order`.`order_no` =' + `"${order_no}"`;
    }

    if (order_type) {
      rawQuery += ' AND `order`.`order_type` =' + `"${order_type}"`;
    }

    if (order_start_date && order_end_date) {
      rawQuery +=
        ' AND `order`.`order_date` BETWEEN ' +
        `"${order_start_date}"` +
        ' AND ' +
        `"${order_end_date}"`;
    }

    // Group by product ID
    rawQuery += ' GROUP BY `client`.`id` ';

    if (sort) {
      const direction: any = sortDirection
        ? sortDirection.toUpperCase()
        : 'ASC';
      let mrg = '';
      if (sort == 'order_date') {
        mrg = 'order.';
      }
      rawQuery += ' ORDER BY ' + `${mrg}${sort}` + ` ${direction} `;
    } else {
      rawQuery += ' ORDER BY  total_order_count DESC ';
    }

    const rawCount = rawQuery;
    // Pagination
    rawQuery += ` LIMIT ${limit} OFFSET ${(page - 1) * limit}`;

    const data = await this.entityManager.query(rawQuery);
    const totalCount = await this.entityManager.query(rawCount);

    return new PaginatedDto(data, page, limit, totalCount.length);
  }

  async customerPaymentReport_bkp_27_12_2024(
    orderPaginationDto: OrderPaginationDto,
  ): Promise<any> {
    const {
      page,
      limit,
      sort,
      sortDirection,
      order_no,
      client_id,
      status,
      sales_man_id,
      order_start_date,
      order_end_date,
      ordered_delivery_start_date,
      ordered_delivery_end_date,
      shipping_start_date,
      shipping_end_date,
      is_paid,
      invoice_no,
      order_type,
    } = orderPaginationDto;

    const queryBuilder = this.orderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.orderLineItem', 'orderLineItem')
      .leftJoinAndSelect('orderLineItem.product', 'product')
      .leftJoinAndSelect('order.paymentDetails', 'paymentDetails')
      .leftJoinAndSelect('paymentDetails.payments', 'payments')
      .leftJoinAndSelect('order.client', 'client')
      // .leftJoinAndSelect('order.user', 'user')
      .leftJoinAndSelect('order.paymentTerm', 'paymentTerm');

    queryBuilder.select([
      'order.id AS order_id',
      'order.order_no AS order_no',
      'order.invoice_no AS invoice_no',
      'order.order_date AS order_date',
      'order.due_amount AS due_amount',
      'order.net_order_amount AS net_order_amount',
      'paymentTerm.term_name AS payment_term_name',
      'paymentTerm.term_for AS payment_term_for',
      'paymentTerm.days AS payment_term_days',
      'client.id AS client_id',
      'client.client_name AS client_name',
    ]);
    queryBuilder
      // Total cost price: quantity * cost price
      .addSelect(
        'SUM(COALESCE(orderLineItem.quantity, 0) * COALESCE(product.cost_price, 0))',
        'total_cost_price',
      )
      // Total sale price: quantity * sale price
      .addSelect(
        'order.net_order_amount', // Directly using the net_order_amount
        'total_sale_price',
      )
      // Profit: Sale Price - Cost Price
      .addSelect(
        'order.net_order_amount - SUM(COALESCE(orderLineItem.quantity, 0) * COALESCE(product.cost_price, 0))',
        'total_profit',
      )
      // Total paid amount
      .addSelect('SUM(COALESCE(paymentDetails.amount, 0))', 'total_amount_paid')
      // Due amount
      .addSelect(
        'order.net_order_amount - SUM(COALESCE(paymentDetails.amount, 0))',
        'due_amount',
      )

      .addSelect(
        "DATE_FORMAT(DATE_ADD(order.order_date, INTERVAL COALESCE(paymentTerm.days, 0) DAY), '%d-%m-%Y')",
        'expiry_date',
      )
      // Last payment date formatted to DD-MM-YYYY
      .addSelect(
        "DATE_FORMAT(MAX(payments.payment_date), '%d-%m-%Y')",
        'last_payment_date',
      )

      .addGroupBy('order.id');

    // Apply filters
    if (order_no) {
      queryBuilder.andWhere('order.order_no LIKE :order_no', {
        order_no: `%${order_no}%`,
      });
    }

    if (invoice_no) {
      queryBuilder.andWhere('order.invoice_no = :invoice_no', { invoice_no });
    }

    if (client_id) {
      queryBuilder.andWhere('order.client_id = :client_id', { client_id });
    }

    if (status) {
      queryBuilder.andWhere('order.status = :status', { status });
    }

    if (is_paid) {
      if (is_paid === 5) {
        queryBuilder.andWhere('order.is_paid != 1');
      } else {
        queryBuilder.andWhere('order.is_paid = :is_paid', { is_paid });
      }
    }

    if (order_type) {
      queryBuilder.andWhere('order.order_type = :order_type', { order_type });
    }

    if (sales_man_id) {
      queryBuilder.andWhere('order.sales_man_id = :sales_man_id', {
        sales_man_id,
      });
    }

    if (order_start_date && order_end_date) {
      queryBuilder.andWhere(
        'order.order_date BETWEEN :order_start_date AND :order_end_date',
        {
          order_start_date,
          order_end_date,
        },
      );
    }

    if (ordered_delivery_start_date && ordered_delivery_end_date) {
      queryBuilder.andWhere(
        'order.ordered_delivery_date BETWEEN :ordered_delivery_start_date AND :ordered_delivery_end_date',
        {
          ordered_delivery_start_date,
          ordered_delivery_end_date,
        },
      );
    }

    if (shipping_start_date && shipping_end_date) {
      queryBuilder.andWhere(
        'order.shipping_date BETWEEN :shipping_start_date AND :shipping_end_date',
        {
          shipping_start_date,
          shipping_end_date,
        },
      );
    }

    // Sorting logic
    if (sort) {
      const direction: any = sortDirection
        ? sortDirection.toUpperCase()
        : 'ASC';
      queryBuilder.orderBy(`order.${sort}`, direction);
    } else {
      queryBuilder.orderBy('order.order_date', 'ASC'); // Default sorting
    }

    // Pagination
    queryBuilder.skip((page - 1) * limit).take(limit);

    // Execute query and return results
    const data = await queryBuilder.getRawMany();

    // Total count for pagination
    const totalCount = await queryBuilder.getCount();

    return new PaginatedDto(data, page, limit, totalCount);
  }

  async customerPaymentReport(
    orderPaginationDto: OrderPaginationDto,
  ): Promise<any> {
    const {
      page,
      limit,
      sort,
      sortDirection,
      order_no,
      client_id,
      status,
      sales_man_id,
      order_start_date,
      order_end_date,
      ordered_delivery_start_date,
      ordered_delivery_end_date,
      shipping_start_date,
      shipping_end_date,
      is_paid,
      invoice_no,
      order_type,
      requires_gst,
      payment_expired,
    } = orderPaginationDto;

    let rawQuery =
      'SELECT `order`.`net_order_amount` AS `total_sale_price`, `order`.`id` AS order_id, `order`.`order_no` AS order_no, `order`.`invoice_no` AS invoice_no, `order`.`order_date` AS order_date, `order`.`due_amount` AS due_amount, `order`.`net_order_amount` AS net_order_amount, `paymentTerm`.`term_name` AS payment_term_name, `paymentTerm`.`term_for` AS payment_term_for, `paymentTerm`.`days` AS payment_term_days, `client`.`id` AS client_id, `client`.`client_name` AS client_name, SUM(COALESCE(`orderLineItem`.`quantity`, 0) * COALESCE(`product`.`cost_price`, 0)) AS `total_cost_price`, GREATEST(`order`.`net_order_amount` - SUM(COALESCE(`orderLineItem`.`quantity`, 0) * COALESCE(`product`.`cost_price`, 0)),0) AS `total_profit`, SUM(COALESCE(`paymentDetails`.`amount`, 0)) AS `total_amount_paid`, `order`.`net_order_amount` - SUM(COALESCE(`paymentDetails`.`amount`, 0)) AS `due_amount`, DATE_FORMAT(DATE_ADD(`order`.`order_date`, INTERVAL COALESCE(`paymentTerm`.`days`, 0) DAY), "%d-%m-%Y") AS `expiry_date`, DATE_FORMAT(MAX(`payments`.`payment_date`), "%d-%m-%Y") AS `last_payment_date`, CASE WHEN DATE_ADD(`order`.`order_date`, INTERVAL COALESCE(`paymentTerm`.`days`, 0) DAY) < CURDATE() THEN "Expired" ELSE "Not Expired" END AS `product_status` FROM `orders` `order` LEFT JOIN `order_line_items` `orderLineItem` ON `orderLineItem`.`order_id`=`order`.`id`  LEFT JOIN `products` `product` ON `product`.`id`=`orderLineItem`.`prod_id`  LEFT JOIN `payment_details` `paymentDetails` ON `paymentDetails`.`order_id`=`order`.`id`  LEFT JOIN `payments` `payments` ON `payments`.`id`=`paymentDetails`.`payment_id`  LEFT JOIN `clients` `client` ON `client`.`id`=`order`.`client_id`  LEFT JOIN `payment_terms` `paymentTerm` ON `paymentTerm`.`id`=`order`.`payment_term_id` WHERE `order`.`status`=1 ';

    if (requires_gst) {
      rawQuery += ' AND `order`.`requires_gst` > 0 ';
    }

    if (is_paid) {
      rawQuery += ' AND `order`.`is_paid` = 1 ';
    }

    if (sales_man_id) {
      rawQuery += ' AND `order`.`sales_man_id` =' + sales_man_id;
    }

    if (invoice_no) {
      rawQuery += ' AND order.invoice_no = ' + `"${invoice_no}"`;
    }

    if (client_id != null) {
      rawQuery += ' AND client.id = ' + `${client_id}`;
    }

    if (order_no) {
      rawQuery += ' AND `order`.`order_no` =' + `"${order_no}"`;
    }

    if (order_type) {
      rawQuery += ' AND `order`.`order_type` =' + `"${order_type}"`;
    }

    if (order_start_date && order_end_date) {
      rawQuery +=
        ' AND `order`.`order_date` BETWEEN ' +
        `"${order_start_date}"` +
        ' AND ' +
        `"${order_end_date}"`;
    }

    // Group by order ID
    rawQuery += ' GROUP BY `order`.`id` ';
    if (payment_expired) {
      if (payment_expired == 'Expired') {
        rawQuery += ' HAVING product_status = "Expired" ';
      } else if (payment_expired == 'Not Expired') {
        rawQuery += ' HAVING product_status = "Not Expired" ';
      }
    }

    if (sort) {
      const direction: any = sortDirection
        ? sortDirection.toUpperCase()
        : 'ASC';
      let mrg = '';
      if (sort == 'order_date') {
        mrg = 'order.';
      }
      rawQuery += ' ORDER BY ' + `${mrg}${sort}` + ` ${direction} `;
    } else {
      rawQuery += ' ORDER BY `order`.`order_date` ASC ';
    }

    const rawCount = rawQuery;
    // Pagination
    rawQuery += ` LIMIT ${limit} OFFSET ${(page - 1) * limit}`;

    const data = await this.entityManager.query(rawQuery);
    const totalCount = await this.entityManager.query(rawCount);

    return new PaginatedDto(data, page, limit, totalCount.length);
  }
}
