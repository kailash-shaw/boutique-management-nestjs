import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { DeductionReasonService } from './deduction-reason.service';
import { CreateDeductionReasonDto, UpdateDeductionReasonDto } from './dto';
import { AuthGuard } from '../auth/auth.guard';

@UseGuards(AuthGuard)
@Controller('deduction-reason')
export class DeductionReasonController {
  constructor(
    private readonly deductionReasonService: DeductionReasonService,
  ) {}

  @Post()
  create(@Body() createDeductionReasonDto: CreateDeductionReasonDto) {
    return this.deductionReasonService.create(createDeductionReasonDto);
  }

  @Get()
  findAll() {
    return this.deductionReasonService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.deductionReasonService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateDeductionReasonDto: UpdateDeductionReasonDto,
  ) {
    return this.deductionReasonService.update(+id, updateDeductionReasonDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.deductionReasonService.remove(+id);
  }
}
