import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClientTypeService } from './client-type.service';
import { ClientTypeController } from './client-type.controller';
import { ClientType } from './entities/client-type.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ClientType])],
  controllers: [ClientTypeController],
  providers: [ClientTypeService],
})
export class ClientTypeModule {}
