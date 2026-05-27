import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JsonRecord } from './entities/json-record.entity';
import { RecordsService } from './records.service';

type MockRepo = Partial<Record<keyof Repository<JsonRecord>, jest.Mock>>;

describe('RecordsService', () => {
  let service: RecordsService;
  let repo: MockRepo;
  const toRecord = (partial: Partial<JsonRecord>): JsonRecord =>
    ({
      id: partial.id ?? 'r-default',
      data: partial.data ?? {},
      collection: partial.collection ?? null,
      createdAt: partial.createdAt ?? new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: partial.updatedAt ?? new Date('2026-01-01T00:00:00.000Z'),
    }) as JsonRecord;

  beforeEach(async () => {
    repo = {
      create: jest.fn(),
      save: jest.fn(),
      findOne: jest.fn(),
      remove: jest.fn(),
      createQueryBuilder: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RecordsService,
        {
          provide: getRepositoryToken(JsonRecord),
          useValue: repo,
        },
      ],
    }).compile();

    service = module.get<RecordsService>(RecordsService);
  });

  it('create сохраняет запись с collection=null, если не передан', async () => {
    const dto = { data: { status: 'active' } };
    const created = toRecord({ id: '1', data: dto.data, collection: null });

    (repo.create as jest.Mock).mockReturnValue(created);
    (repo.save as jest.Mock).mockResolvedValue(created);

    const result = await service.create(dto);

    expect(repo.create).toHaveBeenCalledWith({
      data: dto.data,
      collection: null,
    });
    expect(repo.save).toHaveBeenCalledWith(created);
    expect(result).toEqual(created);
  });

  it('findAll применяет фильтры, пагинацию и возвращает метаданные', async () => {
    const qb = {
      andWhere: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      take: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      getManyAndCount: jest.fn().mockResolvedValue([[{ id: 'r1' }], 3]),
    };
    (repo.createQueryBuilder as jest.Mock).mockReturnValue(qb);

    const result = await service.findAll({
      collection: 'users',
      filter: { status: 'active' },
      page: 2,
      limit: 2,
    });

    expect(qb.andWhere).toHaveBeenNthCalledWith(
      1,
      'record.collection = :collection',
      { collection: 'users' },
    );
    expect(qb.andWhere).toHaveBeenNthCalledWith(
      2,
      'record.data @> :filter::jsonb',
      { filter: JSON.stringify({ status: 'active' }) },
    );
    expect(qb.take).toHaveBeenCalledWith(2);
    expect(qb.skip).toHaveBeenCalledWith(2);
    expect(result).toEqual({
      items: [{ id: 'r1' }],
      total: 3,
      limit: 2,
      offset: 2,
      page: 2,
      totalPages: 2,
      hasNext: false,
      hasPrev: true,
    });
  });

  it('findOne бросает NotFoundException если запись не найдена', async () => {
    (repo.findOne as jest.Mock).mockResolvedValue(null);

    await expect(service.findOne('missing-id')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('update обновляет только переданные поля', async () => {
    const existing = toRecord({
      id: 'r1',
      data: { old: true },
      collection: 'users',
    });
    const saved = toRecord({
      ...existing,
      data: { old: false, status: 'active' },
    });

    (repo.findOne as jest.Mock).mockResolvedValue(existing);
    (repo.save as jest.Mock).mockResolvedValue(saved);

    const result = await service.update('r1', {
      data: { old: false, status: 'active' },
    });

    expect(repo.save).toHaveBeenCalledWith({
      ...existing,
      data: { old: false, status: 'active' },
      collection: 'users',
    });
    expect(result).toEqual(saved);
  });

  it('remove удаляет найденную запись', async () => {
    const existing = toRecord({ id: 'r1', data: {}, collection: null });
    (repo.findOne as jest.Mock).mockResolvedValue(existing);
    (repo.remove as jest.Mock).mockResolvedValue(existing);

    await service.remove('r1');

    expect(repo.remove).toHaveBeenCalledWith(existing);
  });
});
