import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { ProcurementService } from './procurement.service';
import {
  CreateProcurementDto,
  ProcurementItemDto,
  ProcurementPoVendorTypeRelDto,
  ProcurementPoDto,
  UpdateProcurementDto,
  UpdateProcurementPoDto,
  ProcurementsPaginationDto,
  ProcurementFullfillmentItemDto,
  ProcurementItemStatusUpdateDTO,
  ProcurementSellRelDto,
} from './dto';

@Controller('procurement')
export class ProcurementController {
  constructor(private readonly procurementService: ProcurementService) {}

  @Post('item')
  createItem(@Body() dto: ProcurementItemDto) {
    return this.procurementService.createProcurementItem(dto);
  }

  @Post()
  create(@Body() dto: CreateProcurementDto) {
    return this.procurementService.create(dto);
  }

  @Get('po')
  findAllPo(@Query() dto: ProcurementsPaginationDto) {
    return this.procurementService.procurementPoFindAll(dto);
  }

  @Get('po/:id')
  findPoById(@Param('id') id: number) {
    return this.procurementService.procurementPoFindOne(id);
  }

  @Patch('po/:id')
  updateProcurementPo(
    @Param('id') id: number,
    @Body() dto: UpdateProcurementPoDto,
  ) {
    return this.procurementService.updateProcurementPo(id, dto);
  }
  @Patch('po/vendor-type/:id')
  updateProcurementPoVendorType(
    @Param('id') id: number,
    @Body() dto: ProcurementPoVendorTypeRelDto,
  ) {
    this.procurementService.updateProcurementPoVendorType(id, dto);
  }

  @Patch('po/item-status/:id')
  updatePoItemStatus(
    @Param('id') id: number,
    @Body() dto: ProcurementItemStatusUpdateDTO,
  ) {
    return this.procurementService.updatePoItemStatus(id, dto);
  }

  @Delete('po/item/:id')
  removeProcurementPoItem(@Param('id') id: number) {
    this.procurementService.deleteProcurementItem(id);
  }

  @Delete('po/vendor-type/:id')
  removeProcurementPoVendorType(@Param('id') id: number) {
    this.procurementService.deleteProcurementPoVendorType(id);
  }

  @Post('fullfillment')
  createFullfillment(@Body() dto: ProcurementFullfillmentItemDto) {
    this.procurementService.createProcurementFullfillment(dto);
  }

  @Patch('fullfillment/:id')
  updateFullfillment(
    @Param('id') id: number,
    @Body() dto: ProcurementFullfillmentItemDto,
  ) {
    this.procurementService.updateProcurementFullfillment(id, dto);
  }

  @Delete('fullfillment/:id')
  removeFulfillmentItem(@Param('id') id: string) {
    return this.procurementService.removeFulfillmentItem(+id);
  }

  /*
  @Post('fullfillment')
  createFullfillment(@Body() dto: ProcurementFullfillmentItemDto) {
    console.log(dto);

    this.procurementService.createProcurementFullfillment(dto);
  }

  @Post()
  create(@Body() dto: ProcurementSellRelDto) {
    return this.procurementService.create(dto);
  }

  @Get('by-order/:id')
  findOneProcurementBYOrderId(@Param('id') id: string) {
    return this.procurementService.findOneProcurementBYOrderId(+id);
  }

  @Get('by-vendor/:id')
  procurementBYVendorId(@Param('id') id: string) {
    return this.procurementService.procurementBYVendorId(+id);
  }

  // delete later
  @Get()
  findAll(@Query() dto: ProcurementsPaginationDto) {
    return this.procurementService.findAll(dto);
  }

  // delete later
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.procurementService.findOne(+id);
  }

  @Patch('fullfillment/:id')
  updateFullfillment(
    @Param('id') id: number,
    @Body() dto: ProcurementFullfillmentItemDto,
  ) {
    this.procurementService.updateProcurementFullfillment(id, dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: ProcurementSellRelDto) {
    return this.procurementService.update(+id, dto);
  }
  @Delete('/item/:id')
  removeItem(@Param('id') id: string) {
    return this.procurementService.removeItem(+id);
  }
  @Delete('fullfillment/:id')
  removeFulfillmentItem(@Param('id') id: string) {
    return this.procurementService.removeFulfillmentItem(+id);
  }
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.procurementService.remove(+id);
  }
  */
}
