import { Injectable } from '@nestjs/common';
import { Client } from 'basic-ftp';
import { Readable } from 'stream';

@Injectable()
export class FtpService {
  ftpConfig: any = {
    host: process.env.FTP_HOST,
    user: process.env.FTP_USER,
    password: process.env.FTP_PASSWORD,
    secure: true,
    secureOptions: {
      rejectUnauthorized: false,
    },
  };
  baseFolder: string = 'storage';

  /**
   * Uploads a file to the FTP server using a Buffer.
   * @param fileBuffer The file content as a Buffer.
   * @param fileName The name of the file to be saved on the FTP server.
   */
  async uploadFile(fileBuffer: Buffer, fileName: string): Promise<void> {
    const client = new Client();

    try {
      await client.access(this.ftpConfig);

      // Convert the buffer to a readable stream
      const fileStream = this.bufferToStream(fileBuffer);

      const directory = `/${this.baseFolder}/`;
      // Ensure the directory exists, if not, create it
      await client.ensureDir(directory);

      console.log('file name', `${directory}${fileName}`);

      // Use the readable stream to upload the file
      await client.uploadFrom(fileStream, `${directory}${fileName}`);
      console.log(`File "${fileName}" uploaded successfully`);
    } catch (error) {
      console.error('FTP upload error:', error);
      throw new Error('Failed to upload file to FTP server');
    } finally {
      client.close();
    }
  }

  /**
   * Converts a Buffer to a Readable Stream.
   * @param buffer The buffer to be converted to a stream.
   */
  private bufferToStream(buffer: Buffer): Readable {
    const stream = new Readable();
    stream.push(buffer);
    stream.push(null); // Signal end of the stream
    return stream;
  }

  /**
   * Deletes a file from the FTP server.
   * @param fileName The name of the file to be deleted from the FTP server.
   */
  async deleteFile(folderName: string, fileName: string): Promise<void> {
    const client = new Client();

    try {
      await client.access(this.ftpConfig);
      const directory = `/${this.baseFolder}/${folderName}/`;
      // Ensure the directory exists, if not, create it
      await client.ensureDir(directory);
      await client.remove(`${directory}/${fileName}`);
      console.log(`File "${fileName}" deleted successfully`);
    } catch (error) {
      console.error('FTP delete error:', error);
      throw new Error('Failed to delete file from FTP server');
    } finally {
      client.close();
    }
  }
  /**
   * delete the files from the FTP server.
   * @param fileName The name of the file to be deleted from the FTP server.
   */
  async deleteFileIfExist(folderName: string, fileName: string): Promise<void> {
    const client = new Client();
    await client.access(this.ftpConfig);
    try {
      const directory = `/${this.baseFolder}/${folderName}/`;
      // Ensure the directory exists, if not, create it
      await client.ensureDir(directory);

      /***:- Check if the old file exists on the FTP server  -:***/
      // const files = await client.list(`${directory}`);
      // const oldFileExists = files.some((f) => f.name === fileName);

      //const files = await this.fileList(folderName); //client.list(`${directory}`);

      const oldFileExists = await this.getFileByName(folderName, fileName);
      console.log('oldFileExists', oldFileExists);

      /***:-  Delete the old file only if it exists  -:***/
      if (oldFileExists) {
        await this.deleteFile(folderName, fileName);
        // await this.deleteFile(fileName);
      }
    } catch (error) {
      console.error('FTP delete error:', error);
      throw new Error('Failed to delete file from FTP server');
    } finally {
      client.close();
    }
  }
  /**
   * get all files from the FTP server.
   * @param fileName The name of the file to be deleted from the FTP server.
   */
  async fileList(folderName: string): Promise<any> {
    const client = new Client();
    await client.access(this.ftpConfig);
    try {
      const directory = `/${this.baseFolder}/${folderName}/`;
      // Ensure the directory exists, if not, create it
      await client.ensureDir(directory);

      /***:- Check if the old file exists on the FTP server  -:***/
      const files = await client.list(`${directory}`);
      console.log('files', files);

      return files;
    } catch (error) {
      console.error('FTP delete error:', error);
      throw new Error('Failed to delete file from FTP server');
    } finally {
      client.close();
    }
  }

  async getFileByName(folderName: string, fileName: string): Promise<any> {
    try {
      const files = await this.fileList(folderName);
      const oldFileExists = await files.some((f) => f.name === fileName);

      /***:-  file by name  -:***/
      if (oldFileExists) {
        return oldFileExists;
      } else {
        return false;
      }
    } catch (error) {
      console.error('FTP delete error:', error);
      throw new Error('Failed to delete file from FTP server');
    }
  }
}
