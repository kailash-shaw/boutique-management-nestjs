import { Module } from '@nestjs/common';
import { RoleModuleService } from './role-module.service';
import { RoleModuleController } from './role-module.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RoleModuleEntity } from './entities/role-module.entity';
import { UserRoleEntity } from './entities/user-role.entity';

@Module({
  imports: [TypeOrmModule.forFeature([RoleModuleEntity, UserRoleEntity])],
  controllers: [RoleModuleController],
  providers: [RoleModuleService],
})
export class RoleModuleModule {}
