import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { RoleModuleService } from './role-module.service';
import { CreateRoleModuleDto, UpdateRoleModuleDto, UserRoleDto } from './dto';

@Controller('role-module')
export class RoleModuleController {
  constructor(private readonly roleModuleService: RoleModuleService) {}

  @Post()
  create(@Body() createRoleModuleDto: [CreateRoleModuleDto]) {
    return this.roleModuleService.create(createRoleModuleDto);
  }

  @Get()
  findAll(@Query() param?: any) {
    return this.roleModuleService.findAll(param);
  }

  @Post('user-role-assign')
  createUserRole(@Body() dto: [UserRoleDto]) {
    console.log(dto);

    return this.roleModuleService.createUserRole(dto);
  }

  @Get('user-role-assign')
  userRoleList(@Query() param?: any) {
    return this.roleModuleService.userRoleList(param);
  }
}
