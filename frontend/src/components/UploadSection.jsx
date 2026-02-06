import React, { useState } from 'react';
import api from '../api';

const UploadSection = ({ onUploadComplete }) => {
    const [jobTitle, setJobTitle] = useState('');
    const [jobDesc, setJobDesc] = useState('');
    const [files, setFiles] = useState([]);
    const [loadingJob, setLoadingJob] = useState(false);
    const [loadingCV, setLoadingCV] = useState(false);
    const [jobUploaded, setJobUploaded] = useState(false);
    const [uploadStatus, setUploadStatus] = useState('');
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = React.useRef(null);

    const handleJobSubmit = async (e) => {
        e.preventDefault();
        setLoadingJob(true);
        try {
            await api.post('/upload-job', { title: jobTitle, description: jobDesc });
            setJobUploaded(true);
            setUploadStatus('Job Description Analyzed & Saved!');
        } catch (error) {
            console.error(error);
            setUploadStatus('Error uploading Job Description.');
        } finally {
            setLoadingJob(false);
        }
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files.length > 0) {
            setFiles(prev => [...prev, ...Array.from(e.target.files)]);
        }
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);

        if (!jobUploaded) {
            alert("Please set the Job Context (Step 1) first before uploading CVs.");
            return;
        }

        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            const droppedFiles = Array.from(e.dataTransfer.files).filter(file => file.type === 'application/pdf');
            if (droppedFiles.length !== e.dataTransfer.files.length) {
                alert("Only PDF files are allowed.");
            }
            setFiles(prev => [...prev, ...droppedFiles]);
        }
    };

    const onBrowseClick = () => {
        if (!jobUploaded) {
            alert("Please set the Job Context (Step 1) first before uploading CVs.");
            return;
        }
        fileInputRef.current.click();
    };

    const removeFile = (index) => {
        setFiles(prev => prev.filter((_, i) => i !== index));
    };

    const handleCVSubmit = async (e) => {
        e.preventDefault();
        if (files.length === 0) return;

        setLoadingCV(true);
        setUploadStatus('Processing CVs... This may take a moment for bulk uploads.');

        const formData = new FormData();
        files.forEach(file => {
            formData.append('files', file);
        });

        try {
            const res = await api.post('/upload-cvs', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setUploadStatus(`Success! Processed ${res.data.processed_count} CVs.`);
            setFiles([]); // Clear files after upload
            onUploadComplete(); // Trigger refresh of results
        } catch (error) {
            console.error(error);
            setUploadStatus('Error processing CVs.');
        } finally {
            setLoadingCV(false);
        }
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            {/* Job Description Section */}
            <div className="glass-panel p-6 rounded-2xl relative overflow-hidden transition-all hover:shadow-[0_0_40px_rgba(59,130,246,0.15)]">
                <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    <span className="bg-blue-500 w-2 h-8 rounded-full"></span>
                    1. Job Context
                </h2>
                <form onSubmit={handleJobSubmit} className="space-y-4">
                    <div>
                        <label className="block text-gray-400 text-sm mb-1">Job Title</label>
                        <input
                            type="text"
                            className="w-full glass-input rounded-lg p-3 text-white transition-all focus:ring-2 focus:ring-blue-500/50"
                            placeholder="e.g. Senior Python Developer"
                            value={jobTitle}
                            onChange={(e) => setJobTitle(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-gray-400 text-sm mb-1">Description</label>
                        <textarea
                            className="w-full glass-input rounded-lg p-3 h-40 text-white transition-all focus:ring-2 focus:ring-blue-500/50"
                            placeholder="Paste the full job description here..."
                            value={jobDesc}
                            onChange={(e) => setJobDesc(e.target.value)}
                            required
                        />
                    </div>
                    <button
                        disabled={loadingJob || jobUploaded}
                        className={`w-full py-3 rounded-xl font-semibold transition-all duration-300 ${jobUploaded
                            ? 'bg-green-500/20 text-green-400 border border-green-500/50 cursor-default'
                            : 'bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white shadow-lg shadow-blue-500/30'
                            }`}
                    >
                        {loadingJob ? 'Analyzing...' : jobUploaded ? 'Job Context Set ✓' : 'Set Job Context'}
                    </button>
                </form>
            </div>

            {/* CV Upload Section */}
            <div className={`glass-panel p-6 rounded-2xl transition-all ${!jobUploaded ? 'opacity-80' : 'hover:shadow-[0_0_40px_rgba(139,92,246,0.15)]'}`}>
                <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    <span className="bg-purple-500 w-2 h-8 rounded-full"></span>
                    2. Upload Candidates
                </h2>
                <div className="h-full flex flex-col">
                    <div
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={`flex-1 border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-8 transition-colors relative group cursor-pointer
                            ${isDragging
                                ? 'border-purple-400 bg-purple-500/10'
                                : 'border-gray-600 hover:border-purple-500 hover:bg-white/5'
                            }
                        `}
                        onClick={onBrowseClick}
                    >
                        <input
                            type="file"
                            multiple
                            accept=".pdf"
                            onChange={handleFileChange}
                            ref={fileInputRef}
                            className="hidden"
                            onClick={(e) => e.stopPropagation()}
                        />
                        <div className={`text-4xl mb-4 transition-transform ${isDragging ? 'scale-110' : 'group-hover:scale-110'}`}>📄</div>
                        <p className="text-gray-300 font-medium">Drag & Drop Resumes Here</p>

                        <div className="flex items-center gap-2 my-3 w-full justify-center">
                            <span className="h-px bg-gray-600 flex-1 max-w-[60px]"></span>
                            <span className="text-gray-500 text-sm">OR</span>
                            <span className="h-px bg-gray-600 flex-1 max-w-[60px]"></span>
                        </div>

                        <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); onBrowseClick(); }}
                            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-sm transition-colors"
                        >
                            Browse Files
                        </button>

                        {files.length > 0 && (
                            <div className="mt-4 w-full max-h-40 overflow-y-auto pr-2 custom-scrollbar" onClick={(e) => e.stopPropagation()}>
                                <p className="text-xs text-gray-400 mb-2 font-semibold uppercase tracking-wider">{files.length} Files Selected:</p>
                                <div className="space-y-2">
                                    {files.map((file, idx) => (
                                        <div key={idx} className="flex items-center justify-between bg-white/5 p-2 rounded text-sm text-gray-300">
                                            <span className="truncate max-w-[80%]">{file.name}</span>
                                            <button
                                                onClick={() => removeFile(idx)}
                                                className="text-red-400 hover:text-red-300 px-2"
                                            >×</button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <button
                        onClick={handleCVSubmit}
                        disabled={loadingCV || files.length === 0}
                        className={`w-full mt-6 py-3 rounded-xl font-semibold transition-all
                            ${loadingCV || files.length === 0
                                ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                                : 'bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 text-white shadow-lg shadow-purple-500/30'
                            }
                        `}
                    >
                        {loadingCV ? 'Processing via AI...' : 'Analyze Candidates'}
                    </button>

                    {uploadStatus && (
                        <p className={`text-center mt-3 text-sm ${uploadStatus.includes('Error') ? 'text-red-400' : 'text-blue-300'} animate-pulse`}>
                            {uploadStatus}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default UploadSection;
