import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Any,
  Brackets,
  EntityManager,
  In,
  IsNull,
  Like,
  Not,
  Repository,
  SelectQueryBuilder,
} from 'typeorm';
import { Product } from './entities/product.entity';
import {
  CreateProductDto,
  UpdateProductDto,
  ProductPaginationDto,
} from './dto';

import { PaginatedDto } from '../common/dto';
import { Category } from '../category/entities/category.entity';
@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(Category)
    private categoryRepo: Repository<Category>,
    private readonly entityManager: EntityManager,
  ) {}

  create(createProductDto: CreateProductDto): Promise<Product> {
    const client = this.productRepository.create(createProductDto);

    return this.productRepository.save(client);
  }

  async runRawQuery(cat_id: number) {
    const rawQuery = ` SELECT id FROM categories WHERE 1 AND id = ${cat_id} Or parent_id = ${cat_id}
                        Or parent_id IN (SELECT id from categories where  parent_id=${cat_id}) `;
    const result = await this.entityManager.query(rawQuery);
    return result;
  }
  async productColProdIds(collection_id: number) {
    const rawQuery = ` SELECT product_id  FROM product_collections WHERE collection_id = ${collection_id}  `;
    const result = await this.entityManager.query(rawQuery);
    return result;
  }

  async findAll(
    productPagination: ProductPaginationDto,
  ): Promise<PaginatedDto<Product>> {
    const {
      page,
      limit,
      sort,
      sortDirection,
      search,
      cat_id,
      parent_id,
      status,
      p_title,
      sku,
      brand,
      collection_type,
      collection_id,
    } = productPagination;

    // Initialize the query builder for the Product entity
    const queryBuilder = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'subSubCategory')
      .leftJoinAndSelect('subSubCategory.parent', 'subCategory')
      .leftJoinAndSelect('subCategory.parent', 'parentCategory')
      .leftJoinAndSelect('product.productMedia', 'productMedia')
      .leftJoinAndSelect('product.productCollections', 'productCollections')
      .leftJoinAndSelect('productCollections.collections', 'collections')
      .leftJoinAndSelect('product.gstClass', 'gstClass');

    // Apply pagination
    queryBuilder.take(limit).skip((page - 1) * limit);

    // Apply sorting
    if (sort) {
      const val: any = sortDirection ? sortDirection.toUpperCase() : 'ASC';
      queryBuilder.orderBy(`product.${sort}`, val);
    }

    // Apply search filters
    // if (search) {
    //   queryBuilder.andWhere(
    //     new Brackets((qb) => {
    //       qb.where('product.p_title LIKE :search', { search: `%${search}%` })
    //         .orWhere('product.p_desc LIKE :search', { search: `%${search}%` })
    //         .orWhere('product.brand LIKE :search', { search: `%${search}%` });
    //     }),
    //   );
    // }

    // Additional filters for product title, brand, SKU, etc.
    if (p_title) {
      queryBuilder.andWhere('product.p_title LIKE :p_title', {
        p_title: `%${p_title}%`,
      });
    }
    if (brand) {
      queryBuilder.andWhere('product.brand LIKE :brand', {
        brand: `%${brand}%`,
      });
    }

    if (cat_id) {
      const catId = await this.runRawQuery(cat_id);
      const catIdArray = catId.map((a) => a.id);
      console.log('catIdArray', catIdArray);

      queryBuilder.andWhere('product.cat_id IN (:catIdArray)', {
        catIdArray,
      });
    }

    if (collection_type && collection_id) {
      if (collection_type === 'not') {
        /*queryBuilder.andWhere(
          ' ( collections.id not in (:collection_id) or collections.id IS NULL) ',

          {
            collection_id,
          },
        );*/
        const prodId = await this.productColProdIds(collection_id);
        let prodIdArray = prodId.map((a) => a.product_id);
        prodIdArray = prodIdArray.filter((a) => a);
        console.log('prodIdArray', prodIdArray);

        if (prodIdArray.length > 0) {
          queryBuilder.andWhere(
            ' productCollections.product_id not IN (:prodIdArray) and ( productCollections.collection_id not in (:collection_id) or productCollections.collection_id IS NULL) ',
            {
              collection_id,
              prodIdArray,
            },
          );
        } else {
          console.log(55555555);

          queryBuilder.andWhere(
            ' ( productCollections.collection_id not in (:collection_id) or productCollections.collection_id IS NULL) ',

            {
              collection_id,
            },
          );
        }
      } else if (collection_type === 'only') {
        queryBuilder.andWhere(' collections.id = :collection_id', {
          collection_id,
        });
      }
    }

    if (sku) {
      queryBuilder.andWhere('product.sku LIKE :sku', { sku: `%${sku}%` });
    }

    if (parent_id) {
      queryBuilder.andWhere('category.parent.id = :parent_id', { parent_id });
    }
    if (status) {
      queryBuilder.andWhere('product.status = :status', { status });
    } else {
      queryBuilder.andWhere('product.status != :status', { status: 3 });
    }

    // Fetch data and count
    const [data, itemCount] = await queryBuilder.getManyAndCount();

    // Return paginated response
    return new PaginatedDto(data, page, limit, itemCount);
  }

  async findOne(id: number): Promise<Product> {
    try {
      return await this.productRepository.findOneOrFail({
        where: { id },
        relations: [
          'category',
          'category.parent',
          'category.parent.parent',
          'category.subcategories',
          'category.subcategories.subcategories',
          'productMedia',
          'gstClass',
          'productCollections',
          'productCollections.collections',
        ],
      });
    } catch (error) {
      throw new BadRequestException(`Product not found.`);
    }
  }

  async update(
    id: number,
    updateCategoryDto: UpdateProductDto,
  ): Promise<Product> {
    await this.productRepository.update(id, updateCategoryDto);
    return this.findOne(id);
  }

  async updateProductLastOrder(
    id: number,
    total_order: number,
    last_order_date: Date,
  ) {
    try {
      await this.findOne(id);
      await this.productRepository.update(id, { total_order, last_order_date });
    } catch (e) {
      throw new BadRequestException(e);
    }
  }

  async remove(id: number): Promise<void> {
    try {
      await this.productRepository.update(id, {
        status: 3,
      });
    } catch (e) {
      throw new BadRequestException(e);
    }

    // await this.productRepository.delete(id);
  }
}
