import railwayBucketSDK from '../sdks/railway.sdk.js';

export const uploadFile = async (file) => {
    try {
        return await railwayBucketSDK.uploadFile(file);
    } catch (error) {
        throw new Error(`File upload failed: ${error.message}`);
    }
};

export const getFile = async (fileName) => railwayBucketSDK.getFile(fileName);