// src/s3/s3.service.ts
import 'dotenv/config'; // garante que o .env é carregado
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

function createS3() {
  const endpoint = process.env.S3_ENDPOINT || 'http://localhost:9000';
  const region = process.env.S3_REGION || 'eu-west-1';
  const accessKeyId = process.env.S3_ACCESS_KEY || '';
  const secretAccessKey = process.env.S3_SECRET_KEY || '';
  const forcePathStyle =
    (process.env.S3_FORCE_PATH_STYLE || 'true').toLowerCase() !== 'false';

  if (!region) throw new Error('S3_REGION missing (check .env)');
  if (!accessKeyId || !secretAccessKey) throw new Error('S3_ACCESS_KEY/S3_SECRET_KEY missing (check .env)');

  return new S3Client({
    region,
    endpoint,
    forcePathStyle, // obrigatório no MinIO
    credentials: { accessKeyId, secretAccessKey },
  });
}

export async function putPdf(bucket: string, key: string, buffer: Buffer) {
  const s3 = createS3();
  await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: buffer,
      ContentType: 'application/pdf',
    }),
  );
}

export async function getSignedPdfUrl(bucket: string, key: string, expiresIn = 300) {
  const s3 = createS3();
  const cmd = new GetObjectCommand({ Bucket: bucket, Key: key });
  return getSignedUrl(s3, cmd, { expiresIn });
}

export async function getObjectBuffer(bucket: string, key: string): Promise<Buffer> {
  const s3 = createS3();
  const res = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
  // @ts-ignore – Body tem helper para array/bytes nas SDKs recentes
  const arr = await res.Body!.transformToByteArray();
  return Buffer.from(arr);
}