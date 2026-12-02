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
import { CancellationService } from './cancellation.service';
import {
  CreateCancellationDto,
  UpdateCancellationDto,
  CancelPaginationDto,
} from './dto';

@Controller('cancellation')
export class CancellationController {
  constructor(private readonly cancellationService: CancellationService) {}

  @Post()
  create(@Body() dto: CreateCancellationDto) {
    return this.cancellationService.create(dto);
  }

  @Get()
  findAll(@Query() dto: CancelPaginationDto) {
    return this.cancellationService.findAll(dto);
  }

  @Get('total-order-refund-amount/:orderId')
  totalRefundAmount(@Param('orderId') orderId: string) {
    return this.cancellationService.totalRefundAmount(+orderId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.cancellationService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateCancellationDto: UpdateCancellationDto,
  ) {
    return this.cancellationService.update(+id, updateCancellationDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.cancellationService.remove(+id);
  }
}
