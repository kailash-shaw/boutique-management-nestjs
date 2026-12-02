import { Injectable } from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { Repository, DataSource, Like, In } from 'typeorm';
import { Vendor } from './entities/vendor.entity';
import { VendorTypeRel } from './entities/vendor-type-rel.entity';
import { VendorContact } from './entities/vendor-contact.entiy';
import { VendorCategoryServ } from './entities/vendor-category-serv.entity';
import {
  VendorDto,
  CreateVendorDto,
  UpdateVendorDto,
  VendorContactDto,
  VendorPaginationDto,
} from './dto';
import { PaginatedDto } from '../common/dto';

@Injectable()
export class VendorService {
  constructor(
    @InjectRepository(Vendor)
    private vendorRepository: Repository<Vendor>,
    @InjectRepository(VendorTypeRel)
    private vendorTypeRelRepository: Repository<VendorTypeRel>,
    @InjectRepository(VendorContact)
    private vendorContactRepository: Repository<VendorContact>,
    @InjectRepository(VendorCategoryServ)
    private vendorCategoryServRepository: Repository<VendorCategoryServ>,
    @InjectDataSource() private dataSource: DataSource,
  ) {}

  async runRawQuery(cat_id: number) {
    const rawQuery = ` SELECT id FROM categories WHERE 1 AND id = ${cat_id} Or parent_id = ${cat_id}
                        Or parent_id IN (SELECT id from categories where  parent_id=${cat_id}) `;
    const result = await this.dataSource.query(rawQuery);
    return result;
  }

  async findAll(
    vendorPaginationDto: VendorPaginationDto,
  ): Promise<PaginatedDto<Vendor>> {
    const {
      page,
      limit,
      sort,
      sortDirection,
      search,
      vendor_type,
      category_id,
      payment_terms_id,
      vendor_name,
      contact_primary_ph_no,
      status,
    } = vendorPaginationDto;

    const options: any = {
      relations: [
        'paymentTerms',
        'vendorTypeRels',
        'vendorTypeRels.vendorType',
        'vendorCategoryServ',
        'vendorCategoryServ.category.parent',
        'vendorCategoryServ.category.parent.parent',
        'vendorCategoryServ.category.subcategories',
        'vendorCategoryServ.category.subcategories.subcategories',
        'vendorContact',
        'state',
      ], // Load the ClientType relation
      take: limit,
      skip: (page - 1) * limit,
    };

    /***:- Sorting  -:***/
    if (sort) {
      options.order = {
        [sort]: sortDirection ? sortDirection.toUpperCase() : 'ASC',
      }; // Default to ascending order
    }

    if (vendor_type) {
      options.where = options.where || [];
      options.where.push({
        vendorTypeRels: {
          vendor_type_id: In(vendor_type.split(',')),
        },
      });
    }

    if (category_id) {
      const catId = await this.runRawQuery(category_id);
      const catIdArray = catId.map((a) => a.id);
      options.where = options.where || [];
      options.where.push({
        vendorCategoryServ: {
          cat_id: In(catIdArray), // category_id,
        },
      });
    }

    if (contact_primary_ph_no) {
      options.where = options.where || [];
      options.where.push({
        vendorContact: {
          contact_primary_ph_no: Like(`%${contact_primary_ph_no}%`),
        },
      });
    }

    if (payment_terms_id) {
      options.where = options.where || [];
      options.where.push({
        default_payment_terms_id: payment_terms_id,
      });
    }

    if (vendor_name) {
      options.where = options.where || [];
      options.where.push({
        vendor_name: Like(`%${vendor_name}%`),
      });
    }

    if (status) {
      options.where = options.where || [];
      options.where.push({
        status: status,
      });
    }

    /*
        return this.vendorMethodeRepository.find({
            relations: ['vendorTypeRels'],
        });
        */

    /*
      const query = `
      SELECT v.id as vendor_id, v.vendor_name, vt.id as vendor_type_id, vt.type_name
      FROM vendors v
      JOIN vendortyperels vtr ON v.id = vtr.vendor_id
      JOIN vendortypes vt ON vtr.vendor_type_id = vt.id;
    `;   

    // Execute the raw SQL query
    const result = this.dataSource.query(query);
    */

    /*
const result = this.dataSource
      .createQueryBuilder(Vendor, 'v') // Alias 'v' for Vendor
      .leftJoinAndSelect('v.vendorTypeRels', 'vtr') // Join vendor_type_rel (vtr)
      .leftJoinAndSelect('vtr.vendorType', 'vt') // Join vendor_types (vt)
      .select([
        'v.id as vendor_id',
        'v.vendor_name',
       'vt.type_name',
      ])
      .getRawMany();
    return result;
    */

    /*
    const vendors = this.vendorRepository.find({
      relations: ['vendorTypeRels', 'vendorTypeRels.vendorType', 'vendorContact'],  // Specify the relations to load
    });

    return vendors;
    */

    const [data, itemCount] = await this.vendorRepository.findAndCount(options);

    /***:- Return PaginatedDto  -:***/
    return new PaginatedDto(data, page, limit, itemCount);
  }

  findOne(id: number): Promise<Vendor> {
    return this.vendorRepository.findOne({
      relations: [
        'paymentTerms',
        'vendorTypeRels',
        'vendorTypeRels.vendorType',
        'vendorCategoryServ',
        'vendorCategoryServ.category',
        'vendorContact',
        'state',
      ], // Load the ClientType relation
      where: { id },
    });
  }

  async create(dto: CreateVendorDto): Promise<Vendor> {
    const data = this.vendorRepository.create(dto);
    const vendorDetails = await this.vendorRepository.save(data);
    const vendorId = vendorDetails.id;

    const vendorTypeRel = dto.vendorTypes;
    delete dto.vendorTypes;
    if (vendorTypeRel != undefined) {
      for (let i: number = 0; i < vendorTypeRel.length; i++) {
        this.vendorTypeRelRepository.insert({
          vendor_id: vendorId,
          vendor_type_id: vendorTypeRel[i].vendor_type_id,
          is_primary: vendorTypeRel[i].is_primary,
        });
      }

      const vendorContact = dto.vendorContacts;
      delete dto.vendorContacts;
      if (vendorContact != undefined) {
        for (let j: number = 0; j < vendorContact.length; j++) {
          await this.vendorContactRepository.insert({
            vendor_id: vendorId,
            contact_fname: vendorContact[j].contact_fname,
            contact_lname: vendorContact[j].contact_lname,
            contact_address: vendorContact[j].contact_address,
            contact_primary_ph_no: vendorContact[j].contact_primary_ph_no,
            contact_addl_ph_no: vendorContact[j].contact_addl_ph_no,
            contact_email: vendorContact[j].contact_email,
            whatsapp_no: vendorContact[j].whatsapp_no,
          });
        }
      }

      const vendorCategory = dto.vendorcategories;
      delete dto.vendorcategories;
      if (vendorCategory != undefined) {
        for (let k: number = 0; k < vendorCategory.length; k++) {
          await this.vendorCategoryServRepository.insert({
            vendor_id: vendorId,
            cat_id: vendorCategory[k].cat_id,
          });
        }
      }
    }

    return await this.findOne(vendorId);
  }

  async update(id: number, dto: UpdateVendorDto): Promise<Vendor> {
    const vendorTypeRel = dto.vendorTypes;
    delete dto.vendorTypes;
    if (vendorTypeRel != undefined) {
      // delete the previous records.
      const vendorEntities = await this.vendorTypeRelRepository.findBy({
        vendor_id: id,
      });
      await this.vendorTypeRelRepository.remove(vendorEntities);

      await this.vendorTypeRelRepository.insert(vendorTypeRel);
    }

    const vendorContact = dto.vendorContacts;
    delete dto.vendorContacts;
    if (vendorContact != undefined) {
      // delete the previous records
      const contactsEntities = await this.vendorContactRepository.findBy({
        vendor_id: id,
      });
      await this.vendorContactRepository.remove(contactsEntities);

      await this.vendorContactRepository.insert(vendorContact);
    }

    const vendorCategory = dto.vendorcategories;
    delete dto.vendorcategories;
    if (vendorCategory != undefined) {
      // delete the previous records
      const categoryEntities = await this.vendorCategoryServRepository.findBy({
        vendor_id: id,
      });
      await this.vendorCategoryServRepository.remove(categoryEntities);

      await this.vendorCategoryServRepository.insert(vendorCategory);
    }

    await this.vendorRepository.update(id, dto);

    return this.findOne(id);
  }

  async createVendorContact(dto: VendorContactDto): Promise<void> {
    await this.vendorContactRepository.insert(dto);
  }
}
