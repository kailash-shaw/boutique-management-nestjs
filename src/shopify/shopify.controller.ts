import { Controller, Post, Body } from '@nestjs/common';
import { ShopifyService } from './shopify.service';

@Controller('shopify')
export class ShopifyController {
  constructor(private readonly shopifyService: ShopifyService) {}
  @Post('webhook')
  create(@Body() data: any) {
    // console.log(data);
    // return this.productService.create(createProductDto);
    this.shopifyService.createLog(data);
  }
}
