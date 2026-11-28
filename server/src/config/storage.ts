import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

// Neon Object Storage speaks the S3 API. Credentials, endpoint and region come from the standard
// AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_ENDPOINT_URL_S3 and AWS_REGION env vars.
const s3 = new S3Client({ forcePathStyle: true }); // Neon requires path-style addressing

/** public_read bucket that holds menu photos */
export const MENU_IMAGES_BUCKET = process.env.MENU_IMAGES_BUCKET || "menu-images";

/** Uploads a file and returns the public URL to store in the database. */
export async function uploadPublicFile(key: string, body: Buffer, contentType: string): Promise<string> {
  await s3.send(new PutObjectCommand({
    Bucket: MENU_IMAGES_BUCKET,
    Key: key,
    Body: body,
    ContentType: contentType,
    CacheControl: "public, max-age=31536000, immutable", // every upload gets a new key, so it never changes
  }));
  const endpoint = (process.env.AWS_ENDPOINT_URL_S3 || "").replace(/\/+$/, "");
  return `${endpoint}/${MENU_IMAGES_BUCKET}/${key.split("/").map(encodeURIComponent).join("/")}`;
}
