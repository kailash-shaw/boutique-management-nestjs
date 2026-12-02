import { Module } from '@nestjs/common';
import { ShippingProviderService } from './shipping-provider.service';
import { ShippingProviderController } from './shipping-provider.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShippingProvider } from './entities/shipping-provider.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ShippingProvider])],
  controllers: [ShippingProviderController],
  providers: [ShippingProviderService],
})
export class ShippingProviderModule {}
