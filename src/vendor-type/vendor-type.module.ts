import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VendorTypeController } from './vendor-type.controller';
import { VendorTypeService } from './vendor-type.service';
import { VendorType } from './entities/vendor-type.entity';

@Module({
  imports: [TypeOrmModule.forFeature([VendorType])],
  controllers: [VendorTypeController],
  providers: [VendorTypeService]
})
export class VendorTypeModule {}
