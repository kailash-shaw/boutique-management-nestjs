import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VendorController } from './vendor.controller';
import { VendorService } from './vendor.service';
import { Vendor } from './entities/vendor.entity';
import { VendorTypeRel } from './entities/vendor-type-rel.entity';
import { VendorContact } from './entities/vendor-contact.entiy';
import { VendorCategoryServ } from './entities/vendor-category-serv.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Vendor,
      VendorTypeRel,
      VendorContact,
      VendorCategoryServ,
    ]),
  ],
  controllers: [VendorController],
  providers: [VendorService],
})
export class VendorModule {}
