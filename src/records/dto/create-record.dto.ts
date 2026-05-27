import { IsObject, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateRecordDto {
  @IsObject()
  data: Record<string, unknown>;

  @IsOptional()
  @IsString()
  @MaxLength(128)
  collection?: string;
}
