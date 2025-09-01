// src/tokens/tokens.controller.ts
import { Controller, Post, Body, UseGuards, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody, ApiBasicAuth } from '@nestjs/swagger';
import { TokensService } from './tokens.service';
import { BasicAuthGuard } from 'src/common/basic-auth.guard';
import { CreateTokenDto } from './create-token.dto';

@ApiTags('tokens')
@ApiBasicAuth()
@UseGuards(BasicAuthGuard)
@Controller('tokens')
export class TokensController {
  constructor(private readonly tokens: TokensService) {}

  @ApiOperation({ summary: 'Gerar token de appointment' })
  @Post()
  create(@Body() dto: CreateTokenDto) {
    const minutes = dto.expiresInMinutes ?? 120;
    return this.tokens.create(dto.artist.trim(), minutes);
  }
}