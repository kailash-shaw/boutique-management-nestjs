import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { User } from './user.entity';
import { ResetPassword } from './reset-password.entity';

import { MailService } from '../common/mail/mail.service';

@Module({
  imports: [TypeOrmModule.forFeature([User, ResetPassword])],
  providers: [UserService, MailService],
  controllers: [UserController],
  exports: [UserService],
})
export class UserModule {}
