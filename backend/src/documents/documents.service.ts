import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Document } from '../entities/document.entity';
import { AccessLog } from '../entities/access-log.entity';

import { CreateDocumentDto } from './dto/create-document.dto';
import { ListDocumentsQuery } from './dto/list-documents.query';

import { buildStorageKey } from './utils/storage-key.util';
import { createConsentPdf } from './utils/pdf.util';

import { putPdf, getSignedPdfUrl, getObjectBuffer } from '../s3/s3.service';
import { createHash } from 'crypto';
import { basename } from 'path';
import { decryptAesGcm, encryptAesGcm } from 'src/common/aes.util';

@Injectable()
export class DocumentsService {
  constructor(
    @InjectRepository(Document)
    private readonly documentsRepo: Repository<Document>,
    @InjectRepository(AccessLog)
    private readonly accessRepo: Repository<AccessLog>,
  ) {}

  private async log(
    document_id: string,
    action: 'CREATE' | 'SIGNED_URL' | 'DOWNLOAD',
    actor?: string,
  ) {
    await this.accessRepo.save(
      this.accessRepo.create({ document_id, action, actor }),
    );
  }

  // Cria documento: gera PDF, cifra e faz upload; guarda metadados
  async create(dto: CreateDocumentDto, actor?: string): Promise<Document> {
    const bucket = process.env.S3_BUCKET as string;
    const key = buildStorageKey(dto);

    // 1) gerar PDF (buffer em claro)
    const pdfBuffer = await createConsentPdf(dto);

    // 2) metadados (antes de cifrar)
    const size = pdfBuffer.length;
    const sha256 = createHash('sha256').update(pdfBuffer).digest('hex');

    // 3) cifrar e fazer upload (uma vez)
    const { iv, tag, ciphertext } = encryptAesGcm(pdfBuffer);
    await putPdf(bucket, key, ciphertext);

    // 4) guardar metadata na BD
    const entity = this.documentsRepo.create({
      client_name: dto.clientName,
      client_phone: dto.clientPhone,
      artist: dto.artist,
      flow_type: dto.flowType,
      storage_key: key,
      encrypted: true,
      enc_iv: iv,
      enc_tag: tag,
      size_bytes: String(size),
      enc_size_bytes: String(ciphertext.length),
      sha256,
    });

    const saved = await this.documentsRepo.save(entity);
    await this.log(saved.id, 'CREATE', actor);
    return saved;
  }

  // URL assinado (aponta para o objeto CIFRADO no MinIO)
  async getSignedUrl(id: string, actor?: string): Promise<{ url: string }> {
    const bucket = process.env.S3_BUCKET as string;
    const doc = await this.documentsRepo.findOne({ where: { id } });
    if (!doc) throw new NotFoundException(`Documento ${id} não encontrado`);

    const seconds = Number(process.env.URL_EXPIRES_SECONDS ?? 300);
    const url = await getSignedPdfUrl(bucket, doc.storage_key, seconds);

    await this.log(id, 'SIGNED_URL', actor);
    return { url };
  }

  // Download desencriptado (para abrir inline no browser)
  async getDecryptedPdf(
    id: string,
    actor?: string,
  ): Promise<{ filename: string; buffer: Buffer }> {
    const bucket = process.env.S3_BUCKET as string;
    const doc = await this.documentsRepo.findOne({ where: { id } });
    if (!doc) throw new NotFoundException(`Documento ${id} não encontrado`);

    const enc = await getObjectBuffer(bucket, doc.storage_key);
    const plain = doc.encrypted ? decryptAesGcm(enc, doc.enc_iv!, doc.enc_tag!) : enc;

    await this.log(id, 'DOWNLOAD', actor);
    return { filename: basename(doc.storage_key), buffer: plain };
  }

  // Lista com filtros
  async list(filter: ListDocumentsQuery = {} as any): Promise<Document[]> {
    const qb = this.documentsRepo.createQueryBuilder('d');

    if (filter.artist) {
      qb.andWhere('LOWER(d.artist) = LOWER(:artist)', { artist: filter.artist });
    }
    if (filter.flowType) {
      qb.andWhere('d.flow_type = :flowType', { flowType: filter.flowType });
    }
    if (filter.date) {
      const start = new Date(`${filter.date}T00:00:00.000Z`);
      const end = new Date(start);
      end.setUTCDate(end.getUTCDate() + 1);
      qb.andWhere('d.created_at >= :start AND d.created_at < :end', { start, end });
    }
    if (filter.q) {
      const q = `%${filter.q}%`;
      qb.andWhere(
        '(d.client_name ILIKE :q OR d.client_phone ILIKE :q OR d.artist ILIKE :q OR d.storage_key ILIKE :q)',
        { q },
      );
    }

    qb.orderBy('d.created_at', 'DESC');
    return qb.getMany();
  }
}
