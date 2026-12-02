import { BadRequestException, Injectable } from '@nestjs/common';
import {
  CreateOrderShipmentDto,
  UpdateOrderShipmentDto,
  OrderShipmentPaginationDto,
} from './dto';
import { PaginatedDto } from '../common/dto';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, Like, Repository } from 'typeorm';
import { OrderShipmentEntity } from './entities/order-shipment.entity';
import { OrderLineItem } from '../order/entities';
// import { OrderService } from '../order/order.service';
import { OrderDeliveryEntity } from '../order-delivery/entities/order-delivery.entity';
@Injectable()
export class OrderShipmentService {
  constructor(
    @InjectRepository(OrderShipmentEntity)
    private repo: Repository<OrderShipmentEntity>,
    @InjectRepository(OrderDeliveryEntity)
    private orderDeliveryRepo: Repository<OrderDeliveryEntity>,
    @InjectRepository(OrderLineItem)
    private orderLineItemRepo: Repository<OrderLineItem>,
    @InjectDataSource() private dataSource: DataSource,

    // private orderService: OrderService,
  ) {}
  async create(dto: CreateOrderShipmentDto): Promise<any> {
    try {
      console.log('dto', dto);

      /***:- insert new entry  -:***/
      const shipment = this.repo.create(dto);
      const shipmentSave = await this.repo.save(shipment);

      const shipmentId = shipmentSave.id;

      const orderDelivery: any = dto.orderDelivery;

      // Add a new field 'age' to each object
      orderDelivery.forEach((item) => {
        item.order_shipment_id = shipmentId; // or any value you want to assign
      });
      //console.log('clientContact', clientContact);

      await this.dataSource
        .createQueryBuilder()
        .insert()
        .into(OrderDeliveryEntity)
        .values(orderDelivery)
        .execute();

        // update order line item
        for(let i=0; i < orderDelivery.length; i++) {
            const order_line_item_id=orderDelivery[i].line_item_id;
            const qty=orderDelivery[i].quantity;
            const check_line_item=await this.orderLineItemRepo.findOne({where:{id: order_line_item_id}});
            console.log(check_line_item);
            if(check_line_item != null) {
              const existReplacementQty=check_line_item.replacement_quantity;
              const existReturnQty=check_line_item.return_quantity;
              let newExistReplacementQty=0;
              
              let newExistReturnQty=existReturnQty;
              if(qty > existReplacementQty) {
                newExistReplacementQty=0;
                newExistReturnQty=newExistReturnQty-existReplacementQty;
              } else {
                newExistReplacementQty=existReplacementQty-qty;
                newExistReturnQty=newExistReturnQty-newExistReplacementQty;
              }

              


              await this.orderLineItemRepo.update(order_line_item_id, {
                delivery_quantity: check_line_item.delivery_quantity+qty,
                replacement_quantity: newExistReplacementQty,
                return_quantity: newExistReturnQty,
              });
            }
           
        }

      return await this.findOne(shipmentId);
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async findAll(
    productPagination: OrderShipmentPaginationDto,
  ): Promise<PaginatedDto<OrderShipmentEntity>> {
    const {
      page,
      limit,
      sort,
      sortDirection,
      search,
      order_id,
      shipping_provider_id,
      delivery_date,
    } = productPagination;

    /***:- Construct query options  -:***/
    const options: any = {
      relations: ['shippingProviders'], // Load the ClientType relation
      take: limit,
      skip: (page - 1) * limit,
    };

    /***:- Searching  -:***/
    if (search) {
      options.where = [{ quantity: Like(`%${search}%`) }];
    }

    /***:- Filter by Product Type  -:***/
    if (order_id) {
      options.where = options.where || [];
      options.where.push({ order_id: order_id });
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
    const [data, itemCount] = await this.repo.findAndCount(options);

    /***:- Return PaginatedDto  -:***/
    return new PaginatedDto(data, page, limit, itemCount);
  }

  findOne(id: number): Promise<OrderShipmentEntity> {
    try {
      return this.repo.findOneOrFail({
        where: { id },
        relations: ['shippingProviders', 'orderDelivery'],
      });
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async update(
    id: number,
    dto: UpdateOrderShipmentDto,
  ): Promise<OrderShipmentEntity> {
    try {
      console.log('id', id);
      const orderDelivery: any = dto.orderDelivery;
      delete dto.orderDelivery;
      console.log('dto', dto);

      await this.findOne(id);
      await this.repo.update(id, dto);

      // Add a new field 'age' to each object

      console.log('orderDelivery', orderDelivery);
      const order_shipment_id = id;

      // before delete need to revesrse the delevery quantity to order line item
      const orederFelivery_list= await this.orderDeliveryRepo.find({where:{order_shipment_id}});
      for (let j=0; j < orederFelivery_list.length; j++) {
        const check_line_item=await this.orderLineItemRepo.findOne({where:{id: orederFelivery_list[j].line_item_id}});
          if(check_line_item != null) {
            await this.orderLineItemRepo.update(orederFelivery_list[j].line_item_id, {delivery_quantity: check_line_item.delivery_quantity - orederFelivery_list[j].quantity});
          }        
      }

      await this.orderDeliveryRepo.delete({
        order_shipment_id: order_shipment_id,
      });
      orderDelivery.forEach((item) => {
        item.order_shipment_id = id;
      });
      await this.dataSource
        .createQueryBuilder()
        .insert()
        .into(OrderDeliveryEntity)
        .values(orderDelivery)
        .execute();

         // update order line item
         for(let i=0; i < orderDelivery.length; i++) {
          const order_line_item_id=orderDelivery[i].line_item_id;
          const qty=orderDelivery[i].quantity;
          const check_line_item=await this.orderLineItemRepo.findOne({where:{id: order_line_item_id}});
          if(check_line_item != null) {
            await this.orderLineItemRepo.update(order_line_item_id, {delivery_quantity: check_line_item.delivery_quantity+qty});
          }
         
      }

      return await this.findOne(id);
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async remove(id: number): Promise<any> {
    try {
      await this.findOne(id);
      return await this.repo.delete(id);
    } catch (error) {
      throw new BadRequestException(error);
    }
  }
}
