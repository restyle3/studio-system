import { ApiProperty } from '@nestjs/swagger';

export class SignedUrlDto {
  @ApiProperty({ example: 'https://s3.amazonaws.com/bucket/...signed...' })
  url: string;
}
