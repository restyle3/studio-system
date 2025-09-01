import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Document } from '../entities/document.entity';
import { BasicAuthGuard } from 'src/common/basic-auth.guard';

@Controller('admin')
@UseGuards(BasicAuthGuard)
@Controller('admin')
export class DocumentsListController {
  constructor(@InjectRepository(Document) private readonly repo: Repository<Document>) {}

  @Get()
  async page(
    @Query('date') date?: string,
    @Query('artist') artist?: string,
    @Query('flowType') flowType?: string,
    @Query('q') q?: string,
  ) {
    const qb = this.repo.createQueryBuilder('d');

    // Data: por omissão, hoje
    if (date) {
      const start = new Date(`${date}T00:00:00.000Z`);
      const end = new Date(start); end.setUTCDate(end.getUTCDate() + 1);
      qb.andWhere('d.created_at >= :start AND d.created_at < :end', { start, end });
    } else {
      const today = new Date(); today.setUTCHours(0,0,0,0);
      const end = new Date(today); end.setUTCDate(end.getUTCDate() + 1);
      qb.andWhere('d.created_at >= :start AND d.created_at < :end', { start: today, end });
    }

    if (artist) qb.andWhere('LOWER(d.artist) = LOWER(:artist)', { artist });
    if (flowType) qb.andWhere('d.flow_type = :flowType', { flowType });
    if (q) {
      const like = `%${q}%`;
      qb.andWhere('(d.client_name ILIKE :like OR d.client_phone ILIKE :like OR d.artist ILIKE :like)', { like });
    }

    qb.orderBy('d.created_at', 'DESC');
    const docs = await qb.getMany();

    // Carregar artistas disponíveis (distinct)
    const rawArtists = await this.repo
      .createQueryBuilder('d2')
      .select('DISTINCT d2.artist', 'artist')
      .orderBy('artist', 'ASC')
      .getRawMany<{ artist: string }>();
    const artists = rawArtists.map(r => r.artist).filter(Boolean);

    const esc = (s: any) => String(s ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]!));
    const rows = docs.map(d => `
      <tr>
        <td>${esc(d.created_at.toISOString().slice(11,16))}</td>
        <td>${esc(d.artist)}</td>
        <td>${esc(d.client_name)}</td>
        <td>${esc(d.client_phone)}</td>
        <td>${esc(d.flow_type)}</td>
        <td><a href="/documents/${d.id}/preview" target="_blank">Preview</a></td>
      </tr>`).join('');

    const todayVal = (date ?? new Date().toISOString().slice(0,10));

    return `<!doctype html><meta charset="utf-8"><title>Masterpage — Documentos</title>
    <style>
      body{font:14px system-ui;margin:16px}
      form{margin-bottom:12px}
      input,select,button{padding:8px;margin-right:8px}
      table{border-collapse:collapse;width:100%}
      td,th{border:1px solid #ddd;padding:8px}
      th{text-align:left;background:#fafafa}
    </style>
    <h1>Masterpage — Documentos</h1>
    <form method="get" action="/admin">
      <input name="date" type="date" value="${esc(todayVal)}"/>
      <select name="artist">
        <option value="">todos os artistas</option>
        ${artists
          .map(a => `<option value="${esc(a)}" ${artist && a.toLowerCase() === artist.toLowerCase() ? 'selected' : ''}>${esc(a)}</option>`)
          .join('')}
      </select>
      <select name="flowType">
        <option value="">todos</option>
        <option value="walkin" ${flowType==='walkin'?'selected':''}>walkin</option>
        <option value="appointment" ${flowType==='appointment'?'selected':''}>appointment</option>
      </select>
      <input name="q" placeholder="nome/telefone" value="${esc(q ?? '')}"/>
      <button type="submit">Filtrar</button>
    </form>
    <table>
      <thead><tr><th>Hora</th><th>Artista</th><th>Cliente</th><th>Telefone</th><th>Fluxo</th><th>Ações</th></tr></thead>
      <tbody>${rows || '<tr><td colspan="6">Sem registos</td></tr>'}</tbody>
    </table>`;
  }
}
