import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateRecordDto } from './dto/create-record.dto';
import { FilterRecordsDto } from './dto/filter-records.dto';
import { UpdateRecordDto } from './dto/update-record.dto';
import { JsonRecord } from './entities/json-record.entity';

@Injectable()
export class RecordsService {
  constructor(
    @InjectRepository(JsonRecord)
    private readonly recordsRepo: Repository<JsonRecord>,
  ) {}

  async create(dto: CreateRecordDto): Promise<JsonRecord> {
    const record = this.recordsRepo.create({
      data: dto.data,
      collection: dto.collection ?? null,
    });
    return this.recordsRepo.save(record);
  }

  async findAll(query: FilterRecordsDto) {
    const limit = query.limit ?? 50;
    const offset =
      query.page !== undefined
        ? (query.page - 1) * limit
        : (query.offset ?? 0);
    const page = query.page ?? Math.floor(offset / limit) + 1;

    const qb = this.recordsRepo.createQueryBuilder('record');

    if (query.collection) {
      qb.andWhere('record.collection = :collection', {
        collection: query.collection,
      });
    }

    if (query.filter && Object.keys(query.filter).length > 0) {
      qb.andWhere('record.data @> :filter::jsonb', {
        filter: JSON.stringify(query.filter),
      });
    }

    qb.orderBy('record.createdAt', 'DESC');
    qb.take(limit);
    qb.skip(offset);

    const [items, total] = await qb.getManyAndCount();
    const totalPages = Math.max(1, Math.ceil(total / limit));

    return {
      items,
      total,
      limit,
      offset,
      page,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    };
  }

  async findOne(id: string): Promise<JsonRecord> {
    const record = await this.recordsRepo.findOne({ where: { id } });
    if (!record) {
      throw new NotFoundException(`Запись ${id} не найдена`);
    }
    return record;
  }

  async update(id: string, dto: UpdateRecordDto): Promise<JsonRecord> {
    const record = await this.findOne(id);

    if (dto.data !== undefined) {
      record.data = dto.data;
    }
    if (dto.collection !== undefined) {
      record.collection = dto.collection ?? null;
    }

    return this.recordsRepo.save(record);
  }

  async remove(id: string): Promise<void> {
    const record = await this.findOne(id);
    await this.recordsRepo.remove(record);
  }
}
