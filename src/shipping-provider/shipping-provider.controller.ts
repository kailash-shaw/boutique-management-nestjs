import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ShippingProviderService } from './shipping-provider.service';
import {
  CreateShippingProviderDto,
  UpdateShippingProviderDto,
  ShippingProviderPaginationDto,
} from './dto';
import { AuthGuard } from 'src/auth/auth.guard';

@UseGuards(AuthGuard)
@Controller('shipping-provider')
export class ShippingProviderController {
  constructor(
    private readonly shippingProviderService: ShippingProviderService,
  ) {}

  @Post()
  create(@Body() dto: CreateShippingProviderDto) {
    return this.shippingProviderService.create(dto);
  }

  @Get()
  findAll(@Query() pagination: ShippingProviderPaginationDto) {
    return this.shippingProviderService.findAll(pagination);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.shippingProviderService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateShippingProviderDto: UpdateShippingProviderDto,
  ) {
    return this.shippingProviderService.update(+id, updateShippingProviderDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.shippingProviderService.remove(+id);
  }
}
