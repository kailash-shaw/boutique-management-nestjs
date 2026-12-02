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

import { ClientService } from './client.service';
import { CreateClientDto, UpdateClientDto, ClientPaginationDto } from './dto';

@UseGuards(AuthGuard)
@Controller('client')
export class ClientController {
  constructor(private readonly clientService: ClientService) {}

  @Post()
  create(@Body() createClientDto: CreateClientDto) {
    return this.clientService.create(createClientDto);
  }

  @Get()
  findAll(@Query() clientPagination: ClientPaginationDto) {
    // return this.clientService.findAll(clientPagination);
    return this.clientService.findAllByQueryBuilder(clientPagination);
  }

  @Get('state-list')
  stateList(@Query() params: any) {
    return this.clientService.stateList(params);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.clientService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateClientDto: UpdateClientDto) {
    return this.clientService.update(+id, updateClientDto);
  }

  @Delete('/contact/:id')
  removeContact(@Param('id') id: string) {
    return this.clientService.removeContact(+id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.clientService.remove(+id);
  }
}
