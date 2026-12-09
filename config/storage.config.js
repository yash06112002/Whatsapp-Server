import { configDotenv } from 'dotenv';
configDotenv();

export const storageConfig = {
    endpoint: process.env.RAILWAY_BUCKET_ENDPOINT,
    region: process.env.RAILWAY_BUCKET_REGION || 'us-east-1',
    bucketName: process.env.RAILWAY_BUCKET_NAME,
    accessKeyId: process.env.RAILWAY_BUCKET_ACCESS_KEY_ID,
    secretAccessKey: process.env.RAILWAY_BUCKET_SECRET_ACCESS_KEY,
};