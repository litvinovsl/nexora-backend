import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('json_records')
export class JsonRecord {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** Произвольный JSON-документ (PostgreSQL jsonb) */
  @Column({ type: 'jsonb' })
  data: Record<string, unknown>;

  /** Опциональная метка для группировки (фильтр по коллекции) */
  @Column({ type: 'varchar', length: 128, nullable: true })
  collection: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
