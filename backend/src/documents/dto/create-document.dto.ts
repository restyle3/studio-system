import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsIn,
  IsOptional,
  IsString,
  IsEmail,
} from 'class-validator';

export class CreateDocumentDto {
  // CONTEXTO
  @ApiProperty({ example: 'Maria' }) @IsString() artist: string;
  @ApiProperty({ example: 'walkin', enum: ['walkin', 'appointment'] })
  @IsIn(['walkin', 'appointment'])
  flowType: 'walkin' | 'appointment';

  // DADOS PESSOAIS
  @ApiProperty({ example: 'João Silva' }) @IsString() clientName: string;
  @ApiProperty({ example: '912345678' }) @IsString() clientPhone: string;
  @ApiPropertyOptional({ example: 'ele/dele' })
  @IsOptional()
  @IsString()
  pronouns?: string;
  @ApiPropertyOptional({ example: '12345678' })
  @IsOptional()
  @IsString()
  ccBi?: string;
  @ApiPropertyOptional({ example: '256789123' })
  @IsOptional()
  @IsString()
  nif?: string;
  @ApiPropertyOptional({ example: 'Rua Nova 81, 4º' })
  @IsOptional()
  @IsString()
  address?: string;
  @ApiPropertyOptional({ example: 'PT 1200-289' })
  @IsOptional()
  @IsString()
  countryPostal?: string;
  @ApiPropertyOptional({ example: 'cliente@email.com' })
  @IsOptional()
  @IsEmail()
  email?: string;
  @ApiPropertyOptional({ example: '1995-06-21' })
  @IsOptional()
  @IsString()
  birthDate?: string;

  // SAÚDE / CONSENTIMENTOS
  @ApiPropertyOptional({ example: 'Pólen' })
  @IsOptional()
  @IsString()
  allergies?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  epilepsy?: boolean;
  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  skinDisease?: boolean;
  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  infectiousDisease?: boolean;
  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  bloodCoagulationIssues?: boolean;
  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  cardiovascularIssues?: boolean;
  @ApiPropertyOptional({ example: '' })
  @IsOptional()
  @IsString()
  otherDiseases?: string;

  @ApiPropertyOptional({ example: 'Ibuprofeno 400mg' })
  @IsOptional()
  @IsString()
  medicationsLast24h?: string;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  pregnantOrBreastfeeding?: boolean;
  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  alcoholDrugsLast24h?: boolean;
  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  sleptAteWell?: boolean;
  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  consentMedia?: boolean;

  // ASSINATURA
  @ApiProperty({
    description: 'Assinatura em data URL (image/png base64)',
    example:
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUAAAAFCAYAAACNbyblAAAA…',
  })
  @IsString()
  signatureDataUrl: string;
  @ApiPropertyOptional({
    description: 'Obrigatório quando flowType=appointment',
  })
  @IsOptional()
  @IsString()
  appointmentToken?: string;
}
