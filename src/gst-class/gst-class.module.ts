import { Module } from '@nestjs/common';
import { GstClassService } from './gst-class.service';
import { GstClassController } from './gst-class.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GstClass } from './entities/gst-class.entity';

@Module({
  imports: [TypeOrmModule.forFeature([GstClass])],
  controllers: [GstClassController],
  providers: [GstClassService],
})
export class GstClassModule {}
