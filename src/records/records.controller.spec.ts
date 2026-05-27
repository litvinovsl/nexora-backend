import { Test, TestingModule } from '@nestjs/testing';
import { RecordsController } from './records.controller';
import { RecordsService } from './records.service';

describe('RecordsController', () => {
  let controller: RecordsController;
  let service: jest.Mocked<RecordsService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RecordsController],
      providers: [
        {
          provide: RecordsService,
          useValue: {
            create: jest.fn(),
            findAll: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<RecordsController>(RecordsController);
    service = module.get(RecordsService);
  });

  it('create делегирует в сервис', async () => {
    const dto = { data: { status: 'active' }, collection: 'users' };
    const expected = { id: 'r1', ...dto };
    service.create.mockResolvedValue(expected as never);

    await expect(controller.create(dto)).resolves.toEqual(expected);
    expect(service.create).toHaveBeenCalledWith(dto);
  });

  it('findAll делегирует в сервис', async () => {
    const query = { limit: 10, page: 1, filter: { status: 'active' } };
    const expected = { items: [], total: 0 };
    service.findAll.mockResolvedValue(expected as never);

    await expect(controller.findAll(query)).resolves.toEqual(expected);
    expect(service.findAll).toHaveBeenCalledWith(query);
  });

  it('findOne делегирует в сервис', async () => {
    const expected = { id: 'r1', data: { a: 1 } };
    service.findOne.mockResolvedValue(expected as never);

    await expect(controller.findOne('r1')).resolves.toEqual(expected);
    expect(service.findOne).toHaveBeenCalledWith('r1');
  });

  it('update делегирует в сервис', async () => {
    const dto = { data: { status: 'inactive' } };
    const expected = { id: 'r1', ...dto };
    service.update.mockResolvedValue(expected as never);

    await expect(controller.update('r1', dto)).resolves.toEqual(expected);
    expect(service.update).toHaveBeenCalledWith('r1', dto);
  });

  it('remove делегирует в сервис', async () => {
    service.remove.mockResolvedValue(undefined as never);

    await expect(controller.remove('r1')).resolves.toBeUndefined();
    expect(service.remove).toHaveBeenCalledWith('r1');
  });
});
