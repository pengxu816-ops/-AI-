
import React from 'react';
import { VideoAnalysis } from '../types';

interface VideoAnalyzerProps {
  analysis: VideoAnalysis | null;
  loading: boolean;
}

const VideoAnalyzer: React.FC<VideoAnalyzerProps> = ({ analysis, loading }) => {
  if (loading) {
    return (
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="glass p-12 rounded-3xl flex flex-col items-center justify-center space-y-6 border-blue-500/20 shadow-xl shadow-blue-500/5 overflow-hidden relative">
          {/* Background Ambient Glow */}
          <div className="absolute -inset-10 bg-blue-600/5 blur-3xl rounded-full"></div>
          
          <div className="relative z-10">
            <div className="relative w-20 h-20">
              {/* Outer Spinner */}
              <div className="absolute inset-0 border-4 border-blue-500/10 border-t-blue-500 rounded-full animate-spin"></div>
              {/* Inner Pulse */}
              <div className="absolute inset-4 bg-blue-600/10 rounded-full animate-pulse flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="text-center relative z-10">
            <h3 className="text-xl font-bold text-white mb-2 tracking-tight">AI 正在深度掃描影片內容</h3>
            <p className="text-slate-400 text-sm max-w-sm mx-auto leading-relaxed">
              正在解構影片架構、分析視覺特徵與提取技術中繼數據，這可能需要幾秒鐘...
            </p>
          </div>
          
          <div className="w-full max-w-md space-y-4 relative z-10">
            <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-blue-500 to-purple-500 animate-progress"></div>
            </div>
            <div className="flex justify-between text-[10px] text-slate-500 font-mono uppercase tracking-widest">
              <span className="flex items-center gap-2">
                <div className="w-1 h-1 bg-blue-500 rounded-full animate-pulse"></div>
                Initializing Engine
              </span>
              <span className="flex items-center gap-2">
                Analyzing Semantic
                <div className="w-1 h-1 bg-purple-500 rounded-full animate-pulse"></div>
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!analysis) return null;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 space-y-6">
      <div className="glass p-8 rounded-2xl shadow-2xl relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl"></div>
        <h2 className="text-2xl font-bold mb-4">{analysis.title}</h2>
        <p className="text-slate-400 leading-relaxed mb-6">{analysis.summary}</p>
        
        <div className="flex flex-wrap gap-2 mb-8">
          {analysis.tags.map((tag, i) => (
            <span key={i} className="px-3 py-1 bg-slate-800 text-slate-300 text-xs rounded-full border border-slate-700">
              #{tag}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-slate-800 pt-8">
          <div>
            <h4 className="text-sm font-bold text-blue-400 uppercase tracking-widest mb-4">優化建議</h4>
            <ul className="space-y-3">
              {analysis.recommendations.map((rec, i) => (
                <li key={i} className="flex gap-3 text-sm text-slate-300">
                  <svg className="w-5 h-5 text-blue-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  {rec}
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-bold text-purple-400 uppercase tracking-widest mb-4">最佳下載選項</h4>
              <div className="flex flex-wrap gap-3">
                {analysis.qualityOptions.map((q, i) => (
                  <div key={i} className="px-3 py-2 bg-slate-900 rounded-lg text-xs font-mono border border-slate-800 text-slate-400">
                    {q}
                  </div>
                ))}
              </div>
            </div>
            <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-800">
              <h5 className="text-[10px] text-slate-500 font-bold uppercase mb-2">技術參數</h5>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <div className="text-[10px] text-slate-600">格式</div>
                  <div className="text-xs text-white">{analysis.technicalDetails.format}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-600">最高畫質</div>
                  <div className="text-xs text-white">{analysis.technicalDetails.resolution}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-600">建議位元率</div>
                  <div className="text-xs text-white">{analysis.technicalDetails.bitrate}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoAnalyzer;
