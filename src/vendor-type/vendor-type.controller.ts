import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import { AuthGuard } from 'src/auth/auth.guard';
import { VendorTypeService } from './vendor-type.service';
import { VendorTypeDto } from './dto';

@UseGuards(AuthGuard)
@Controller('vendor-type')
export class VendorTypeController {
  constructor(private readonly vendorTypeService: VendorTypeService) {}

  @Get('/drop-down')
  dropDownList() {
    return this.vendorTypeService.findAll(1);
  }

  @Get()
  findAll(@Query() userPagination: any) {
    return this.vendorTypeService.findAll(userPagination);
  }

  @Get(':id')
  findOne(@Param('id') id: number) {
    return this.vendorTypeService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: number, @Body() dto: VendorTypeDto) {
    return this.vendorTypeService.update(id, dto);
  }
}
