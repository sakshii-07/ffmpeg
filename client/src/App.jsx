import React, { useState } from 'react';
import DropZone from './components/DropZone';
import Dashboard from './components/Dashboard';

function App() {
  const [file, setFile] = useState(null);

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary p-4 md:p-8">
      {/* Background Elements for "Premium" feel */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent-primary rounded-full blur-[120px] opacity-10"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent-secondary rounded-full blur-[120px] opacity-10"></div>
      </div>

      <div className="max-w-7xl mx-auto">
        {!file ? (
          <div className="flex flex-col items-center justify-center min-h-[80vh] animate-fade-in">
            <div className="text-center mb-12">
              <h1 className="text-5xl md:text-6xl font-extrabold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-600">
                FFmpeg Studio
              </h1>
              <p className="text-xl text-text-secondary max-w-2xl mx-auto">
                Professional grade multimedia processing right in your browser.
                <br />
                Powered by your local FFmpeg.
              </p>
            </div>
            <div className="w-full max-w-2xl">
              <DropZone onFileSelected={setFile} />
            </div>
          </div>
        ) : (
          <Dashboard
            file={file}
            onReset={() => setFile(null)}
          />
        )}
      </div>
    </div>
  );
}

export default App;
