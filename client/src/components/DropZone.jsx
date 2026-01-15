import React, { useCallback, useState } from 'react';
import { Upload, FileVideo, Music } from 'lucide-react';

const DropZone = ({ onFileSelected }) => {
    const [isDragging, setIsDragging] = useState(false);

    const handleDragOver = useCallback((e) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        setIsDragging(false);

        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            onFileSelected(e.dataTransfer.files[0]);
        }
    }, [onFileSelected]);

    const handleFileInput = (e) => {
        if (e.target.files && e.target.files.length > 0) {
            onFileSelected(e.target.files[0]);
        }
    };

    return (
        <div
            className={`glass-panel flex flex-col items-center justify-center p-12 border-2 border-dashed transition-all duration-300 cursor-pointer
        ${isDragging ? 'border-accent-primary bg-bg-surface' : 'border-glass-border hover:border-text-secondary'}
      `}
            style={{ minHeight: '400px' }}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => document.getElementById('fileInput').click()}
        >
            <input
                type="file"
                id="fileInput"
                className="hidden"
                onChange={handleFileInput}
                accept="video/*,audio/*"
            />

            <div className={`p-6 rounded-full bg-bg-secondary mb-6 transition-transform duration-300 ${isDragging ? 'scale-110' : ''}`}>
                <Upload size={48} className="text-accent-primary" />
            </div>

            <h2 className="text-2xl font-bold mb-2">Drag & Drop Media</h2>
            <p className="text-text-secondary mb-8 text-center max-w-md">
                Support for MP4, MKV, MP3, AVI, and other common formats.
                <br />
                Processing happens locally on your machine.
            </p>

            <button className="btn-primary flex items-center gap-2">
                <FileVideo size={20} />
                <span>Select File</span>
            </button>
        </div>
    );
};

export default DropZone;
