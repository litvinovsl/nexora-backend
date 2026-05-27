import { BadRequestException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { FilterRecordsDto } from './filter-records.dto';

describe('FilterRecordsDto', () => {
  it('парсит filter из JSON-строки', () => {
    const dto = plainToInstance(FilterRecordsDto, {
      filter: '{"status":"active"}',
      page: '2',
      limit: '10',
    });

    const errors = validateSync(dto);

    expect(errors).toHaveLength(0);
    expect(dto.filter).toEqual({ status: 'active' });
    expect(dto.page).toBe(2);
    expect(dto.limit).toBe(10);
  });

  it('бросает BadRequestException для невалидного JSON в filter', () => {
    expect(() =>
      plainToInstance(FilterRecordsDto, {
        filter: '{invalid-json}',
      }),
    ).toThrow(BadRequestException);
  });

  it('валидирует границы limit/page/offset', () => {
    const dto = plainToInstance(FilterRecordsDto, {
      limit: '101',
      page: '0',
      offset: '-1',
    });

    const errors = validateSync(dto);
    const fields = errors.map((e) => e.property);

    expect(fields).toEqual(expect.arrayContaining(['limit', 'page', 'offset']));
  });
});
