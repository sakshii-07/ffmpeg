const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const ffmpegService = require('../ffmpegService');
const { v4: uuidv4 } = require('uuid'); // Need to install uuid, or just use Date.now() for simplicity if uuid not available

// Configure Multer
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(__dirname, '../uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir);
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({ storage: storage });

// In-memory store for active jobs and SSE clients
const jobs = {};
const clients = {};

// SSE Endpoint
router.get('/events', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    const clientId = Date.now().toString();
    clients[clientId] = res;

    req.on('close', () => {
        delete clients[clientId];
    });
});

const sendProgress = (jobId, data) => {
    // Broadcast to all connected clients (simplification, ideally should target specific user)
    // For local desktop app, single user is fine.
    Object.values(clients).forEach(client => {
        client.write(`data: ${JSON.stringify({ jobId, ...data })}\n\n`);
    });
};

router.post('/upload', upload.single('file'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }

    try {
        const metadata = await ffmpegService.getFileMetadata(req.file.path);
        res.json({
            message: 'File uploaded successfully',
            file: req.file,
            metadata: metadata
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to read file metadata', details: error.message });
    }
});

router.post('/convert', async (req, res) => {
    const { filePath, format } = req.body;
    if (!filePath || !format) return res.status(400).json({ error: 'Missing parameters' });

    const jobId = Date.now().toString(); // simple ID
    const outputFilename = `converted-${jobId}.${format}`;
    const outputPath = path.join(__dirname, '../uploads', outputFilename);

    res.json({ jobId, message: 'Conversion started', outputFile: outputFilename });

    try {
        await ffmpegService.convertFile(filePath, outputPath, format, (progress) => {
            sendProgress(jobId, { status: 'processing', progress: progress.percent });
        });
        sendProgress(jobId, { status: 'completed', outputFile: outputFilename });
    } catch (err) {
        sendProgress(jobId, { status: 'error', error: err.message });
    }
});

// Trim endpoint
router.post('/trim', async (req, res) => {
    const { filePath, startTime, endTime } = req.body;
    if (!filePath || !startTime || !endTime) {
        return res.status(400).json({ error: 'Missing parameters' });
    }

    const jobId = Date.now().toString();
    const outputFilename = `trimmed-${jobId}.mp4`;
    const outputPath = path.join(__dirname, '../uploads', outputFilename);

    res.json({ jobId, message: 'Trimming started', outputFile: outputFilename });

    try {
        const duration = parseFloat(endTime) - parseFloat(startTime);
        await ffmpegService.processVideo(filePath, outputPath, {
            startTime: parseFloat(startTime),
            duration: duration
        }, (progress) => {
            sendProgress(jobId, { status: 'processing', progress: progress.percent });
        });
        sendProgress(jobId, { status: 'completed', outputFile: outputFilename });
    } catch (err) {
        sendProgress(jobId, { status: 'error', error: err.message });
    }
});

// Add other operations similarly...

module.exports = router;
