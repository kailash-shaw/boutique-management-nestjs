import { Module } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
// import { CompanyModule } from './company/company.module';
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';
// import { CategoryModule } from './category/category.module';

import { CompanyModule } from './company/company.module';
import { CategoryModule } from './category/category.module';
import { VendorTypeModule } from './vendor-type/vendor-type.module';
import { PaymentMethodModule } from './payment-method/payment-method.module';
import { VendorModule } from './vendor/vendor.module';
import { ClientModule } from './client/client.module';
import { ClientTypeModule } from './client-type/client-type.module';
import { ProductModule } from './product/product.module';
import { ProductMediaModule } from './product-media/product-media.module';
import { FtpService } from './common/services/ftp/ftp.service';
import { MulterModule } from '@nestjs/platform-express';
import { PaymentTermModule } from './payment-term/payment-term.module';
import { PaymentMethodProviderModule } from './payment-method-provider/payment-method-provider.module';
import { ShippingProviderModule } from './shipping-provider/shipping-provider.module';
import {
  NodeMailer,
  // WinstonLoggerConfig,
} from './common/config';
import {
  MailModule,
  // WinstonLoggerConfig,
} from './common/mail/mail.module';
import { OrderModule } from './order/order.module';
import { RoleModule } from './role/role.module';
import { ModuleModule } from './module/module.module';
import { RoleModuleModule } from './role-module/role-module.module';
import { OrderDeliveryModule } from './order-delivery/order-delivery.module';
import { OrderShipmentModule } from './order-shipment/order-shipment.module';
import { DeductionReasonModule } from './deduction-reason/deduction-reason.module';
import { PaymentModule } from './payment/payment.module';
import { SettingModule } from './setting/setting.module';
import { ProcurementModule } from './procurement/procurement.module';
import { ShopifyModule } from './shopify/shopify.module';
import { CollectionModule } from './collection/collection.module';
import { GstClassModule } from './gst-class/gst-class.module';
import { CancellationModule } from './cancellation/cancellation.module';
import { PoPaymentModule } from './po-payment/po-payment.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MulterModule.register({
      dest: './uploads', // Directory to temporarily store files
    }),
    ConfigModule.forRoot({
      envFilePath: '.env',
    }),
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DATABASE_Host,
      port: parseInt(process.env.DATABASE_PORT),
      username: process.env.DATABASE_USER,
      password: process.env.DATABASE_PASSWORD,
      database: process.env.DATABASE_NAME,
      charset: 'utf8mb4_unicode_ci',
      extra: {
        collation: 'utf8mb4_unicode_ci',
      },
      entities: [],
      synchronize: true,
      autoLoadEntities: true,
    }),
    NodeMailer,
    MailModule,
    UserModule,
    AuthModule,
    CompanyModule,
    CategoryModule,
    VendorTypeModule,
    PaymentMethodModule,
    VendorModule,
    ClientModule,
    ClientTypeModule,
    ProductModule,
    ProductMediaModule,
    PaymentTermModule,
    PaymentMethodProviderModule,
    ShippingProviderModule,
    OrderModule,
    RoleModule,
    ModuleModule,
    RoleModuleModule,
    OrderDeliveryModule,
    OrderShipmentModule,
    DeductionReasonModule,
    PaymentModule,
    SettingModule,
    ProcurementModule,
    ShopifyModule,
    CollectionModule,
    GstClassModule,
    CancellationModule,
    PoPaymentModule,
  ],
  controllers: [AppController],
  providers: [AppService, FtpService],
})
export class AppModule {}
