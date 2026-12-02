import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository, Not, Like } from 'typeorm';
import { Category } from './entities/category.entity';
import { Product } from '../product/entities/product.entity';
import { CreateCategoryDto, UpdateCategoryDto } from './dto';

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) {}

  async vendorCategoryList(params: any): Promise<Category[]> {
    const categories = await this.categoryRepository.find({
      where: { type: '1' },
      order: {
        id: 'ASC',
      },
    });

    // Manually load subcategories for each category
    for (const category of categories) {
      category.subcategories = await this.categoryRepository.find({
        where: { parent_id: category.id },
      });

      // Optionally, load sub-subcategories for each subcategory
      for (const subcategory of category.subcategories) {
        subcategory.subcategories = await this.categoryRepository.find({
          where: { parent_id: subcategory.id },
        });
      }
    }

    return categories;
  }

  async findAll(params: any): Promise<Category[]> {
    const query: any = {
      where: {},
      relations: [
        'parent',
        'parent.parent',
        'subcategories',
        'subcategories.subcategories',
      ],
      order: {
        category_name: 'ASC',
      },
    };

    // Handle status filter
    if (params.status) {
      if (params.status === 'active') {
        query.where.status = 1; // Set status to active
      }
    }

    if (params.parent_type || params.parent_id) {
      if (params.parent_type == 'parent') {
        query.where.parent_id = IsNull();
      } else if (params.parent_type == 'subcategory') {
        query.where.parent_id = Not(IsNull());
      } else {
        if (params.parent_id) {
          query.where.parent_id =
            params.parent_id == 'null' ? IsNull() : params.parent_id;
        }
      }
    }

    if (params.type) {
      query.where.type = params.type;
    }

    /***:- like search  -:***/
    if (params.search) {
      query.where.category_name = Like(`%${params.search}%`);
    }

    const cat = await this.categoryRepository.find(query);
    return cat;
  }

  // Fetch all cities with their state and country names
  async getSubSubList(query: any): Promise<any[]> {
    const queryBuilder = this.categoryRepository
      .createQueryBuilder('cat')
      .leftJoinAndSelect('cat.parent', 'subcategory')
      .leftJoinAndSelect('subcategory.parent', 'category')

      .select([
        'cat.id as id',
        'cat.category_name AS category_name',
        'cat.parent_id AS parent_id',
        'cat.type AS type',
        'cat.status AS status',
        'subcategory.category_name AS subcategoryName',
        'subcategory.id AS subcategoryId',
        'category.category_name AS categoryName',
        'category.id AS categoryId',
      ]);

    if (query.type) {
      queryBuilder.andWhere('cat.type = :type', { type: query.type });
    }

    if (query.categoryId) {
      queryBuilder.andWhere('category.id = :categoryId', {
        categoryId: query.categoryId,
      });
    } else {
      queryBuilder.andWhere('category.id IS NOT NULL');
    }

    if (query.subcategoryId) {
      queryBuilder.andWhere('subcategory.id = :subcategoryId', {
        subcategoryId: query.subcategoryId,
      });
    } else {
      queryBuilder.andWhere('subcategory.id IS NOT NULL');
    }

    if (query.status) {
      queryBuilder.andWhere('cat.status = :status', { status: query.status });
    }
    return await queryBuilder.getRawMany();
  }

  async findOne(id: number): Promise<Category> {
    const cat = await this.categoryRepository.findOne({
      where: { id },
      relations: ['parent', 'subcategories'],
    });
    return cat;
  }

  async findSubCategory(id: number): Promise<any> {
    /*const data = this.categoryRepository
      .createQueryBuilder('categories')
      .leftJoinAndSelect(Category, 'parent', 'categories.parent_id = parent.id') // Self join on parent_id
      .select([
        'categories.id AS categoryId',
        'categories.category_name AS categoryName',
        'categories.parent_id AS parentId',
        'parent.category_name AS parentCategoryName',
        'parent.id AS parentCategoryId',
      ])
      .where({ id })
      .getRawMany();*/
    const data = this.categoryRepository.find({
      relations: ['parent', 'subcategories'],
    });

    return data;
  }

  async create(dto: CreateCategoryDto): Promise<Category> {
    /***:- category unique checking -:***/
    let msg = 'Category';
    const query = this.categoryRepository.createQueryBuilder('categories');
    query.andWhere('categories.category_name = :category_name', {
      category_name: dto.category_name,
    });

    /***:- subcategory unique checking -:***/
    if (dto.parent_id) {
      msg = 'Sub category';
      query.andWhere('categories.parent_id = :parent_id', {
        parent_id: dto.parent_id,
      });
    }

    const exCat = await query.getMany();
    console.log('exCat', exCat);

    if (exCat.length > 0) {
      throw new BadRequestException(`${msg} name already exists.`);
    }

    const category = this.categoryRepository.create(dto);
    return this.categoryRepository.save(category);
  }

  async update(id: number, dto: UpdateCategoryDto): Promise<Category> {
    /***:- category unique checking -:***/
    let msg = 'Category';
    const query = this.categoryRepository.createQueryBuilder('categories');
    query.andWhere('categories.id != :id', { id });
    query.andWhere('categories.category_name = :category_name', {
      category_name: dto.category_name,
    });

    /***:- subcategory unique checking -:***/
    if (dto.parent_id) {
      msg = 'Sub category';
      query.andWhere('categories.parent_id = :parent_id', {
        parent_id: dto.parent_id,
      });
    }

    const exCat = await query.getMany();
    console.log('exCat', exCat);

    if (exCat.length > 0) {
      throw new BadRequestException(`${msg} name already exists.`);
    }

    await this.categoryRepository.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const total_child_category = await this.categoryRepository.count({where:{parent_id: id}});
    const getCategory = await this.categoryRepository.findOne({where:{id: id}});
    if(getCategory != null ) {
      let category_type="category";
      if(getCategory.parent_id !=null ) {
        const getParentCategory = await this.categoryRepository.findOne({where:{id: getCategory.parent_id}});
        if(getParentCategory != null && getParentCategory.parent_id == null) {
          let category_type="sub sub category";
        } else {
          let category_type="sub category";
        }
        
      }
      if(total_child_category > 0) {
        throw new BadRequestException(`This ${category_type} has one or mutple child categories. So this ${category_type} should not be deleted`);
      } else {
        const total_product = await this.productRepository.count({where:{
          cat_id: id,
          status: Not(3),
        }});
        if(total_product > 0) {
          throw new BadRequestException(`This ${category_type} has one or multiple products. So this ${category_type} should not be deleted`);
        } else {
          await this.categoryRepository.delete(id);
        }      
      }    
    } else {
      throw new BadRequestException('Sorry did not find this category.');
    }
    }
    
}
