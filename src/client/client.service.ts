import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, Like, Repository } from 'typeorm';
import { Client, ClientContact, State } from './entities';
import { CreateClientDto, UpdateClientDto, ClientPaginationDto } from './dto';

import { PaginatedDto } from '../common/dto';

@Injectable()
export class ClientService {
  constructor(
    @InjectRepository(State)
    private stateRepo: Repository<State>,

    @InjectRepository(Client)
    private clientRepository: Repository<Client>,
    @InjectRepository(ClientContact)
    private clientContactRepository: Repository<ClientContact>,
    @InjectDataSource() private dataSource: DataSource,
  ) {}

  async create(createClientDto: CreateClientDto): Promise<Client> {
    const client = this.clientRepository.create(createClientDto);

    const clientSave = await this.clientRepository.save(client);
    const clientId = clientSave.id;

    const clientContact: any = createClientDto.clientContacts;

    clientContact.forEach((item) => {
      item.client_id = clientId;
    });

    this.dataSource
      .createQueryBuilder()
      .insert()
      .into(ClientContact)
      .values(clientContact)
      .execute();
    return await this.findOne(clientId);
  }

  async findAll(
    clientPagination: ClientPaginationDto,
  ): Promise<PaginatedDto<Client>> {
    const { page, limit, sort, sortDirection, search, clientTypeId } =
      clientPagination;

    /***:- Construct query options  -:***/
    const options: any = {
      relations: ['clientType', 'paymentTerm', 'clientContact', 'order'], // Load the ClientType relation
      take: limit,
      skip: (page - 1) * limit,
    };

    /***:- Searching  -:***/
    if (search) {
      options.where = options.where || [];
      options.where = [{ client_name: `%${search}%` }];
      options.where.push({
        clientContact: {
          fname: search,
        },
      });
    }

    /***:- Filter by Client Type  -:***/
    if (clientTypeId) {
      options.where = options.where || [];
      options.where.push({ ctype_id: clientTypeId });
    }
    /***:- Filter by Client contact  -:***/
    if (clientTypeId) {
      options.where = options.where || [];
      options.where.push({ ctype_id: clientTypeId });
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
    const [data, itemCount] = await this.clientRepository.findAndCount(options);

    /***:- Return PaginatedDto  -:***/
    return new PaginatedDto(data, page, limit, itemCount);
  }

  async stateList(params: any): Promise<State[]> {
    /***:- Construct query options  -:***/
    const options: any = {
      relations: ['clients'],
    };

    /***:- Filter by Client Type  -:***/
    if (params.status) {
      options.where = options.where || [];
      options.where.push({ status: params.status });
    } else {
      options.where = options.where || [];
      options.where.push({ status: 1 });
    }
    /***:- Filter by Client Type  -:***/
    if (params.name) {
      options.where = options.where || [];
      options.where.push({ name: Like(`%${params.name}%`) });
    }
    /***:- Filter by Client Type  -:***/
    if (params.client_name) {
      options.where = options.where || [];
      options.where.push({
        clients: {
          client_name: Like(`%${params.client_name}%`),
        },
      });
    }
    options.order = {
      name: 'asc',
    };

    // convert or to and
    if (options.where) {
      const whereArray = options.where;
      delete options.where;
      const whereObject = whereArray.reduce((acc, obj) => {
        return { ...acc, ...obj };
      }, {});
      options.where = whereObject;
    }

    return await this.stateRepo.find(options);
  }

  async findAllByQueryBuilder(
    clientPagination: ClientPaginationDto,
  ): Promise<PaginatedDto<Client>> {
    const {
      page,
      limit,
      sort,
      sortDirection,
      search,
      clientTypeId,
      phone_number,
      whatsapp_number,
      ctype_id,
      status,
    } = clientPagination;

    const queryBuilder = this.clientRepository
      .createQueryBuilder('client')
      .leftJoinAndSelect('client.clientType', 'clientType')
      .leftJoinAndSelect('client.paymentTerm', 'paymentTerm')
      .leftJoinAndSelect('client.clientContact', 'clientContact')
      .leftJoinAndSelect('client.state', 'state')
      .leftJoin("client.order", "order")
      
      //.addSelect('SUM(order.due_amount)', 'total_due_amount')
      //.groupBy('order.client_id') // Ensure grouping by client to avoid incorrect sums
      .take(limit)
      .skip((page - 1) * limit);

    /***:- Searching with OR condition  -:***/

    if (search) {
      queryBuilder.andWhere(` client.client_name LIKE :search`, {
        search: `%${search}%`,
      });
    }

    /***:- Filter by Client Type  -:***/
    if (phone_number) {
      queryBuilder.andWhere(' clientContact.ph_no1 LIKE :phone_number', {
        phone_number: `%${phone_number}%`,
      });
    }
    /***:- Filter by Client Type  -:***/
    if (whatsapp_number) {
      queryBuilder.andWhere(
        'clientContact.whatsapp_number LIKE :whatsapp_number',
        {
          whatsapp_number: `%${whatsapp_number}%`,
        },
      );
    }

    /***:- Filter by Client Type  -:***/
    if (clientTypeId) {
      queryBuilder.andWhere('client.ctype_id = :clientTypeId', {
        clientTypeId,
      });
    }
    /***:- Filter by Client Type  -:***/
    if (ctype_id) {
      queryBuilder.andWhere('client.ctype_id = :ctype_id', {
        ctype_id,
      });
    }
    if (status) {
      queryBuilder.andWhere('client.status = :status', {
        status: status,
      });
    } else {
      queryBuilder.andWhere('client.status != :status', {
        status: 3,
      });
    }

    /***:- Sorting  -:***/
    if (sort) {
      const direction: any = sortDirection
        ? sortDirection.toUpperCase()
        : 'ASC'; // Default to ascending
      queryBuilder.orderBy(`client.${sort}`, direction);
    }

    //const data = await queryBuilder.getRawMany();
    //const itemCount = await queryBuilder.getCount(); // Separate count query

    // console.log(queryBuilder.getQueryAndParameters());

    /***:- Execute the query and get data  -:***/
     const [data, itemCount] = await queryBuilder.getManyAndCount();

    // Return PaginatedDto
    return new PaginatedDto(data, page, limit, itemCount);
  }

  findOne(id: number): Promise<Client> {
    try {
      return this.clientRepository.findOneOrFail({
        where: { id },
        relations: ['clientType', 'paymentTerm', 'clientContact', 'state'],
      });
    } catch (error) {
      throw new BadRequestException('Client not found.');
    }
  }

  async update(
    id: number,
    updateCategoryDto: UpdateClientDto,
  ): Promise<Client> {
    const clientContacts = updateCategoryDto.clientContacts;
    delete updateCategoryDto.clientContacts;

    /***:- update client  -:***/
    await this.clientRepository.update(id, updateCategoryDto);

    /***:- update contact  -:***/
    clientContacts.forEach(async (item) => {
      const contact = await this.clientContactRepository.findOne({
        where: { id: item.id },
      });

      /***:- update or create  -:***/
      if (contact) {
        await this.clientContactRepository.update(contact.id, item);
      } else {
        const clientContact = this.clientContactRepository.create(item);
        await this.clientContactRepository.save(clientContact);
      }
    });

    /***:- fetch updated client data  -:***/
    const data = await this.clientRepository.findOne({
      where: { id: id },
    });
    return data;
  }

  async updateClientLastOrder(
    id: number,
    total_order: number,
    last_order_date: Date,
  ) {
    try {
      await this.clientRepository.update(id, { total_order, last_order_date });
    } catch (e) {
      console.log(e);
    }
  }

  /** 17-10-2024 16:46:39
   * delete client
   * @param id client id
   */
  async remove(id: number): Promise<void> {
    // await this.clientRepository.delete(id);
    try {
      await this.findOne(id);
      await this.clientRepository.update(id, { status: 3 });
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  /** 17-10-2024 16:46:39
   * delete client contact
   * @param id client contact id
   */
  async removeContact(id: number): Promise<void> {
    /***:- checking duplicate email  -:***/
    const user = await this.clientContactRepository.findOne({
      where: { id },
    });
    if (!user) {
      throw new BadRequestException('Client Contact not found.');
    }
    await this.clientContactRepository.delete(id);
  }
}
