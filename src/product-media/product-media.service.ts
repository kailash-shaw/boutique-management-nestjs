import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, Like, Repository } from 'typeorm';
import { PaginatedDto } from '../common/dto';

import {
  CreateProductMediaDto,
  UpdateProductMediaDto,
  ProductMediaPaginationDto,
} from './dto';
import { ProductMedia } from './entities/product-media.entity';
import { FtpService } from '../common/services/ftp/ftp.service'; // Adjust the path as necessary
import { createWriteStream, promises as fs } from 'fs';
import { join } from 'path';

@Injectable()
export class ProductMediaService {
  constructor(
    @InjectRepository(ProductMedia)
    private productMediaRepository: Repository<ProductMedia>,
    private ftpService: FtpService,
    @InjectDataSource() private dataSource: DataSource,
  ) {}

  async create(
    createProductMediaDto: CreateProductMediaDto,
    file: Express.Multer.File,
  ): Promise<ProductMedia> {
    const timestamp = Date.now();
    let fileName = null;
    // Upload file to FTP server
    if (file) {
      fileName = `${timestamp}_${file.originalname}`;

      /***:- upload file to ftp server  -:***/
      //this.ftpService.uploadFile(file.buffer, `product_media/${fileName}`);

      /***:- upload file to local storage  -:***/
      const filePath = join(
        __dirname,
        '..',
        '..',
        'storage/product_media',
        `${fileName}`,
      );
      const writeStream = createWriteStream(filePath);

      // Stream the file data to the specified location...
      writeStream.write(file.buffer);
      writeStream.end();
    }

    const productMedia = this.productMediaRepository.create({
      ...createProductMediaDto,
      file_name: fileName,
    });

    this.updateIsPrimary(createProductMediaDto);

    return this.productMediaRepository.save(productMedia);
  }

  async findAll(
    productMediaPaginationDto: ProductMediaPaginationDto,
  ): Promise<PaginatedDto<ProductMedia>> {
    const {
      page,
      limit,
      sort,
      sortDirection,
      prod_id,
      search,
      procurement_item_id,
      order_line_item_id,
      is_primary,
    } = productMediaPaginationDto;

    /***:- Construct query options  -:***/
    const options: any = {
      relations: ['product', 'orderLineItems', 'procurementItems'], // Load the ClientType relation
      take: limit,
      skip: (page - 1) * limit,
    };

    /***:- Searching  -:***/
    if (search) {
      options.where = [
        { media_type: Like(`%${search}%`) },
        { file_name: Like(`%${search}%`) },
      ];
    }

    /***:- Filter by Product Type  -:***/
    if (prod_id) {
      options.where = options.where || [];
      options.where.push({ prod_id });
    }
    if (order_line_item_id) {
      options.where = options.where || [];
      options.where.push({ order_line_item_id });
    }
    if (procurement_item_id) {
      options.where = options.where || [];
      options.where.push({ procurement_item_id });
    }
    if (is_primary) {
      options.where = options.where || [];
      options.where.push({ is_primary });
    }

    /***:- Sorting  -:***/
    if (sort) {
      options.order = {
        [sort]: sortDirection ? sortDirection.toUpperCase() : 'ASC',
      }; // Default to ascending order
    }
    // convert or to and
    if (options.where) {
      const whereArray = options.where;
      delete options.where;
      const whereObject = whereArray.reduce((acc, obj) => {
        return { ...acc, ...obj };
      }, {});
      options.where = whereObject;
    }

    /***:- Fetch data and total count  -:***/
    const [data, itemCount] =
      await this.productMediaRepository.findAndCount(options);

    /***:- Return PaginatedDto  -:***/
    return new PaginatedDto(data, page, limit, itemCount);
  }

  async findOne(id: number): Promise<ProductMedia> {
    try {
      const data: any = await this.productMediaRepository.findOne({
        where: { id },
        relations: ['product', 'orderLineItems', 'procurementItems'],
      });
      if (data.file_name) {
        data.file_name = `${process.env.STORAGE_URL}/product_media/${data.file_name}`;
      }
      return data;
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async update(
    id: number,
    updateProductMediaDto: UpdateProductMediaDto,
    file?: Express.Multer.File,
  ): Promise<UpdateProductMediaDto> {
    try {
      const existingMedia = await this.productMediaRepository.findOne({
        where: { id },
      });

      if (!existingMedia) {
        throw new NotFoundException('Product media not found');
      }

      const timestamp = Date.now();
      let fileName = existingMedia.file_name ? existingMedia.file_name : null;

      if (file) {
        try {
          /***:- delete existing file  -:***/
          //! don'nt delete it we will used it in future
          // this.ftpService.deleteFileIfExist('product_media', `${fileName}`);
          await this.deleteFileIfExists(fileName);
          /***:- new file name  -:***/
          fileName = `${timestamp}_${file.originalname}`;

          /***:- Upload new file  -:***/
          //! don'nt delete it we will used it in future
          //this.ftpService.uploadFile(file.buffer, `product_media/${fileName}`);

          const filePath = join(
            __dirname,
            '..',
            '..',
            'storage/product_media',
            `${fileName}`,
          );
          const writeStream = createWriteStream(filePath);

          // Stream the file data to the specified location
          writeStream.write(file.buffer);
          writeStream.end();

          updateProductMediaDto.file_name = fileName;
        } catch (error) {
          console.error('Error during FTP operations:', error);
        }
      }

      await this.updateIsPrimary(updateProductMediaDto, existingMedia);

      await this.productMediaRepository.update(id, updateProductMediaDto);

      return await this.findOne(id);
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async updateIsPrimary(dto: any, exData?: any): Promise<any> {
    try {
      if (dto.is_primary == 1) {
        let query = {};

        if (dto.order_line_item_id) {
          query = { order_line_item_id: dto.order_line_item_id };
        } else if (dto.prod_id) {
          query = { prod_id: dto.prod_id };
        } else {
          query = { procurement_item_id: dto.procurement_item_id };
        }

        /***:- make rest product in_active  -:***/
        await this.dataSource
          .createQueryBuilder()
          .update(ProductMedia)
          .set({ is_primary: 0 })
          .where(query)
          .execute();
      } else {
        /***:- make next product is_active  -:***/
        if (exData.is_primary) {
          const lastData = await this.getLatestMedia(dto, exData);

          if (lastData) {
            await this.dataSource
              .createQueryBuilder()
              .update(ProductMedia)
              .set({ is_primary: 1 })
              .where({ id: lastData.id })
              .execute();
          }
        }
      }
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async getLatestMedia(
    dto: any,
    exData: ProductMedia,
  ): Promise<ProductMedia | undefined> {
    try {
      const id = exData.id;

      const productMedia =
        this.productMediaRepository.createQueryBuilder('media');
      productMedia.where('media.id != :id', {
        id,
      });

      if (dto.order_line_item_id) {
        const order_line_item_id = dto.order_line_item_id;
        productMedia.andWhere(
          'media.order_line_item_id = :order_line_item_id',
          {
            order_line_item_id,
          },
        );
      } else if (dto.prod_id) {
        const prod_id = dto.prod_id;
        productMedia.andWhere('media.prod_id = :prod_id', {
          prod_id,
        });
      } else {
        const procurement_item_id = dto.procurement_item_id;
        productMedia.andWhere(
          'media.procurement_item_id = :procurement_item_id',
          {
            procurement_item_id,
          },
        );
      }

      return await productMedia.orderBy('media.id', 'DESC').getOne();
    } catch (error) {
      console.error('Error fetching latest media:', error);
      throw new Error('Unable to retrieve the latest media');
    }
  }

  // Function to delete a file if it exists
  async deleteFileIfExists(fileName: string): Promise<void> {
    try {
      const fullPath = join(
        __dirname,
        '..',
        '..',
        'storage/product_media',
        `${fileName}`,
      );

      // Check if the file exists
      try {
        await fs.access(fullPath);
        await fs.unlink(fullPath);
      } catch (err) {
        if (err.code === 'ENOENT') {
          console.log(`File ${fileName} does not exist.`);
        } else {
          throw err;
        }
      }
    } catch (error) {
      console.error('Error deleting the file:', error);
      throw new Error('Unable to delete the file');
    }
  }

  async remove(id: number): Promise<void> {
    const mediaToDelete = await this.productMediaRepository.findOne({
      where: { id },
    });

    if (!mediaToDelete) {
      throw new NotFoundException('Product media not found');
    }

    try {
      if (mediaToDelete.file_name) {
        /***:- delete existing file  -:***/
        this.ftpService.deleteFileIfExist(
          'product_media',
          `${mediaToDelete.file_name}`,
        );
      }
    } catch (error) {
      console.error('Error during FTP operations for deletion:', error);
    }

    await this.productMediaRepository.delete(id);
  }
}
