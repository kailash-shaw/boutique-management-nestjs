import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { UserService } from './user.service';
import { AuthGuard } from 'src/auth/auth.guard';
import {
  UserDto,
  ChangePasswordDto,
  ForgetPasswordDto,
  UserPaginationDto,
} from './dto';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @UseGuards(AuthGuard)
  @Get('get-user-info')
  async getUserInfo(@Req() request: Request) {
    return this.userService.getUserInfo(request);
  }

  @UseGuards(AuthGuard)
  @Post('edit-profile')
  editProfile(@Req() request: Request, @Body() dto: UserDto) {
    return this.userService.editProfile(request, dto);
  }

  @UseGuards(AuthGuard)
  @Post('change-password')
  changePassword(@Req() request: Request, @Body() dto: ChangePasswordDto) {
    return this.userService.changePassword(request, dto);
  }

  @UseGuards(AuthGuard)
  @Get('')
  findAll(@Query() userPagination: UserPaginationDto) {
    return this.userService.findAll(userPagination);
  }

  @UseGuards(AuthGuard)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.userService.findOne(+id);
  }

  @UseGuards(AuthGuard)
  @Post()
  createUser(@Body() userDto: UserDto) {
    return this.userService.createUser(userDto);
  }

  @Patch(':id')
  updateUser(@Param('id') id: string, @Body() dto: UserDto) {
    return this.userService.updateUser(+id, dto);
  }

  @Delete(':id')
  deleteUser(@Param('id') id: string) {
    return this.userService.deleteUser(+id);
  }

  // @UseGuards(AuthGuard)
  // @Post('reset-password')
  // resetPassword(dto: ChangePasswordDto) {
  //   return this.userService.resetPassword(dto);
  // }

  @Post('forget-password')
  forgetPassword(@Body() dto: ForgetPasswordDto) {
    console.log('dto', dto);
    return this.userService.forgetPassword(dto);
  }
}
