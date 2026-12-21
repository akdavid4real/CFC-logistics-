import "server-only";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export const UPLOADS_BUCKET = "uploads";

const g = globalThis as unknown as { __neonS3?: S3Client };

export function getS3Client(): S3Client {
  if (!g.__neonS3) {
    const endpoint = process.env.AWS_ENDPOINT_URL_S3;
    const region = process.env.AWS_REGION || "us-east-1";
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

    if (!endpoint || !accessKeyId || !secretAccessKey) {
      throw new Error(
        "Missing Neon Object Storage env vars (AWS_ENDPOINT_URL_S3, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY).",
      );
    }

    g.__neonS3 = new S3Client({
      region,
      endpoint,
      forcePathStyle: true,
      credentials: { accessKeyId, secretAccessKey },
    });
  }
  return g.__neonS3;
}

export async function uploadObject(
  key: string,
  body: string | Uint8Array | Buffer,
  contentType = "application/octet-stream",
  bucket = UPLOADS_BUCKET,
) {
  const client = getS3Client();
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
    }),
  );
}

export async function getObjectText(key: string, bucket = UPLOADS_BUCKET): Promise<string> {
  const client = getS3Client();
  const res = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
  if (!res.Body) throw new Error(`Empty response body for key ${key}`);
  return res.Body.transformToString("utf-8");
}

export async function deleteObject(key: string, bucket = UPLOADS_BUCKET) {
  const client = getS3Client();
  await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
}

export async function getPresignedDownloadUrl(
  key: string,
  expiresInSeconds = 300,
  bucket = UPLOADS_BUCKET,
): Promise<string> {
  const client = getS3Client();
  return getSignedUrl(client, new GetObjectCommand({ Bucket: bucket, Key: key }), {
    expiresIn: expiresInSeconds,
  });
}
