import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UserService } from '../user/user.service';
import { JwtService } from '@nestjs/jwt';
import { createHash } from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
  ) {}

  async signIn(
    email: string,
    password: string,
  ): Promise<{ access_token: string; userRole: object }> {
    // { access_token: string }
    const newPassword = createHash('md5').update(password).digest('hex');
    const user = await this.userService.findByEmailPassword(email, newPassword);

    if (user?.email !== email) {
      throw new UnauthorizedException();
    }
    const userRoleId = user.userRole;

    let userRole = [];
    const userRoleDetails = await this.userService.getUserRole(user.id);
    if (userRoleDetails) {
      userRole = userRoleDetails.userRole;
    }

    const payload = {
      userId: user.id,
      userName: `${user.first_name}`,
      companyId: user.company_id,
    };
    return {
      access_token: await this.jwtService.signAsync(payload),
      userRole,
    };
  }
}
