import { Module } from '@nestjs/common';
import { FtpService } from './ftp.service'; // Adjust the path as necessary

@Module({
  providers: [FtpService],
  exports: [FtpService], // Export the FtpService to make it available to other modules
})
export class FtpModule {}
