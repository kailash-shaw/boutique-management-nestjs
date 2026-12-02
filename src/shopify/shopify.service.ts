import { Injectable } from '@nestjs/common';
import { join } from 'path';
import { createWriteStream, appendFileSync, promises as fs } from 'fs';

@Injectable()
export class ShopifyService {
  async createLog(data: any): Promise<void> {
    const filePath = join(__dirname, '..', '..', 'storage/', `webhook.log`);

    const logData = {
      timestamp: new Date().toISOString(),
      level: 'info',
      data,
    };

    const logString = JSON.stringify(logData) + '\n';

    const writeStream = appendFileSync(filePath, logString);

    // writeStream.write(data);
    //writeStream.end();
  }
}
