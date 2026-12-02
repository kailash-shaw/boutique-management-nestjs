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
import { AuthGuard } from 'src/auth/auth.guard';
import { VendorService } from './vendor.service';
import {
  VendorDto,
  CreateVendorDto,
  UpdateVendorDto,
  VendorContactDto,
  VendorPaginationDto,
} from './dto';

@UseGuards(AuthGuard)
@Controller('vendor')
export class VendorController {
  constructor(private readonly vendorService: VendorService) {}

  @Get()
  findAll(@Query() vendorPaginationDto: VendorPaginationDto) {
    return this.vendorService.findAll(vendorPaginationDto);
  }

  @Get(':id')
  findOne(@Param('id') id: number) {
    return this.vendorService.findOne(id);
  }

  @Post('/contact')
  createVendorContacts(@Body() dto: VendorContactDto) {
    return this.vendorService.createVendorContact(dto);
  }

  @Post()
  create(@Body() dto: CreateVendorDto) {
    return this.vendorService.create(dto);
  }

  @Patch(':id')
  update(@Param('id') id: number, @Body() dto: UpdateVendorDto) {
    return this.vendorService.update(id, dto);
  }
}
