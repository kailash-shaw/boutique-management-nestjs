import { BadRequestException, Injectable } from '@nestjs/common';
import { ProductMediaService } from '../product-media/product-media.service';

import {
  Procurement,
  ProcurementPo,
  ProcurementItem,
  ProcurementPoVendorTypeRel,
  ProcurementItemVendorTypeRel,
  ProcurementFullfillmentItem,
  // ProcurementSellRel,
} from './entities';
import {
  CreateProcurementDto,
  ProcurementItemDto,
  ProcurementPoVendorTypeRelDto,
  ProcurementPoDto,
  UpdateProcurementPoDto,
  UpdateProcurementDto,
  ProcurementsPaginationDto,
  ProcurementFullfillmentItemDto,
  ProcurementItemStatusUpdateDTO,
  ProcurementSellRelDto,
} from './dto';

import { PaginatedDto } from '../common/dto';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { Between, DataSource, Repository } from 'typeorm';

import { helper } from '../common/helpers';

@Injectable()
export class ProcurementService {
  constructor(
    @InjectRepository(Procurement)
    private procurementRepo: Repository<Procurement>,
    @InjectRepository(ProcurementPo)
    private procurementPoRepo: Repository<ProcurementPo>,
    @InjectRepository(ProcurementItem)
    private procurementItemRepo: Repository<ProcurementItem>,
    @InjectRepository(ProcurementPoVendorTypeRel)
    private procurementPoVendorTypeRelRepo: Repository<ProcurementPoVendorTypeRel>,
    @InjectRepository(ProcurementItemVendorTypeRel)
    private procurementItemVendorTypeRelRepo: Repository<ProcurementItemVendorTypeRel>,

    @InjectRepository(ProcurementFullfillmentItem)
    private fullfillmentItemRepo: Repository<ProcurementFullfillmentItem>,

    // @InjectRepository(ProcurementSellRel)
    // private selRelItemRepo: Repository<ProcurementSellRel>,

    @InjectDataSource() private dataSource: DataSource,
    private helper: helper,
    private mediaService: ProductMediaService,
  ) {}

  async generatePONo(date: Date): Promise<string> {
    const range = this.helper.getFinancialYearRange(date);
    let itemCount = await this.procurementFinYearCount(range);
    itemCount = +itemCount + 1;
    const orderNumber = this.helper.generateNo('PO', itemCount, date);
    return orderNumber;
  }

  async create(dto: CreateProcurementDto): Promise<ProcurementPo> {
    // console.log(dto);

    const orderId = dto.sell_order_id;
    let checkOrder = null;
    if (orderId != null && orderId != undefined) {
      checkOrder = await this.getProcurementByOrderId(orderId);
    }
    let procurementId: number;
    const procurementPo = dto.procurementPo;
    delete dto.procurementPo;

    // const procurementPoVendors = procurementPo.procurementPoVendorType
    const procurementItem = dto.procurementItem;
    delete dto.procurementItem;

    const currentDate = this.helper.getFinancialYearRange().currentDate;
    //console.log(this.helper.getFinancialYearRange());

    // const currentDate = `${givenDate.getFullYear()}-${givenDate.getMonth()}-${givenDate.getDay()}`;
    dto.procurement_date = currentDate;
    if (checkOrder == null) {
      const procurementInsert = this.procurementRepo.create(dto);
      const procurementDetails =
        await this.procurementRepo.save(procurementInsert);
      procurementId = procurementDetails.id;
    } else {
      procurementId = checkOrder.id;
    }

    // if (procurementPo != undefined) {
    const procurementPoItem = procurementPo[0];
    procurementPoItem.procurement_id = procurementId;
    procurementPoItem.po_number = await this.generatePONo(
      procurementPoItem.po_date,
    );
    // const procurementPOVendorTypes = procurementPoItem.procurementPoVendorType;
    // delete procurementPoItem.procurementPoVendorType;

    // insert procurement po
    procurementPoItem.due_amount = procurementPoItem.gross_procurement_amount;
    const procurementPoInsert =
      this.procurementPoRepo.create(procurementPoItem);
    const procurementPoDetails =
      await this.procurementPoRepo.save(procurementPoInsert);
    const poId = procurementPoDetails.id;
    /*
    if (procurementPOVendorTypes != undefined) {
      // insert to vender type rel
      const procurementPOVendorTypeRel = procurementPOVendorTypes.map(
        (procurementPOVendorTypes) => {
          return { ...procurementPOVendorTypes, po_id: poId };
        },
      );

      await this.procurementPoVendorTypeRelRepo.insert(
        procurementPOVendorTypeRel,
      );
    }
    */

    if (procurementItem != undefined) {
      for (let i = 0; i < procurementItem.length; i++) {
        const item = procurementItem[i];
        const newItem = { ...item, po_id: poId };
        const poItemId = await this.createProcurementItem(newItem);
      }
    }

    // }

    return await this.procurementPoFindOne(poId);
  }

  async updateProcurementPo(
    poId: number,
    dto: UpdateProcurementPoDto,
  ): Promise<ProcurementPo> {
    const procurementItem = dto.procurementItem;
    delete dto.procurementItem;

    // po vendor types
    // const procurementPOVendorTypes = dto.procurementPoVendorType;
    // delete dto.procurementPoVendorType;

    dto.due_amount = dto.gross_procurement_amount;
    // update of po
    await this.procurementPoRepo.update(poId, dto);

    // update or insert of po vendor
    /*
    if (procurementPOVendorTypes != undefined) {
      for (let j = 0; j < procurementPOVendorTypes.length; j++) {
        const poVendorType = procurementPOVendorTypes[j];
        const poVendorTypeId = poVendorType.id;
        // insert
        if (poVendorTypeId == undefined) {
          const newPoVendorType = { ...poVendorType, po_id: poId };
          const poVendorTypeInsert =
            this.procurementPoVendorTypeRelRepo.create(newPoVendorType);
          await this.procurementPoVendorTypeRelRepo.save(poVendorTypeInsert);
        } else {
          // update
          await this.procurementPoVendorTypeRelRepo.update(
            poVendorTypeId,
            poVendorType,
          );
        }
      }
    }
    */

    // update or insert of procurement item
    if (procurementItem != undefined) {
      for (let i = 0; i < procurementItem.length; i++) {
        const item = procurementItem[i];
        const itemId = item.id;
        // insert
        if (itemId == undefined) {
          const newItem = { ...item, po_id: poId };
          await this.createProcurementItem(newItem);
        } else {
          // update
          const newItem = { ...item, po_id: poId };
          await this.updateProcurementItem(itemId, newItem);
        }
      }
    }

    return await this.procurementPoFindOne(poId);
  }

  async createProcurementItem(item: ProcurementItemDto): Promise<number> {
    const itemVendorType = item.procurementVendorType;
    delete item.procurementVendorType;
    const lineItemMedia = item.poLineItemMedia;
    delete item.poLineItemMedia;
    item.due_qty = item.qty;
    const itemInsert = this.procurementItemRepo.create(item);
    const itemDetails = await this.procurementItemRepo.save(itemInsert);
    const itemId = itemDetails.id;

    // insert to vender type rel
    if (itemVendorType != undefined) {
      const itemVendorTypeRel = itemVendorType.map((itemVendorType) => {
        return { ...itemVendorType, procurement_item_id: itemId };
      });

      const procurementItemDetails =
        await this.procurementItemVendorTypeRelRepo.insert(itemVendorTypeRel);
    }

    if (lineItemMedia != undefined) {
      for (let k: number = 0; k < lineItemMedia.length; k++) {
        const media = lineItemMedia[k];
        media.procurement_item_id = itemId;
        const lineItem = this.mediaService.update(media.id, media);
      }
    }
    return itemId;
  }

  async updateProcurementItem(
    itemId: number,
    item: ProcurementItemDto,
  ): Promise<void> {
    const itemVendorType = item.procurementVendorType;
    delete item.procurementVendorType;
    const lineItemMedia = item.poLineItemMedia;
    delete item.poLineItemMedia;

    item.due_qty = item.qty;
    await this.procurementItemRepo.update(itemId, item);

    if (itemVendorType != undefined) {
      // insert and update of vendor type
      for (let i = 0; i < itemVendorType.length; i++) {
        const vendorType = itemVendorType[i];
        const vendorTypeId = vendorType.id;
        // insert
        if (vendorTypeId == undefined) {
          const newVendorType = { ...vendorType, procurement_item_id: itemId };
          const vendorTypeInsert =
            this.procurementItemVendorTypeRelRepo.create(newVendorType);
          await this.procurementItemVendorTypeRelRepo.save(vendorTypeInsert);
        } else {
          // update
          await this.procurementItemVendorTypeRelRepo.update(
            vendorTypeId,
            vendorType,
          );
        }
      }
    }

    if (lineItemMedia != undefined) {
      for (let k: number = 0; k < lineItemMedia.length; k++) {
        const media = lineItemMedia[k];
        media.procurement_item_id = itemId;
        const lineItem = this.mediaService.update(media.id, media);
      }
    }
  }

  async getProcurementByOrderId(orderId: number): Promise<Procurement> {
    try {
      return await this.procurementRepo.findOne({
        where: { sell_order_id: orderId },
      });
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async procurementPoFindAll(
    clientPagination: ProcurementsPaginationDto,
  ): Promise<PaginatedDto<ProcurementPo>> {
    const {
      page,
      limit,
      sort,
      sortDirection,
      search,
      procurement_type,
      payment_terms_id,
      vendor_type_id,
      user_id,
      vendor_id,
      procurement_id,
      po_number,
      order_number,
      payment_status,
      delivery_status,
      expected_delivery_st_date,
      expected_delivery_end_date,
    } = clientPagination;

    const queryBuilder = this.procurementPoRepo
      .createQueryBuilder('ProcurementPo')
      .leftJoinAndSelect('ProcurementPo.procurementItem', 'procurementItems')
      .leftJoinAndSelect('ProcurementPo.vendors', 'vendors')
      .leftJoinAndSelect('procurementItems.vendorTypes', 'vendorTypes')
      .leftJoinAndSelect('ProcurementPo.procurements', 'procurements')
      .leftJoinAndSelect('procurements.orders', 'orders')
      /*
      .leftJoinAndSelect(
        'procurementItems.procurementItemVendorTypeRel',
        'procurementItemVendorTypeRels',
      )
      .leftJoinAndSelect(
        'procurementItemVendorTypeRels.vendorTypes',
        'vendorServiceTypes',
      )
        */
      .leftJoinAndSelect('ProcurementPo.orderLineItems', 'orderLineItems')
      //.leftJoinAndSelect('ProcurementPo.orderLineItems', 'orderLineItem')
      // .leftJoinAndSelect('orderLineItem.order', 'order')
      //.leftJoinAndSelect('procurement.procurementItem', 'procurementItems')
      // .leftJoinAndSelect('procurementItem.orderLineItem', 'orderLineItem')
      // .leftJoinAndSelect('procurement.users', 'users')
      // .leftJoinAndSelect('procurement.vendors', 'vendors')
      // .leftJoinAndSelect('procurement.vendorTypes', 'vendorTypes')
      .take(limit)
      .skip((page - 1) * limit);

    // :- Searching with OR condition  -:
    /*
    if (search) {
      queryBuilder.where(
        ` procurement.procurement_title LIKE :search  OR CONCAT(users.first_name, ' ', users.last_name, ' ', users.email) LIKE :search `,
        { search: `%${search}%` },
      );
    }
*/
    // :- Filter by procurement_title  -:
    if (po_number) {
      queryBuilder.andWhere('ProcurementPo.po_number LIKE :po_number', {
        po_number: `%${po_number}%`,
      });
    }

    if (order_number) {
      queryBuilder.andWhere('orders.order_no = :order_number', {
        order_number,
      });
    }

    // :- Filter by Client Type  -:
    if (procurement_type) {
      queryBuilder.andWhere(
        'procurements.procurement_type = :procurement_type',
        {
          procurement_type,
        },
      );
    }

    if (payment_terms_id) {
      queryBuilder.andWhere(
        'ProcurementPo.payment_terms_id = :payment_terms_id',
        {
          payment_terms_id,
        },
      );
    }
    /*
    if (vendor_type_id) {
      queryBuilder.andWhere('procurement.vendor_type_id  = :vendor_type_id ', {
        vendor_type_id,
      });
    }

    if (user_id) {
      queryBuilder.andWhere('procurement.user_id = :user_id', {
        user_id,
      });
    }
    */
    if (vendor_id) {
      queryBuilder.andWhere('ProcurementPo.vendor_id = :vendor_id', {
        vendor_id,
      });
    }
    /*
    if (procurement_id) {
      queryBuilder.andWhere(
        'procurementItems.procurement_id = :procurement_id',
        {
          procurement_id,
        },
      );
    }
      */

    if (expected_delivery_st_date) {
      queryBuilder.andWhere(
        'ProcurementPo.expected_delivery_date >= :expected_delivery_st_date',
        {
          expected_delivery_st_date,
        },
      );
    }

    if (expected_delivery_end_date) {
      queryBuilder.andWhere(
        'ProcurementPo.expected_delivery_date <= :expected_delivery_end_date',
        {
          expected_delivery_end_date,
        },
      );
    }

    if (payment_status == 5) {
      queryBuilder.andWhere('ProcurementPo.payment_status != 1');
    } else if (payment_status != null) {
      queryBuilder.andWhere('ProcurementPo.payment_status = :payment_status', {
        payment_status,
      });
    }

    if (delivery_status != null) {
      queryBuilder.andWhere(
        'ProcurementPo.delivery_status = :delivery_status',
        {
          delivery_status,
        },
      );
    }

    // :- Sorting  -:
    if (sort) {
      const direction: any = sortDirection
        ? sortDirection.toUpperCase()
        : 'ASC'; // Default to ascending
      queryBuilder.orderBy(`ProcurementPo.${sort}`, direction);
    }

    // :- Execute the query and get data  -:
    const [data, itemCount] = await queryBuilder.getManyAndCount();

    // Return PaginatedDto
    return new PaginatedDto(data, page, limit, itemCount);
  }

  async procurementFindOne(id: number): Promise<Procurement> {
    try {
      return await this.procurementRepo.findOne({
        where: { id },
        relations: [
          'procurementPo',
          'procurementPo.procurementItem',
          //'ProcurementPo.orderLineItems',
          //'ProcurementPo.orderLineItems.order',
          'procurementPo.procurementItem.procurementItemVendorTypeRel',
          'procurementPo.procurementItem.procurementItemVendorTypeRel',
          'procurementPo.procurementItem.procurementItemVendorTypeRel.vendorTypes',
        ],
      });
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async procurementPoFindOne(id: number): Promise<ProcurementPo> {
    try {
      return await this.procurementPoRepo.findOne({
        where: { id },
        relations: [
          //'orderLineItems',
          'procurements',
          'procurements.orders',
          'vendors',
          'vendors.state',
          'vendors.vendorContact',
          'procurementItem',
          'procurementItem.procurementFullfillmentItems',
          'procurementItem.vendorTypes',
          'procurementItem.poMedias',

          // 'procurementItem.procurementItemVendorTypeRel',
          // 'procurementItem.procurementItemVendorTypeRel.vendorTypes',
          // 'procurementPoVendorTypeRel',
          // 'procurementPoVendorTypeRel.vendorTypes',
          'poPaymentDetails',
          'poPaymentDetails.deductionReasons',

          // 'orderLineItems.order',
        ],
      });
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async updateProcurementPoVendorType(
    id: number,
    dto: ProcurementPoVendorTypeRelDto,
  ): Promise<void> {
    await this.procurementPoVendorTypeRelRepo.update(id, dto);
  }

  async deleteProcurementItem(id: number): Promise<void> {
    await this.procurementItemRepo.delete(id);
  }

  async deleteProcurementPoVendorType(id: number): Promise<void> {
    await this.procurementPoVendorTypeRelRepo.delete(id);
  }

  async createProcurementFullfillment(
    dto: ProcurementFullfillmentItemDto,
  ): Promise<void> {
    const po_item_id = dto.po_item_id;
    const data = this.fullfillmentItemRepo.create(dto);
    await this.fullfillmentItemRepo.save(data);
    await this.updatePOItemFullfillmentStatus(po_item_id);
  }

  async updateProcurementFullfillment(
    id: number,
    dto: ProcurementFullfillmentItemDto,
  ): Promise<void> {
    const po_item_id = dto.po_item_id;
    const fullfillmentItem = await this.fullfillmentItemRepo.update(id, dto);
    await this.updatePOItemFullfillmentStatus(po_item_id);
  }

  async updatePOItemFullfillmentStatus(poItemId: number): Promise<void> {
    const fullfillmentItemDetails = await this.fullfillmentItemRepo
      .createQueryBuilder('ProcurementFullfillmentItem')
      .where('po_item_id = :poItemId', { poItemId })
      .addSelect('SUM(qty)', 'totalQty')
      .getRawOne();

    const totalQty = fullfillmentItemDetails.totalQty;
    // check the qty from procurement item
    const procurementItem = await this.procurementItemRepo.findOne({
      where: { id: poItemId },
    });

    if (procurementItem != null) {
      const procurementQty = procurementItem.qty;
      let due_qty = 0;
      let fullFillmentStatus = 0;
      if (totalQty >= procurementQty) {
        fullFillmentStatus = 1;
        due_qty = 0;
      } else if (totalQty > 0) {
        // Delivery in Progress
        fullFillmentStatus = 4;
        due_qty = procurementQty - totalQty;
      }

      await this.procurementItemRepo.update(poItemId, {
        fulfillment_status: fullFillmentStatus,
        due_qty,
      });
    }
  }

  //0->pending, 2-> WIP, 3->Ready, 4->Delivery in Progress, 1->Completed
  async updatePoItemStatus(
    poItemId: number,
    dto: ProcurementItemStatusUpdateDTO,
  ): Promise<void> {
    const poItemDetails = await this.procurementItemRepo.findOne({
      where: { id: poItemId },
    });
    if (poItemDetails != null) {
      // update the fullfillment status
      await this.procurementItemRepo.update(poItemId, dto);
      const po_id = poItemDetails.po_id;
      const fulfillment_status = dto.fulfillment_status;
      if (fulfillment_status == 0 || fulfillment_status == 2) {
        await this.procurementPoRepo.update(po_id, {
          po_status: fulfillment_status,
        });
      } else {
        // for ready and complete need to check the all po item fullfillment status
        const [item, totalItemCount] =
          await this.procurementItemRepo.findAndCount({
            where: { po_id: po_id, status: 1 },
          });
        const [items, totalCount] = await this.procurementItemRepo.findAndCount(
          {
            where: {
              po_id: po_id,
              fulfillment_status: fulfillment_status,
              status: 1,
            },
          },
        );
        if (totalItemCount == totalCount) {
          await this.procurementPoRepo.update(po_id, {
            po_status: fulfillment_status,
          });
        }
      }
    }
  }

  async removeFulfillmentItem(id: number): Promise<void> {
    // :- checking duplicate email  -:
    const data = await this.fullfillmentItemRepo.findOne({
      where: { id },
    });
    if (!data) {
      throw new BadRequestException('Procurement fulfillment item not found.');
    }
    const poItemId = data.po_item_id;
    await this.fullfillmentItemRepo.delete(id);
    await this.updatePOItemFullfillmentStatus(poItemId);
  }

  /*
  async findOneProcurementBYOrderId(
    sell_order_id: number,
  ): Promise<Procurement[]> {
    const queryBuilder = this.procurementRepo
      .createQueryBuilder('procurement')
      .leftJoinAndSelect('procurement.procurementSellRel', 'procurementSellRel')
      .leftJoinAndSelect('procurement.procurementItem', 'procurementItem')
      .leftJoinAndSelect('procurement.users', 'users')
      .leftJoinAndSelect('procurement.vendors', 'vendors')
      .leftJoinAndSelect('procurement.vendorTypes', 'vendorTypes')
      .leftJoinAndSelect(
        'procurementItem.procurementFullfillmentItems',
        'procurementFullfillmentItems',
      )
      .leftJoinAndSelect('procurementItem.orderLineItem', 'orderLineItem')
      .where(
        'procurementSellRel.sell_order_id = :sell_order_id AND procurementSellRel.status =1 AND procurementSellRel.procurement_id IS NOT NULL',
        { sell_order_id },
      )

      .orderBy(`procurement.id`, 'ASC')
      .orderBy(`vendorTypes.seq_no`, 'ASC')
      .getMany();

    return await queryBuilder;
  }

  async procurementBYVendorId(vendor_id: number): Promise<Procurement[]> {
    const queryBuilder = this.procurementRepo
      .createQueryBuilder('procurement')
      .leftJoinAndSelect('procurement.procurementSellRel', 'procurementSellRel')
      .leftJoinAndSelect('procurement.procurementItem', 'procurementItem')
      .leftJoinAndSelect('procurement.users', 'users')
      .leftJoinAndSelect('procurement.vendors', 'vendors')
      .leftJoinAndSelect('procurement.vendorTypes', 'vendorTypes')
      .leftJoinAndSelect(
        'procurementItem.procurementFullfillmentItems',
        'procurementFullfillmentItems',
      )
      .leftJoinAndSelect('procurementItem.orderLineItem', 'orderLineItem')
      .where(
        'vendor_id = :vendor_id AND procurementSellRel.status =1 AND procurementSellRel.procurement_id IS NOT NULL',
        { vendor_id },
      )

      .orderBy(`procurement.id`, 'ASC')
      .orderBy(`vendorTypes.seq_no`, 'ASC')
      .getMany();

    return await queryBuilder;
  }

  

  // delete later
  async findAll(
    clientPagination: ProcurementsPaginationDto,
  ): Promise<PaginatedDto<Procurement>> {
    const {
      page,
      limit,
      sort,
      sortDirection,
      search,
      payment_terms_id,
      vendor_type_id,
      user_id,
      vendor_id,
      procurement_id,
      procurement_title,
      status,
      expected_delivery_date,
    } = clientPagination;

    const queryBuilder = this.procurementRepo
      .createQueryBuilder('procurement')
      .leftJoinAndSelect('procurement.procurementItems', 'procurementItems')
      .leftJoinAndSelect('procurementItem.orderLineItem', 'orderLineItem')
      .leftJoinAndSelect('procurement.users', 'users')
      .leftJoinAndSelect('procurement.vendors', 'vendors')
      .leftJoinAndSelect('procurement.vendorTypes', 'vendorTypes')
      .take(limit)
      .skip((page - 1) * limit);

   // :- Searching with OR condition  -:

    if (search) {
      queryBuilder.where(
        ` procurement.procurement_title LIKE :search  OR CONCAT(users.first_name, ' ', users.last_name, ' ', users.email) LIKE :search `,
        { search: `%${search}%` },
      );
    }

   

    // :- Filter by procurement_title  -:
    if (procurement_title) {
      queryBuilder.andWhere(
        'procurement.procurement_title LIKE :procurement_title',
        {
          procurement_title: `%${procurement_title}%`,
        },
      );
    }

    // :- Filter by Client Type  -:
    if (payment_terms_id) {
      queryBuilder.andWhere(
        'procurement.payment_terms_id = :payment_terms_id',
        {
          payment_terms_id,
        },
      );
    }
    if (vendor_type_id) {
      queryBuilder.andWhere('procurement.vendor_type_id  = :vendor_type_id ', {
        vendor_type_id,
      });
    }

    if (user_id) {
      queryBuilder.andWhere('procurement.user_id = :user_id', {
        user_id,
      });
    }
    if (vendor_id) {
      queryBuilder.andWhere('procurement.vendor_id = :vendor_id', {
        vendor_id,
      });
    }
    if (procurement_id) {
      queryBuilder.andWhere(
        'procurementItems.procurement_id = :procurement_id',
        {
          procurement_id,
        },
      );
    }

    if (expected_delivery_date) {
      queryBuilder.andWhere(
        'procurement.expected_delivery_date = :expected_delivery_date',
        {
          expected_delivery_date,
        },
      );
    }

    if (status) {
      queryBuilder.andWhere('procurement.status = :status', {
        status,
      });
    }

   // :- Sorting  -:
    if (sort) {
      const direction: any = sortDirection
        ? sortDirection.toUpperCase()
        : 'ASC'; // Default to ascending
      queryBuilder.orderBy(`procurement.${sort}`, direction);
    }

    // :- Execute the query and get data  -:
    const [data, itemCount] = await queryBuilder.getManyAndCount();

    // Return PaginatedDto
    return new PaginatedDto(data, page, limit, itemCount);
  }

  // delete later
  async findOne(id: number): Promise<Procurement> {
    try {
      return await this.procurementRepo.findOne({
        where: { id },
        relations: [
          'procurementItems',
          'procurementItems.procurementFullfillmentItems',
          // 'procurementItems.procurementFullfillmentItems.procurementSellRels',
          'procurementItems.procurementFullfillmentItems.procurementSellRels.orderLineItem',
          'users',
          'vendors',
          'vendorTypes',
        ],
      });
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async update(id: number, dto: ProcurementSellRelDto): Promise<Procurement[]> {
    try {
    
      for (const procurement of dto.procurements) {
        const procurementItems = procurement.procurementItems;
        delete procurement.procurementItems;

        // :- update client  -:
        await this.procurementRepo.update(procurement.id, procurement);

        // :- update contact  -:
        // procurementItems.forEach(async (item) => {
        const itm = await this.itemRepo.findOne({
          where: { id: procurementItems.id },
        });

        // :- update or create  -:
        if (itm) {
          await this.itemRepo.update(itm.id, procurementItems);
        } else {
          const createItem = this.itemRepo.create(procurementItems);
          await this.itemRepo.save(createItem);
        }
        // });
      }

      // :- fetch updated client data  -:
      return await this.findOneProcurementBYOrderId(id);
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async removeItem(id: number): Promise<any> {
    // :- checking duplicate email  -:
    const user = await this.itemRepo.findOne({
      where: { id },
    });
    if (!user) {
      throw new BadRequestException('Procurement item not found.');
    }
    return await this.itemRepo.delete(id);
  }

  async remove(id: number): Promise<any> {
    try {
      await this.findOne(id);
      return await this.procurementRepo.delete(id);
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async createProcurementFullfillment(
    dto: ProcurementFullfillmentItemDto,
  ): Promise<void> {
    const data = this.fullfillmentItemRepo.create(dto);
    const fullfillmentItem = await this.fullfillmentItemRepo.save(data);
  }

  async updateProcurementFullfillment(
    id: number,
    dto: ProcurementFullfillmentItemDto,
  ): Promise<void> {
    const fullfillmentItem = await this.fullfillmentItemRepo.update(id, dto);
  }

  async removeFulfillmentItem(id: number): Promise<any> {
   // :- checking duplicate email  -:
    const data = await this.fullfillmentItemRepo.findOne({
      where: { id },
    });
    if (!data) {
      throw new BadRequestException('Procurement fulfillment item not found.');
    }
    return await this.fullfillmentItemRepo.delete(id);
  }
    */

  async procurementFinYearCount(params: any): Promise<any> {
    const options: any = {};

    if (params.vendor_id) {
      options.where = options.where || [];
      options.where.push({
        vendor_id: params.vendor_id,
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
        po_date: Between(params.startDate, params.endDate),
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

    const [data, itemCount] =
      await this.procurementPoRepo.findAndCount(options);

    // Return PaginatedDto
    return itemCount;
  }
}
