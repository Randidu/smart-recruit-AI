import React, { useState, useEffect } from 'react';
import UploadSection from './components/UploadSection';
import ResultsDashboard from './components/ResultsDashboard';
import api from './api';

function App() {
  const [candidates, setCandidates] = useState([]);

  const fetchResults = async () => {
    try {
      const res = await api.get('/results');
      setCandidates(res.data);
    } catch (error) {
      console.error("Error fetching results", error);
    }
  };

  useEffect(() => {
    fetchResults();
  }, []);

  return (
    <div className="min-h-screen bg-slate-900 text-white selection:bg-purple-500 selection:text-white pb-20">

      {/* Background Gradients */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/20 rounded-full blur-[120px]"></div>
      </div>

      <header className="py-8 px-6 md:px-12 border-b border-white/5 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight">SmartRecruit <span className="text-purple-400 font-light">AI</span></h1>
          </div>
          <a href="#" className="hidden md:block text-sm text-gray-400 hover:text-white transition-colors">Documentation</a>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 md:px-12 py-12 space-y-12">

        <div className="text-center max-w-3xl mx-auto mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-blue-300 via-white to-purple-300">
            Find Your Next Star Employee
          </h1>
          <p className="text-gray-400 text-lg">
            Upload a job description and potential resumes. Our AI will rank them by relevance and extract key details instantly.
          </p>
        </div>

        <UploadSection onUploadComplete={fetchResults} />

        <ResultsDashboard candidates={candidates} />

      </main>
    </div>
  );
}

export default App;
