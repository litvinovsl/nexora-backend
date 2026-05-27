import { BadRequestException } from '@nestjs/common';
import { Transform, Type as CastType } from 'class-transformer';
import {
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

/** Парсит query-параметр filter из JSON-строки */
function parseJsonFilter(value: unknown): Record<string, unknown> | undefined {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }
  if (typeof value === 'object') {
    if (Array.isArray(value)) {
      throw new BadRequestException('Параметр filter должен быть JSON-объектом');
    }
    return value as Record<string, unknown>;
  }
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value) as unknown;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
      throw new BadRequestException('Параметр filter должен быть JSON-объектом');
    } catch {
      throw new BadRequestException('Некорректный JSON в параметре filter');
    }
  }
  throw new BadRequestException('Параметр filter должен быть JSON-объектом');
}

export class FilterRecordsDto {
  /**
   * JSON-фильтр: записи, у которых поле data содержит этот объект (PostgreSQL @>).
   * Пример: ?filter={"status":"active","role":"admin"}
   */
  @IsOptional()
  @Transform(({ value }) => parseJsonFilter(value))
  @IsObject()
  filter?: Record<string, unknown>;

  /** Фильтр по метке collection */
  @IsOptional()
  @IsString()
  collection?: string;

  @IsOptional()
  @CastType(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 50;

  /** Номер страницы (1-based). Если указан — offset считается как (page - 1) * limit */
  @IsOptional()
  @CastType(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @CastType(() => Number)
  @IsInt()
  @Min(0)
  offset?: number = 0;
}
