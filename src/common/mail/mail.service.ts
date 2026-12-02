import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { MailInterface } from '../interfaces';

@Injectable()
export class MailService {
  constructor(private mailerService: MailerService) {}

  async sendUserConfirmation(name: string, token: string): Promise<void> {
    const url = `example.com/auth/confirm?token=${token}`;
    const data = {
      to: 'kar99@yopmail.com',
      from: 'kailash@oaktreeconnect.co.uk',
      subject: 'Welcome to Nice App! Confirm your Email',
      template: './confirmation',
      context: {
        name: name,
        url,
      },
    };
    return await this.sendMail(data);
  }

  async sendMail(data: MailInterface): Promise<void> {
    try {
      return await this.mailerService.sendMail(data);
    } catch (error) {
      throw new Error(error);
    }
  }
}
