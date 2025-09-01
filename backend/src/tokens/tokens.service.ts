import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AppointmentToken } from '../entities/appointment-token.entity';
import { createHash, randomBytes } from 'crypto';

const hashToken = (t: string) => createHash('sha256').update(t).digest('hex');

@Injectable()
export class TokensService {
  constructor(@InjectRepository(AppointmentToken) private repo: Repository<AppointmentToken>) {}

  async create(artist: string, expiresInMinutes = 120) {
    const token = randomBytes(16).toString('base64url'); // token claro
    const token_hash = hashToken(token);
    const expires_at = new Date(Date.now() + expiresInMinutes * 60_000);
    await this.repo.save(this.repo.create({ token_hash, artist, expires_at, used_at: null }));
    return { token, artist, expires_at };
  }

  async validateAndUse(token: string) {
    const now = new Date();
    const rec = await this.repo.findOne({ where: { token_hash: hashToken(token) } });
    if (!rec) return { ok: false, reason: 'INVALID' } as const;
    if (rec.used_at) return { ok: false, reason: 'USED' } as const;
    if (rec.expires_at <= now) return { ok: false, reason: 'EXPIRED' } as const;
    rec.used_at = now;
    await this.repo.save(rec);
    return { ok: true, artist: rec.artist } as const;
  }
}
