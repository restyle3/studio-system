import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity('appointment_tokens')
export class AppointmentToken {
  @PrimaryGeneratedColumn('uuid') id: string;

  @Index('idx_token_hash', { unique: true })
  @Column()
  token_hash: string;

  @Column() artist: string;

  @Column({ type: 'timestamptz' }) expires_at: Date;
  @Column({ type: 'timestamptz', nullable: true }) used_at: Date | null;

  @CreateDateColumn() created_at: Date;
}
