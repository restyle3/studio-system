import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('access_logs')
export class AccessLog {
  @PrimaryGeneratedColumn('uuid') id: string;

  @Column() document_id: string;
  @Column() action: string; // CREATE | SIGNED_URL | DOWNLOAD
  @Column({ nullable: true }) actor?: string; // opcional (futuro: artista/admin)

  @CreateDateColumn() created_at: Date;
}
