import React from 'react';

const ResultsDashboard = ({ candidates }) => {

    const getScoreColor = (score) => {
        if (score >= 85) return 'text-emerald-400';
        if (score >= 70) return 'text-yellow-400';
        if (score >= 50) return 'text-blue-400';
        return 'text-red-400';
    };

    const handleViewCV = (path) => {
        // Construct full URL (assuming backend is on localhost:8000)
        // In producton, use env var
        const backendUrl = 'http://localhost:8000';
        window.open(`${backendUrl}${path}`, '_blank');
    };

    const getProgressColor = (score) => {
        if (score >= 85) return 'bg-emerald-500';
        if (score >= 70) return 'bg-yellow-500';
        if (score >= 50) return 'bg-blue-500';
        return 'bg-red-500';
    };

    return (
        <div className="glass-panel rounded-2xl p-8 animate-fade-in-up">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center justify-between">
                <span>Results Dashboard</span>
                <span className="text-sm font-normal text-gray-400 bg-white/5 px-3 py-1 rounded-full">
                    {candidates.length} Candidates Processed
                </span>
            </h2>

            {candidates.length === 0 ? (
                <div className="text-center py-20 text-gray-500">
                    <p className="text-lg">No results yet. Upload candidates to begin analysis.</p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="text-gray-400 text-sm border-b border-gray-700">
                                <th className="p-4 font-medium">Candidate Profile</th>
                                <th className="p-4 font-medium">Match Status</th>
                                <th className="p-4 font-medium">AI Match Score</th>
                                <th className="p-4 font-medium">Skills Identified</th>
                                <th className="p-4 font-medium">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800">
                            {candidates.map((c) => (
                                <tr key={c.id} className="group hover:bg-white/5 transition-colors">
                                    <td className="p-4">
                                        <div>
                                            <p className="font-bold text-white text-lg">{c.name}</p>
                                            <p className="text-gray-400 text-sm">{c.email}</p>
                                            {c.phone && <p className="text-gray-500 text-xs">{c.phone}</p>}
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getScoreColor(c.match_score).replace('text-', 'border-').replace('400', '500/30')} bg-white/5 ${getScoreColor(c.match_score)}`}>
                                            {c.status_label}
                                        </span>
                                    </td>
                                    <td className="p-4 min-w-[200px]">
                                        <div className="flex items-center gap-3">
                                            <span className={`font-bold text-xl ${getScoreColor(c.match_score)}`}>
                                                {c.match_score.toFixed(1)}%
                                            </span>
                                            <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full ${getProgressColor(c.match_score)} transition-all duration-1000`}
                                                    style={{ width: `${c.match_score}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex flex-wrap gap-2">
                                            {c.skills && c.skills.length > 0 ? c.skills.slice(0, 4).map((skill, idx) => (
                                                <span key={idx} className="text-xs bg-blue-500/10 text-blue-300 px-2 py-1 rounded">
                                                    {skill}
                                                </span>
                                            )) : <span className="text-gray-600 text-xs italic">No skills extracted</span>}
                                            {c.skills && c.skills.length > 4 && (
                                                <span className="text-xs text-gray-500 px-1">+{c.skills.length - 4}</span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        {c.file_path ? (
                                            <button
                                                onClick={() => handleViewCV(c.file_path)}
                                                className="text-xs bg-gray-700 hover:bg-gray-600 text-white px-3 py-2 rounded transition-colors"
                                            >
                                                View PDF
                                            </button>
                                        ) : (
                                            <span className="text-gray-600 text-xs">N/A</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default ResultsDashboard;
