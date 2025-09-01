import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class CreateTokenDto {
  @ApiProperty({ example: 'Maria' })
  @IsString()
  artist!: string;

  @ApiPropertyOptional({ example: 120, description: 'Minutos até expirar' })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(1440)
  expiresInMinutes?: number;
}
