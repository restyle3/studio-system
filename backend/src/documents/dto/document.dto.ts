import { ApiProperty } from '@nestjs/swagger';

export class DocumentDto {
  @ApiProperty() id: string;
  @ApiProperty() client_name: string;
  @ApiProperty() client_phone: string;
  @ApiProperty() artist: string;
  @ApiProperty() flow_type: string;
  @ApiProperty() storage_key: string;
  @ApiProperty() created_at: Date;

  // links de UX
  @ApiProperty() previewUrl: string;
  @ApiProperty() downloadUrl: string;
}
