import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';

export class ListDocumentsQuery {
  @ApiPropertyOptional({ example: 'Maria' })
  @IsOptional() @IsString() artist?: string;

  @ApiPropertyOptional({ example: 'walkin', enum: ['walkin', 'appointment'] })
  @IsOptional() @IsIn(['walkin', 'appointment']) flowType?: 'walkin' | 'appointment';

  @ApiPropertyOptional({ description: 'YYYY-MM-DD', example: '2025-09-01' })
  @IsOptional() @IsString() date?: string;

  @ApiPropertyOptional({ description: 'texto livre: nome/telefone/artista' })
  @IsOptional() @IsString() q?: string;
}
