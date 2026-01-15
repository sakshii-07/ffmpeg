import React, { useState, useEffect } from 'react';
import { Play, Settings, Scissors, FileOutput, CheckCircle, AlertCircle, Download } from 'lucide-react';
import ProgressBar from './ProgressBar';

const Dashboard = ({ file, fileMetadata, onReset }) => {
    const [activeTab, setActiveTab] = useState('convert');
    const [jobStatus, setJobStatus] = useState(null); // idle, processing, completed, error
    const [progress, setProgress] = useState(0);
    const [error, setError] = useState(null);
    const [outputFile, setOutputFile] = useState(null);
    const [uploadedFilePath, setUploadedFilePath] = useState(null);

    // Conversion State
    const [targetFormat, setTargetFormat] = useState('mp4');

    // Trim State
    const [startTime, setStartTime] = useState('0');
    const [endTime, setEndTime] = useState('10');

    // SSE for progress updates
    useEffect(() => {
        if (jobStatus === 'processing') {
            const eventSource = new EventSource('http://localhost:3000/api/events');

            eventSource.onmessage = (event) => {
                const data = JSON.parse(event.data);
                if (data.status === 'processing') {
                    setProgress(data.progress || 0);
                } else if (data.status === 'completed') {
                    setJobStatus('completed');
                    setOutputFile(data.outputFile);
                    setProgress(100);
                    eventSource.close();
                } else if (data.status === 'error') {
                    setJobStatus('error');
                    setError(data.error);
                    eventSource.close();
                }
            };

            return () => {
                eventSource.close();
            };
        }
    }, [jobStatus]);

    const uploadFile = async () => {
        const formData = new FormData();
        formData.append('file', file);

        const uploadRes = await fetch('http://localhost:3000/api/upload', {
            method: 'POST',
            body: formData
        });
        const uploadData = await uploadRes.json();

        if (!uploadRes.ok) throw new Error(uploadData.error || 'Upload failed');

        setUploadedFilePath(uploadData.file.path);
        return uploadData.file.path;
    };

    const handleConvert = async () => {
        setJobStatus('processing');
        setProgress(0);
        setError(null);

        try {
            // Upload first if not already uploaded
            const filePath = uploadedFilePath || await uploadFile();

            // Then start conversion
            const convertRes = await fetch('http://localhost:3000/api/convert', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    filePath: filePath,
                    format: targetFormat
                })
            });
            const convertData = await convertRes.json();

            if (!convertRes.ok) throw new Error(convertData.error || 'Conversion failed');

            // Job started, SSE will pick up progress

        } catch (err) {
            setJobStatus('error');
            setError(err.message);
        }
    };

    const handleTrim = async () => {
        setJobStatus('processing');
        setProgress(0);
        setError(null);

        try {
            // Upload first if not already uploaded
            const filePath = uploadedFilePath || await uploadFile();

            // Then start trimming
            const trimRes = await fetch('http://localhost:3000/api/trim', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    filePath: filePath,
                    startTime: startTime,
                    endTime: endTime
                })
            });
            const trimData = await trimRes.json();

            if (!trimRes.ok) throw new Error(trimData.error || 'Trim failed');

            // Job started, SSE will pick up progress

        } catch (err) {
            setJobStatus('error');
            setError(err.message);
        }
    };

    return (
        <div style={{ width: '100%', maxWidth: '72rem', margin: '0 auto', padding: '1.5rem' }} className="animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2 style={{
                    fontSize: '1.875rem',
                    fontWeight: 'bold',
                    background: 'linear-gradient(to right, #60a5fa, #a78bfa)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text'
                }}>
                    Media Workspace
                </h2>
                <button onClick={onReset} className="btn-secondary" style={{ fontSize: '0.875rem' }}>
                    Process New File
                </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
                {/* Left Column: Preview & Info */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                    {/* Preview */}
                    <div className="glass-panel" style={{ padding: '1rem', height: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0, 0, 0, 0.4)' }}>
                        {file && (
                            <video
                                src={URL.createObjectURL(file)}
                                controls
                                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                            />
                        )}
                    </div>

                    {/* File Details */}
                    <div className="glass-panel" style={{ padding: '1.5rem' }}>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Settings size={20} style={{ color: 'var(--color-accent-primary)' }} />
                            File Details
                        </h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
                            <div>
                                <span style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>Name</span>
                                <span style={{ color: 'var(--color-text-primary)' }}>{file.name}</span>
                            </div>
                            <div>
                                <span style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>Size</span>
                                <span style={{ color: 'var(--color-text-primary)' }}>{(file.size / (1024 * 1024)).toFixed(2)} MB</span>
                            </div>
                            <div>
                                <span style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>Type</span>
                                <span style={{ color: 'var(--color-text-primary)' }}>{file.type}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Control Panel */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div className="glass-panel" style={{ padding: '1.5rem' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '1rem' }}>
                            {['convert', 'trim', 'compress'].map(tab => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    style={{
                                        padding: '0.5rem 1rem',
                                        borderRadius: '0.5rem',
                                        fontSize: '0.875rem',
                                        fontWeight: '500',
                                        textTransform: 'capitalize',
                                        transition: 'all 0.2s',
                                        backgroundColor: activeTab === tab ? 'var(--color-accent-primary)' : 'transparent',
                                        color: activeTab === tab ? 'white' : 'var(--color-text-secondary)',
                                        border: 'none',
                                        cursor: 'pointer'
                                    }}
                                >
                                    {tab}
                                </button>
                            ))}
                        </div>

                        {activeTab === 'convert' && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: 'var(--color-text-secondary)', marginBottom: '0.5rem' }}>Target Format</label>
                                    <select
                                        value={targetFormat}
                                        onChange={(e) => setTargetFormat(e.target.value)}
                                        style={{
                                            width: '100%',
                                            backgroundColor: 'var(--color-bg-secondary)',
                                            border: '1px solid var(--glass-border)',
                                            borderRadius: '0.5rem',
                                            padding: '0.75rem',
                                            color: 'white',
                                            outline: 'none'
                                        }}
                                    >
                                        <option value="mp4">MP4 (H.264)</option>
                                        <option value="mp3">MP3 (Audio)</option>
                                        <option value="gif">GIF</option>
                                        <option value="webm">WebM</option>
                                        <option value="avi">AVI</option>
                                    </select>
                                </div>

                                <button
                                    onClick={handleConvert}
                                    disabled={jobStatus === 'processing'}
                                    className="btn-primary"
                                    style={{ width: '100%' }}
                                >
                                    {jobStatus === 'processing' ? 'Processing...' : 'Start Conversion'}
                                </button>
                            </div>
                        )}

                        {activeTab === 'trim' && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: 'var(--color-text-secondary)', marginBottom: '0.5rem' }}>Start Time (seconds)</label>
                                    <input
                                        type="number"
                                        value={startTime}
                                        onChange={(e) => setStartTime(e.target.value)}
                                        min="0"
                                        step="0.1"
                                        style={{
                                            width: '100%',
                                            backgroundColor: 'var(--color-bg-secondary)',
                                            border: '1px solid var(--glass-border)',
                                            borderRadius: '0.5rem',
                                            padding: '0.75rem',
                                            color: 'white',
                                            outline: 'none'
                                        }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: 'var(--color-text-secondary)', marginBottom: '0.5rem' }}>End Time (seconds)</label>
                                    <input
                                        type="number"
                                        value={endTime}
                                        onChange={(e) => setEndTime(e.target.value)}
                                        min="0"
                                        step="0.1"
                                        style={{
                                            width: '100%',
                                            backgroundColor: 'var(--color-bg-secondary)',
                                            border: '1px solid var(--glass-border)',
                                            borderRadius: '0.5rem',
                                            padding: '0.75rem',
                                            color: 'white',
                                            outline: 'none'
                                        }}
                                    />
                                </div>

                                <button
                                    onClick={handleTrim}
                                    disabled={jobStatus === 'processing'}
                                    className="btn-primary"
                                    style={{ width: '100%', gap: '0.5rem' }}
                                >
                                    <Scissors size={18} />
                                    {jobStatus === 'processing' ? 'Trimming...' : 'Trim Video'}
                                </button>
                            </div>
                        )}

                        {activeTab === 'compress' && (
                            <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--color-text-secondary)' }}>
                                <FileOutput size={32} style={{ margin: '0 auto 0.5rem', opacity: 0.5 }} />
                                <p>Compression feature coming soon.</p>
                            </div>
                        )}
                    </div>

                    {/* Status Panel */}
                    {(jobStatus || error) && (
                        <div className="glass-panel animate-fade-in" style={{ padding: '1.5rem', borderTop: '4px solid var(--color-accent-primary)' }}>
                            {jobStatus === 'error' ? (
                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', color: 'var(--color-error)' }}>
                                    <AlertCircle size={24} />
                                    <div>
                                        <h4 style={{ fontWeight: 'bold', margin: '0 0 0.5rem 0' }}>Error</h4>
                                        <p style={{ fontSize: '0.875rem', opacity: 0.8, margin: 0 }}>{error}</p>
                                    </div>
                                </div>
                            ) : jobStatus === 'completed' ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--color-success)' }}>
                                        <CheckCircle size={24} />
                                        <h4 style={{ fontWeight: 'bold', margin: 0 }}>Completed Successfully</h4>
                                    </div>
                                    <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', margin: 0 }}>
                                        Your file has been processed.
                                    </p>
                                    <a
                                        href={`http://localhost:3000/uploads/${outputFile}`}
                                        download
                                        className="btn-primary"
                                        style={{ width: '100%', textDecoration: 'none', gap: '0.5rem' }}
                                    >
                                        <Download size={18} /> Download Result
                                    </a>
                                </div>
                            ) : (
                                <ProgressBar progress={progress} status={activeTab === 'convert' ? 'Converting...' : 'Trimming...'} />
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
