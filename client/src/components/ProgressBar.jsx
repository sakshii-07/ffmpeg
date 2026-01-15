import React from 'react';

const ProgressBar = ({ progress, status }) => {
    return (
        <div className="w-full mt-4">
            <div className="flex justify-between mb-2">
                <span className="text-sm font-medium text-text-secondary capitalize">{status || 'Processing...'}</span>
                <span className="text-sm font-bold text-accent-primary">{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-bg-secondary rounded-full h-2.5 overflow-hidden">
                <div
                    className="bg-accent-gradient h-2.5 rounded-full transition-all duration-300 ease-out"
                    style={{ width: `${progress}%` }}
                ></div>
            </div>
        </div>
    );
};

export default ProgressBar;
