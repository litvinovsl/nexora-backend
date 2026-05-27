import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JsonRecord } from './entities/json-record.entity';
import { RecordsController } from './records.controller';
import { RecordsService } from './records.service';

@Module({
  imports: [TypeOrmModule.forFeature([JsonRecord])],
  controllers: [RecordsController],
  providers: [RecordsService],
})
export class RecordsModule {}
