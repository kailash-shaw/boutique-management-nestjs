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

import { CreateGstClassDto, UpdateGstClassDto } from './dto';

import { GstClassService } from './gst-class.service';

import { AuthGuard } from 'src/auth/auth.guard';

@UseGuards(AuthGuard)
@Controller('gst-class')
export class GstClassController {
  constructor(private readonly gstClassService: GstClassService) {}

  @Post()
  create(@Body() createClientTypeDto: CreateGstClassDto) {
    return this.gstClassService.create(createClientTypeDto);
  }

  @Get()
  findAll(@Query('status') status?: number) {
    return this.gstClassService.findAll(status);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.gstClassService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateClientTypeDto: UpdateGstClassDto,
  ) {
    return this.gstClassService.update(+id, updateClientTypeDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.gstClassService.remove(+id);
  }
}
