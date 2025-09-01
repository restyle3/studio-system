import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from 'typeorm';

@Entity('documents')
@Index('idx_documents_date', ['created_at'])
@Index('idx_documents_artist', ['artist'])
@Index('idx_documents_phone', ['client_phone'])
@Index('idx_documents_flow', ['flow_type'])
export class Document {
  @PrimaryGeneratedColumn('uuid') id: string;

  @Column() client_name: string;
  @Column() client_phone: string;
  @Column() artist: string;
  @Column() flow_type: string;

  @Column() storage_key: string;

  // 🔐 encriptação
  @Column({ default: true }) encrypted: boolean;
  @Column({ type: 'bytea', nullable: true }) enc_iv: Buffer | null;
  @Column({ type: 'bytea', nullable: true }) enc_tag: Buffer | null;

  // 📏 metadados
  // bigint no Postgres -> em TS usa string
  @Column({ type: 'bigint', nullable: true }) size_bytes: string | null;
  @Column({ type: 'bigint', nullable: true }) enc_size_bytes: string | null;

  // hash SHA-256 hex: 64 chars
  @Column({ type: 'varchar', length: 64, nullable: true })
  sha256: string | null;

  @CreateDateColumn() created_at: Date;
}
