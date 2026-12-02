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
import { ClientTypeService } from './client-type.service';
import { CreateClientTypeDto, UpdateClientTypeDto } from './dto';
import { AuthGuard } from 'src/auth/auth.guard';

@UseGuards(AuthGuard)
@Controller('client-type')
export class ClientTypeController {
  constructor(private readonly clientTypeService: ClientTypeService) {}

  @Post()
  create(@Body() createClientTypeDto: CreateClientTypeDto) {
    return this.clientTypeService.create(createClientTypeDto);
  }

  @Get()
  findAll(@Query('status') status?: number) {
    return this.clientTypeService.findAll(status);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.clientTypeService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateClientTypeDto: UpdateClientTypeDto,
  ) {
    return this.clientTypeService.update(+id, updateClientTypeDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.clientTypeService.remove(+id);
  }
}
