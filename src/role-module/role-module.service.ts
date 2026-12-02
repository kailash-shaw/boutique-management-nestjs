import { Injectable } from '@nestjs/common';
import {
  CreateRoleModuleDto,
  UpdateRoleModuleDto,
  RoleModulePaginationDto,
  UserRoleDto,
} from './dto';
import { RoleModuleEntity } from './entities/role-module.entity';
import { UserRoleEntity } from './entities/user-role.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaginatedDto } from '../common/dto';
@Injectable()
export class RoleModuleService {
  constructor(
    @InjectRepository(RoleModuleEntity)
    private repository: Repository<RoleModuleEntity>,
    @InjectRepository(UserRoleEntity)
    private repoUserRole: Repository<UserRoleEntity>,
  ) {}

  create(createRoleModuleDto: [CreateRoleModuleDto]) {
    if (createRoleModuleDto) {
      /***:- update contact  -:***/
      createRoleModuleDto.forEach(async (item) => {
        console.log('item', item.id);

        if (item.id) {
          const contact = await this.repository.findOne({
            where: { id: item.id },
          });
          console.log('contact', contact);

          /***:- update or create  -:***/
          if (contact) {
            await this.repository.update(contact.id, item);
          } else {
            const clientContact = this.repository.create(item);
            await this.repository.save(clientContact);
          }
        } else {
          const clientContact = this.repository.create(item);
          await this.repository.save(clientContact);
        }
      });
    }

    return this.findAll();
  }

  async findAll(param?: any): Promise<any> {
    /***:- Construct query options  -:***/
    const options: any = {
      relations: ['roles', 'modules'], // Load the ClientType relation
    };

    /***:- Filter by role id -:***/
    if (param) {
      if (param.role_id) {
        options.where = options.where || [];
        options.where.push({ role_id: param.role_id });
      }
      /***:- Filter by module id  -:***/
      if (param) {
        if (param.user_id) {
          options.where = options.where || [];
          options.where.push({ user_id: param.user_id });
        }
      }
    }

    return await this.repository.find(options);
  }

  createUserRole(createRoleModuleDto: [UserRoleDto]) {
    if (createRoleModuleDto) {
      /***:- update contact  -:***/
      createRoleModuleDto.forEach(async (item) => {
        console.log('item', item);

        if (item.id) {
          const contact = await this.repoUserRole.findOne({
            where: { id: item.id },
          });

          /***:- update or create  -:***/
          if (contact) {
            console.log('exit', item.id, item);
            // process.kill(5);
            await this.repoUserRole.update(item.id, item);
          } else {
            const clientContact = this.repoUserRole.create(item);
            await this.repoUserRole.save(clientContact);
          }
        } else {
          const clientContact = this.repoUserRole.create(item);
          await this.repoUserRole.save(clientContact);
        }
      });
    }

    return this.userRoleList();
  }

  async userRoleList(param?: any): Promise<any> {
    /***:- Construct query options  -:***/
    const options: any = {
      relations: ['userRole', 'users'], // Load the ClientType relation
    };

    if (param) {
      /***:- Filter by role id -:***/
      if (param.role_id) {
        options.where = options.where || [];
        options.where.push({ role_id: param.role_id });
      }
      /***:- Filter by module id  -:***/
      if (param) {
        if (param.user_id) {
          options.where = options.where || [];
          options.where.push({ user_id: param.user_id });
        }
      }
    }

    return await this.repoUserRole.find(options);
  }
}
