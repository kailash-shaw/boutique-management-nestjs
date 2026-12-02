import { BadRequestException, Injectable } from '@nestjs/common';
import {
  CreateOrderDeliveryDto,
  UpdateOrderDeliveryDto,
  OrderDeliveryPaginationDto,
} from './dto';
import { PaginatedDto } from '../common/dto';
import { OrderDeliveryEntity } from './entities/order-delivery.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Like, Repository } from 'typeorm';
import { OrderService } from '../order/order.service';
@Injectable()
export class OrderDeliveryService {
  constructor(
    @InjectRepository(OrderDeliveryEntity)
    private repository: Repository<OrderDeliveryEntity>,
    private orderService: OrderService,
  ) {}

  async create(dto: CreateOrderDeliveryDto): Promise<any> {
    try {
      /***:- total line item count  -:***/
      const countLineItems = await this.orderService.orderLineItemByID(
        dto.line_item_id,
      );

      /***:- total delivered count  -:***/
      const sumQuantity: number = await this.quantitySum(
        dto.line_item_id,
        dto.shipping_provider_id,
      );

      const totalCount = sumQuantity + dto.quantity;
      if (totalCount <= countLineItems.quantity) {
        /***:- insert new entry  -:***/
        const client = this.repository.create(dto);
        return this.repository.save(client);
      } else {
        /***:- full fill the order  -:***/
        throw new BadRequestException(
          `Its looks like you already full fill the delivery or check the quantity sums. Total Line Item count=${countLineItems.quantity}, Already delivered count =${sumQuantity}, Input quantity count=${dto.quantity}.`,
        );
      }
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async quantitySum(
    line_item_id: number,
    shipping_provider_id: number = 1,
    id?: number,
  ): Promise<number> {
    try {
      const params: any = {
        line_item_id,
        shipping_provider_id,
      };
      let query =
        'orderDelivery.line_item_id = :line_item_id AND orderDelivery.shipping_provider_id = :shipping_provider_id';

      if (id) {
        params.id = id;
        query += ' AND id !=:id';
      }
      const result = await this.repository
        .createQueryBuilder('orderDelivery')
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

  async lineItemDeliverySum(line_item_id: number): Promise<number> {
    try {
      const params: any = {
        line_item_id,
      };
      const query = 'orderDelivery.line_item_id = :line_item_id and status=1';

      const result = await this.repository
        .createQueryBuilder('orderDelivery')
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

  async findAll(
    productPagination: OrderDeliveryPaginationDto,
  ): Promise<PaginatedDto<OrderDeliveryEntity>> {
    const {
      page,
      limit,
      sort,
      sortDirection,
      search,
      line_item_id,
      shipping_provider_id,
    } = productPagination;

    /***:- Construct query options  -:***/
    const options: any = {
      relations: ['orderDelivery', 'shippingProvider'], // Load the ClientType relation
      take: limit,
      skip: (page - 1) * limit,
    };

    /***:- Searching  -:***/
    if (search) {
      options.where = [{ quantity: Like(`%${search}%`) }];
    }

    /***:- Filter by Product Type  -:***/
    if (line_item_id) {
      options.where = options.where || [];
      options.where.push({ line_item_id: line_item_id });
    }
    if (shipping_provider_id) {
      options.where = options.where || [];
      options.where.push({ shipping_provider_id: shipping_provider_id });
    }

    /***:- Sorting  -:***/
    if (sort) {
      options.order = {
        [sort]: sortDirection ? sortDirection.toUpperCase() : 'ASC',
      }; // Default to ascending order
    }

    /***:- Fetch data and total count  -:***/
    const [data, itemCount] = await this.repository.findAndCount(options);

    /***:- Return PaginatedDto  -:***/
    return new PaginatedDto(data, page, limit, itemCount);
  }

  findOne(id: number): Promise<OrderDeliveryEntity> {
    return this.repository.findOne({
      where: { id },
      relations: ['orderDelivery', 'shippingProvider'],
    });
  }

  async update(
    id: number,
    dto: UpdateOrderDeliveryDto,
  ): Promise<OrderDeliveryEntity> {
    try {
      /***:- total line item count  -:***/
      const countLineItems = await this.orderService.orderLineItemByID(
        dto.line_item_id,
      );

      /***:- total delivered count  -:***/
      const sumQuantity: number = await this.quantitySum(
        dto.line_item_id,
        dto.shipping_provider_id,
        id,
      );

      const totalCount = sumQuantity + dto.quantity;
      if (totalCount <= countLineItems.quantity) {
        /***:- update new entry  -:***/

        await this.repository.update(id, dto);
        return this.findOne(id);
      } else {
        /***:- full fill the order  -:***/
        throw new BadRequestException(
          `Its looks like you already full fill the delivery or check the quantity sums. Total Line Item count=${countLineItems.quantity}, Already delivered count =${sumQuantity}, Input quantity count=${dto.quantity}.`,
        );
      }
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async remove(id: number): Promise<void> {
    await this.repository.delete(id);
  }
}
