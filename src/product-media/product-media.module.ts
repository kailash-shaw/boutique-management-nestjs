import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductMediaService } from './product-media.service';
import { ProductMediaController } from './product-media.controller';
import { ProductMedia } from './entities/product-media.entity';
import { FtpModule } from '../common/services/ftp/ftp.module'; // Adjust the path as necessary
@Module({
  imports: [TypeOrmModule.forFeature([ProductMedia]), FtpModule],
  controllers: [ProductMediaController],
  providers: [ProductMediaService],
  exports: [ProductMediaService],
})
export class ProductMediaModule {}
