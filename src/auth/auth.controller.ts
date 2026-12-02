import { Body, Controller, Post, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import {
    AuthDto,
  } from "./dto/auth.dto";

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @HttpCode(HttpStatus.OK)
  @Post('admin-login')
  signIn(@Body() dto: AuthDto) {
    return this.authService.signIn(dto.email, dto.password);
  }
}