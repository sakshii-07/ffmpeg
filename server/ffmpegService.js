const ffmpeg = require('fluent-ffmpeg');
const fs = require('fs');
const path = require('path');

// Ensure ffmpeg is in PATH or set it here if needed
// ffmpeg.setFfmpegPath('...');

exports.getFileMetadata = (filePath) => {
    return new Promise((resolve, reject) => {
        ffmpeg.ffprobe(filePath, (err, metadata) => {
            if (err) return reject(err);
            resolve(metadata);
        });
    });
};

exports.convertFile = (inputPath, outputPath, format, onProgress) => {
    return new Promise((resolve, reject) => {
        ffmpeg(inputPath)
            .toFormat(format)
            .on('progress', (progress) => {
                if (onProgress) onProgress(progress);
            })
            .on('end', () => resolve(outputPath))
            .on('error', (err) => reject(err))
            .save(outputPath);
    });
};

exports.processVideo = (inputPath, outputPath, options, onProgress) => {
    // options can contain: startTime, duration, filters...
    return new Promise((resolve, reject) => {
        let command = ffmpeg(inputPath);

        if (options.startTime) command.setStartTime(options.startTime);
        if (options.duration) command.setDuration(options.duration);
        if (options.videoBitrate) command.videoBitrate(options.videoBitrate);
        if (options.audioBitrate) command.audioBitrate(options.audioBitrate);
        // Add more options as needed

        command
            .on('progress', (progress) => {
                if (onProgress) onProgress(progress);
            })
            .on('end', () => resolve(outputPath))
            .on('error', (err) => reject(err))
            .save(outputPath);
    });
};
