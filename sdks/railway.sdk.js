import { randomUUID } from 'node:crypto';
import { storageConfig } from '../config/storage.config.js';
import { GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';

class RailwayBucketSDK {
    constructor() {
        const missingConfig = Object.entries({
            RAILWAY_BUCKET_ENDPOINT: storageConfig.endpoint,
            RAILWAY_BUCKET_NAME: storageConfig.bucketName,
            RAILWAY_BUCKET_ACCESS_KEY_ID: storageConfig.accessKeyId,
            RAILWAY_BUCKET_SECRET_ACCESS_KEY: storageConfig.secretAccessKey,
        })
            .filter(([, value]) => !value)
            .map(([name]) => name);

        if (missingConfig.length) {
            throw new Error(`Missing required storage configuration: ${missingConfig.join(', ')}`);
        }

        this.client = new S3Client({
            endpoint: storageConfig.endpoint,
            region: storageConfig.region,
            forcePathStyle: true,
            credentials: {
                accessKeyId: storageConfig.accessKeyId,
                secretAccessKey: storageConfig.secretAccessKey,
            },
        });
    }

    async uploadFile(file) {
        const fileName = randomUUID();
        await this.client.send(new PutObjectCommand({
            Bucket: storageConfig.bucketName,
            Key: fileName,
            Body: file.buffer,
            ContentType: file.mimetype,
            CacheControl: 'public, max-age=31536000, immutable',
        }));
        return fileName;
    }

    async getFile(fileName) {
        return this.client.send(new GetObjectCommand({
            Bucket: storageConfig.bucketName,
            Key: fileName,
        }));
    }
}

export default new RailwayBucketSDK();