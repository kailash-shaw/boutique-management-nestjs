import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Between,
  LessThan,
  LessThanOrEqual,
  MoreThan,
  MoreThanOrEqual,
  Not,
  Repository,
} from 'typeorm';
import { ProductService } from '../product/product.service';
import { Collection, ProductCollection } from './entities';
import {
  CreateCollectionDto,
  UpdateCollectionDto,
  ProductCollectionDto,
  CollectionMultiProductDto,
} from './dto';
import { helper } from '../common/helpers';
@Injectable()
export class CollectionService {
  constructor(
    @InjectRepository(Collection)
    private collectionRepo: Repository<Collection>,
    @InjectRepository(ProductCollection)
    private prodCollectionRepo: Repository<ProductCollection>,
    private productService: ProductService,
    private helper: helper,
  ) {}

  findAll5(params: any): Promise<Collection[]> {
    const query: any = {};

    console.log('params', params);

    const options: any = {
      order: {
        id: 'desc',
      },
      where: [], // Ensure the where clause is an array
    };

    // Apply status condition if it exists
    if (params.status) {
      if (params.status == 1) {
        options.where.push({
          status: 1,
        });
      }
    }

    // Apply count condition if it exists
    if (params.count) {
      if (params.count == 1) {
        options.where.push({
          total_prod_count: MoreThanOrEqual(params.count),
        });
      }
    }

    // Apply date condition using the currentDate from the helper
    const currentDate = this.helper.getFinancialYearRange().currentDate;
    console.log(currentDate);
    options.where.push({
      // start_date: Between(currentDate, currentDate),
      start_date: MoreThan(currentDate), // start_date > currentDate
      end_date: LessThan(currentDate), // end_date < currentDate
    });

    // convert or to and
    if (options.where) {
      const whereArray = options.where;
      delete options.where;
      const whereObject = whereArray.reduce((acc, obj) => {
        return { ...acc, ...obj };
      }, {});
      options.where = whereObject;
    }

    // Fetch collections from the repository with the specified options
    return this.collectionRepo.find(options);
  }

  findAll(params: any): Promise<Collection[]> {
    const queryBuilder = this.collectionRepo.createQueryBuilder('collection');

    console.log('params', params);

    // Apply status condition if it exists
    if (params.status) {
      if (params.status == 1) {
        queryBuilder.andWhere(' collection.status = :status', { status: 1 });
      }
    }

    // Apply count condition if it exists
    if (params.count) {
      if (params.count == 1) {
        queryBuilder.andWhere(' collection.total_prod_count >= :count', {
          count: params.count,
        });
      }
    }

    // Get current date (without time) as string 'YYYY-MM-DD'
    let currentDate: any = this.helper.getFinancialYearRange().currentDate;
    if (typeof currentDate === 'string') {
      currentDate = new Date(currentDate);
    }
    const currentDateString = currentDate.toISOString().split('T')[0]; // Format: 'YYYY-MM-DD'

    // Add conditions for start_date > currentDate and end_date < currentDate
    if (params.valid) {
      if (params.valid == 'valid') {
        /*queryBuilder.andWhere(' collection.start_date <= :currentDate', {
          currentDate: currentDateString,
        });*/
        queryBuilder.andWhere(
          ' collection.end_date >= :currentDate or collection.end_date is null',
          {
            currentDate: currentDateString,
          },
        );
      }
    }

    queryBuilder.orderBy(' collection.id', 'DESC');

    // Execute the query and return the results
    return queryBuilder.getMany();
  }

  async findOne_bkp(id: number): Promise<Collection> {
    try {
      return await this.collectionRepo.findOneOrFail({
        where: { id },
        relations: [
          'productCollections.products',
          'productCollections.products.productMedia',
        ],
      });
    } catch (error) {
      throw new BadRequestException(`Collection not found.`);
    }
  }

  async findOne(id: number): Promise<Collection> {
    try {
      const queryBuilder = this.collectionRepo
        .createQueryBuilder('collection')
        .leftJoinAndSelect('collection.productCollections', 'productCollection')
        .leftJoinAndSelect(
          'productCollection.products',
          'product',
          'product.status = :status',
          { status: 1 },
        ) // Filter products by status
        .leftJoinAndSelect('product.productMedia', 'productMedia')
        .where('collection.id = :id', { id });

      // Fetch the collection, which will include only the products with status = 1
      const data = await queryBuilder.getOne();

      if (!data) {
        throw new BadRequestException('Collection not found.');
      }

      return data;
    } catch (error) {
      throw new BadRequestException(
        'Collection not found or an error occurred.',
      );
    }
  }

  async create(dto: CreateCollectionDto): Promise<Collection> {
    const exData = await this.collectionRepo.findOne({
      where: { collection_name: dto.collection_name },
    });
    if (exData) {
      throw new BadRequestException('Collection name already exists.');
    }
    const company = this.collectionRepo.create(dto);
    return this.collectionRepo.save(company);
  }

  async productCollection(dto: ProductCollectionDto): Promise<any> {
    if (dto.prod_id) {
      /***:- check the existing product  -:***/
      await this.productService.findOne(dto.prod_id);

      /***:- remove the previous data  -:***/
      await this.prodCollectionRepo.delete({
        product_id: dto.prod_id,
      });

      /***:- create data array  -:***/
      const productCollection: any = [];
      if (dto.productCollections) {
        for (let index = 0; index < dto.productCollections.length; index++) {
          const element = dto.productCollections[index];
          productCollection.push({
            collection_id: element,
            product_id: dto.prod_id,
          });
        }
      }

      /***:- insert the bulk data  -:***/
      const queryBuilder = this.prodCollectionRepo.createQueryBuilder();

      return await queryBuilder
        .insert()
        .into(ProductCollection)
        .values(productCollection)
        .execute();
    }
  }

  async collectionMultiProduct(dto: [CollectionMultiProductDto]): Promise<any> {
    try {
      const proData = [];
      if (dto.length > 0) {
        let collection_id: number = 0;
        for (let index = 0; index < dto.length; index++) {
          const element = dto[index];
          collection_id = element.collection_id;
          await this.productService.findOne(element.product_id);
          await this.findOne(element.collection_id);
          /***:- update or create  -:***/
          if (element.id) {
            await this.prodCollectionRepo.update(element.id, element);
          } else {
            const clientContact = this.prodCollectionRepo.create(element);
            await this.prodCollectionRepo.save(clientContact);
          }
        }

        /***:- update the total count  -:***/
        await this.updateCollProdCount(collection_id);
        return await this.prodCollectionList(collection_id);
      }
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async prodCollectionList(
    collection_id: number,
  ): Promise<ProductCollection[]> {
    let proData = [];
    proData = await this.prodCollectionRepo.find({
      where: {
        collection_id: collection_id,
        products: {
          status: 1,
        },
      },
      relations: ['collections', 'products', 'products.productMedia'],
    });

    return proData;
  }

  async updateCollProdCount(collection_id: number) {
    return await this.prodCollectionRepo
      .count({
        relations: ['products'],
        where: {
          collection_id,
          products: { status: 1 },
        },
      })
      .then(async (coll) => {
        console.log('coll', coll);

        await this.collectionRepo.update(
          {
            id: collection_id,
          },
          {
            total_prod_count: coll,
          },
        );
      });
  }

  async removeMultiProduct(id: number): Promise<any> {
    try {
      await this.prodCollectionRepo.findOneOrFail({
        where: {
          id,
        },
      });
      /***:- remove the previous data  -:***/
      return await this.prodCollectionRepo.delete({
        id,
      });
    } catch (error) {
      throw new BadRequestException('Product collections not found.');
    }
  }

  async removeMultiCollections(
    collectionID: number,
    prodID: number,
  ): Promise<any> {
    try {
      await this.prodCollectionRepo.findOneOrFail({
        where: {
          collection_id: collectionID,
          product_id: prodID,
        },
      });
      /***:- remove the previous data  -:***/
      return await this.prodCollectionRepo
        .delete({
          collection_id: collectionID,
          product_id: prodID,
        })
        .then(async () => {
          await this.updateCollProdCount(collectionID);
          return this.prodCollectionList(collectionID);
        });
    } catch (error) {
      throw new BadRequestException('Product collections not found.');
    }
  }

  async update(id: number, dto: UpdateCollectionDto): Promise<Collection> {
    try {
      await this.findOne(id);

      const exData = await this.collectionRepo.findOne({
        where: { id: Not(id), collection_name: dto.collection_name },
      });
      if (exData) {
        throw new BadRequestException('Collection name already exists.');
      }

      await this.collectionRepo.update(id, dto);
      return this.findOne(id);
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async remove(id: number): Promise<any> {
    try {
      await this.findOne(id);
      return await this.collectionRepo.delete(id);
    } catch (error) {
      throw new BadRequestException(error);
    }
  }
}
