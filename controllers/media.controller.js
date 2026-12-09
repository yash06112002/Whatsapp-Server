import express from 'express';
import multer from 'multer';
import { pipeline } from 'node:stream/promises';
import { getFile, uploadFile } from '../services/storage.service.js';

const router = express.Router();
const multerStorage = multer.memoryStorage();
const upload = multer({ storage: multerStorage });

router.get('/', (req, res) => {
    res.send('Media Controller is running');
});

router.post('/upload', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).send('No file uploaded.');
        }
        const fileName = await uploadFile(req.file);
        const filePath = `${req.protocol}://${req.get('host')}/media/files/${fileName}`;
        res.status(200).json({ success: true, filePath });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

router.get('/files/:fileName', async (req, res) => {
    try {
        const file = await getFile(req.params.fileName);
        if (file.ContentType) {
            res.setHeader('Content-Type', file.ContentType);
        }
        if (file.ContentLength !== undefined) {
            res.setHeader('Content-Length', file.ContentLength);
        }
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        await pipeline(file.Body, res);
    } catch (error) {
        if (!res.headersSent && (error.$metadata?.httpStatusCode === 404 || error.name === 'NoSuchKey')) {
            return res.status(404).send('File not found.');
        }
        if (res.headersSent) {
            res.destroy(error);
            return;
        }
        console.error('Download error:', error);
        res.status(500).send('File download failed.');
    }
});

export default router;
