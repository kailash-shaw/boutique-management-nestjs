import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { createHash } from 'crypto';
import { JwtService } from '@nestjs/jwt';
import { User } from './user.entity';
import { ResetPassword } from './reset-password.entity';
import {
  UserDto,
  ChangePasswordDto,
  ForgetPasswordDto,
  UserPaginationDto,
} from './dto';
import { PaginatedDto } from '../common/dto';

import { MailService } from '../common/mail/mail.service';
import { ConfigService } from '@nestjs/config';

import * as nodemailer from 'nodemailer';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(ResetPassword)
    private resetPasswordRepository: Repository<ResetPassword>,
    private jwtService: JwtService,
    private config: ConfigService,
    private mailService: MailService,
  ) {}

  findOne(id: number): Promise<User> {
    return this.userRepository.findOne({
      where: { id },
      relations: ['order'],
    });
  }

  findByEmailPassword(email: string, password: string): Promise<User> {
    return this.userRepository.findOne({
      where: { email, password },
    });
  }

  getUserRole(userId: number): Promise<User> {
    /*
    return this.userRepository.findOne({
      relations: [
        'userRole',
        'userRole.userRole',
        'userRole.userRole.role_modules',
        'userRole.userRole.role_modules.modules',
      ],
      where: { id: userId, },
    });
    */
    return this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.userRole', 'userRole')
      .leftJoinAndSelect('userRole.userRole', 'nestedUserRole')
      .leftJoinAndSelect('nestedUserRole.role_modules', 'roleModules')
      .leftJoinAndSelect('roleModules.modules', 'modules')
      .where('user.id = :userId', { userId })
      .andWhere('userRole.status = :status', { status: '1' })
      .andWhere('nestedUserRole.status = :status', { status: '1' })
      .andWhere('roleModules.status = :status', { status: '1' })
      .andWhere('modules.status = :status', { status: '1' })
      .orWhereInIds(['modules.parent_id', 'modules.parent_id'])
      .getOne();
  }

  /***:- profile  -:***/
  async getUserInfo(userInfo: any): Promise<User> {
    const id = await userInfo.user.userId;

    /***:- checking duplicate email  -:***/
    const user = await this.findOne(id);
    if (!user) {
      throw new BadRequestException('Invalid user.');
    }
    //const info: any = await this.findOne(id);
    delete user.password;
    delete user.id;
    return user;
  }

  /***:- profile  -:***/
  async editProfile(userInfo: any, dto: UserDto): Promise<User> {
    const id = await userInfo.user.userId;

    /***:- checking duplicate email  -:***/
    const user = await this.userRepository.findOne({
      where: { id: Not(id), email: dto.email },
    });
    if (user) {
      throw new BadRequestException('This email id already exists.');
    }

    /***:- update user profile  -:***/
    await this.userRepository.update(id, dto);

    return await this.findOne(id);
  }

  /***:- change password  -:***/
  async changePassword(
    userInfo: any,
    dto: ChangePasswordDto,
  ): Promise<{ access_token: string }> {
    const id = await userInfo.user.userId;
    /***:- check existing user  -:***/
    const password = createHash('md5').update(dto.oldPassword).digest('hex');

    const user = await this.userRepository.findOne({ where: { id, password } });
    if (user?.id !== id) {
      throw new UnauthorizedException();
    }

    /***:- make hash password  -:***/
    const newPassword = createHash('md5').update(dto.password).digest('hex');

    /***:- update user password  -:***/
    await this.userRepository.update(id, {
      password: newPassword,
    });

    const payload = {
      userId: user.id,
      userName: `${user.first_name}`,
      companyId: user.company_id,
    };

    /***:- return hash payload  -:***/
    return {
      access_token: await this.jwtService.signAsync(payload),
    };
  }

  /***:- change password  -:***/
  async forgetPassword(dto: ForgetPasswordDto): Promise<any> {
    /***:- checking duplicate email  -:***/
    console.log('dto.email', dto.email);

    const userInfo = await this.userRepository.findOne({
      where: { email: dto.email },
    });
    if (!userInfo) {
      throw new BadRequestException('Invalid user.');
    }
    const token = userInfo.email;
    const resetPass = this.resetPasswordRepository.create({
      user_id: userInfo.id,
      email: userInfo.email,
      token: token,
    });

    await this.resetPasswordRepository.save(resetPass);

    const url = `${this.config.get('BASE_URL')}/reset-password/${token}`;
    const data = {
      to: userInfo.email,
      from: this.config.get('MAIL_FROM'),
      subject: 'Forgot Password',
      template: './forgot-password',
      context: {
        name: `${userInfo.first_name} ${userInfo.last_name}`,
        url,
      },
    };

    /* const transporter = nodemailer.createTransport({
      service: this.config.get('MAIL_HOST'),
      auth: {
        user: this.config.get('MAIL_USER'),
        pass: this.config.get('MAIL_PASSWORD'),
      },
    });

    const mailOptions = {
      from: this.config.get('MAIL_FROM'),
      to: userInfo.email,
      subject: 'Sending Email using Node.js',
      text: 'That was easy!',
    };

    transporter.sendMail(mailOptions, function (error, info) {
      if (error) {
        console.log(error);
      } else {
        console.log('Email sent: ' + info.response);
      }
    });*/
    await this.mailService.sendMail(data);
    return 'Reset password mail send successfully.';
  }

  /***:- change password  -:***/
  async resetPassword(dto: ChangePasswordDto): Promise<any> {
    // const id = await userInfo.user.userId;
    // /***:- check existing user  -:***/
    // const password = createHash('md5').update(dto.oldPassword).digest('hex');
    // const user = await this.userRepository.findOne({ where: { id, password } });
    // if (user?.id !== id) {
    //   throw new UnauthorizedException();
    // }
    // /***:- make hash password  -:***/
    // const newPassword = createHash('md5').update(dto.password).digest('hex');
    // /***:- update user password  -:***/
    // await this.userRepository.update(id, {
    //   password: newPassword,
    // });
    // const payload = {
    //   userId: user.id,
    //   userName: `${user.first_name}`,
    //   companyId: user.company_id,
    // };
    // /***:- return hash payload  -:***/
    // return {
    //   access_token: await this.jwtService.signAsync(payload),
    // };
  }

  /***:- user management section -:***/
  async findAll(
    userPagination: UserPaginationDto,
  ): Promise<PaginatedDto<User>> {
    const {
      page,
      limit,
      sort,
      sortDirection,
      search,
      company_id,
      email,
      name,
      primary_ph_no,
      user_type,
      status,
    } = userPagination;

    const queryBuilder = this.userRepository
      .createQueryBuilder('users')
      .leftJoinAndSelect('users.order', 'order')
      .take(limit)
      .skip((page - 1) * limit);

    // queryBuilder.where(`users.id != 1`);
    /***:- Searching with OR condition  -:***/
    if (search) {
      queryBuilder.where(
        `(CONCAT(users.first_name,' ',users.last_name) LIKE :search ) OR users.email LIKE :search OR users.primary_ph_no LIKE :search `,
        { search: `%${search}%` },
      );
    }

    if (name) {
      queryBuilder.andWhere(
        ` (CONCAT(users.first_name,' ',users.last_name) LIKE :name )`,
        { name: `%${name}%` },
      );
    }
    if (email) {
      queryBuilder.andWhere(`  users.email LIKE :email`, {
        email: `%${email}%`,
      });
    }
    if (primary_ph_no) {
      queryBuilder.andWhere(`  users.primary_ph_no LIKE :primary_ph_no `, {
        primary_ph_no: `%${primary_ph_no}%`,
      });
    }

    /***:- Filter by Client Type  -:***/
    if (company_id) {
      queryBuilder.andWhere(' users.company_id = :company_id', {
        company_id,
      });
    }
    if (user_type) {
      queryBuilder.andWhere(' users.user_type = :user_type', {
        user_type,
      });
    }

    if (status == 0 || status == 1) {
      queryBuilder.andWhere(' users.status = :status', {
        status,
      });
    } else {
      queryBuilder.andWhere(' users.status != :status', {
        status: 3,
      });
    }

    /***:- Sorting  -:***/
    if (sort) {
      const direction: any = sortDirection
        ? sortDirection.toUpperCase()
        : 'ASC'; // Default to ascending
      queryBuilder.orderBy(`users.${sort}`, direction);
    }
    // console.log('queryBuilder', queryBuilder);

    /***:- Execute the query and get data  -:***/
    const [data, itemCount] = await queryBuilder.getManyAndCount();

    // Return PaginatedDto
    return new PaginatedDto(data, page, limit, itemCount);
  }

  async createUser(dto: UserDto): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { email: dto.email },
    });
    if (user) {
      throw new BadRequestException('This email id already exists.');
    }
    if (dto.password) {
      dto.password = createHash('md5').update(dto.password).digest('hex');
    }
    const userRep = this.userRepository.create(dto);
    return await this.userRepository.save(userRep);
  }

  /***:- update user  -:***/
  async updateUser(id: any, dto: UserDto): Promise<User> {
    /***:- checking duplicate email  -:***/
    const user = await this.userRepository.findOne({
      where: { id: Not(id), email: dto.email },
    });
    if (user) {
      throw new BadRequestException('This email id already exists.');
    }

    if (dto.password) {
      dto.password = createHash('md5').update(dto.password).digest('hex');
    }

    /***:- update user profile  -:***/
    await this.userRepository.update(id, dto);

    return await this.findOne(id);
  }

  async deleteUser(id: number): Promise<void> {
    /***:- checking duplicate email  -:***/
    const user = await this.userRepository.findOne({
      where: { id },
    });
    if (!user) {
      throw new BadRequestException('Client Contact not found.');
    }
    await this.userRepository.delete(id);
  }
}
