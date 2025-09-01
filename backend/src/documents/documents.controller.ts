import { Controller, Post, Get, Param, Body, Res, Header, Query, Req } from '@nestjs/common';
import type { Response, Request } from 'express';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { DocumentsService } from './documents.service';
import { CreateDocumentDto } from './dto/create-document.dto';
import { SignedUrlDto } from './dto/signed-url.dto';
import { DocumentDto } from './dto/document.dto';
import { ListDocumentsQuery } from './dto/list-documents.query';

@ApiTags('documents')
@Controller('documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  private toView(doc: any): DocumentDto {
    return {
      ...doc,
      previewUrl: `/documents/${doc.id}/preview`,
      downloadUrl: `/documents/${doc.id}/download`,
    };
  }

  @ApiOperation({ summary: 'Criar novo documento' })
  @ApiResponse({ status: 201, type: DocumentDto })
  @Post()
  async create(@Body() dto: CreateDocumentDto, @Req() req: Request): Promise<DocumentDto> {
    const saved = await this.documentsService.create(dto, (req as any).user?.username);
    return this.toView(saved);
  }

  @ApiOperation({ summary: 'Obter URL assinado (objeto encriptado)' })
  @ApiResponse({ status: 200, type: SignedUrlDto })
  @Get(':id/signed-url')
  getSignedUrl(@Param('id') id: string, @Req() req: Request) {
    return this.documentsService.getSignedUrl(id, (req as any).user?.username);
  }

  @ApiOperation({ summary: 'Download do PDF (desencriptado, inline)' })
  @Get(':id/download')
  async download(@Param('id') id: string, @Res() res: Response, @Req() req: Request) {
    const { filename, buffer } = await this.documentsService.getDecryptedPdf(id, (req as any).user?.username);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${filename}"`);
    res.send(buffer);
  }

  @ApiOperation({ summary: 'Preview HTML (iframe para o download)' })
  @Header('Content-Type', 'text/html; charset=utf-8')
  @Get(':id/preview')
  preview(@Param('id') id: string) {
    return `<!doctype html><html><head><meta charset="utf-8">
    <title>Preview</title><style>html,body{height:100%;margin:0}iframe{width:100%;height:100%;border:0}</style></head>
    <body><iframe src="/documents/${id}/download" allow="fullscreen"></iframe></body></html>`;
  }

  @ApiOperation({ summary: 'Listar documentos (com filtros)' })
  @ApiResponse({ status: 200, type: [DocumentDto] })
  @Get('-list')
  async list(@Query() query: ListDocumentsQuery): Promise<DocumentDto[]> {
    const items = await this.documentsService.list(query);
    return items.map(d => this.toView(d));
  }
}
