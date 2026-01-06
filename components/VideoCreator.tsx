
import React, { useState } from 'react';
import { SmartAnalysisResult, PromptEngineeringResult } from '../types';
import { step1AnalyzeIdea, step2GeneratePrompt, step3ExecuteVideo } from '../services/geminiService';

const VideoCreator: React.FC = () => {
  const [idea, setIdea] = useState('');
  const [step, setStep] = useState(1);
  const [loadingStep, setLoadingStep] = useState<number | null>(null);
  const [config, setConfig] = useState<{ aspectRatio: '16:9' | '9:16', resolution: '720p' | '1080p' }>({
    aspectRatio: '16:9',
    resolution: '720p'
  });
  
  const [analysis, setAnalysis] = useState<SmartAnalysisResult | null>(null);
  const [promptResult, setPromptResult] = useState<PromptEngineeringResult | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startWorkflow = async () => {
    if (!idea.trim()) return;
    setLoadingStep(1);
    setError(null);
    setAnalysis(null);
    setPromptResult(null);
    setVideoUrl(null);
    
    try {
      const analysisData = await step1AnalyzeIdea(idea);
      setAnalysis(analysisData);
      setStep(2);
      
      setLoadingStep(2);
      const promptData = await step2GeneratePrompt(analysisData);
      setPromptResult(promptData);
    } catch (err: any) {
      setError("AI 工作流中斷：無法獲取模型分析。請檢查網路或重試。");
    } finally {
      setLoadingStep(null);
    }
  };

  const executeGeneration = async () => {
    if (!promptResult) return;
    setLoadingStep(3);
    setError(null);
    setStep(3);
    
    try {
      const url = await step3ExecuteVideo(promptResult.prompt, config);
      setVideoUrl(url);
    } catch (err: any) {
      setError(err?.message || "影片生成失敗。這通常是因為 API Key 權限不足（需使用 Paid 專案）。");
      setStep(2);
    } finally {
      setLoadingStep(null);
    }
  };

  const reset = () => {
    setStep(1);
    setIdea('');
    setAnalysis(null);
    setPromptResult(null);
    setVideoUrl(null);
    setError(null);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* 頂部進度條 */}
      <div className="flex justify-between items-center px-4 md:px-20 relative">
        <div className="absolute top-1/2 left-0 w-full h-0.5 bg-slate-800 -translate-y-1/2 z-0"></div>
        {[1, 2, 3].map((s) => (
          <div key={s} className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center font-bold border-2 transition-all duration-500 ${
            step >= s ? 'bg-blue-600 border-blue-400 text-white shadow-[0_0_20px_rgba(37,99,235,0.4)]' : 'bg-slate-900 border-slate-700 text-slate-500'
          }`}>
            {s}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6">
        {step === 1 && (
          <div className="glass p-8 rounded-3xl space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold flex items-center gap-3">
                <span className="text-blue-400">Step 1.</span> 啟動創意引擎
              </h2>
              <div className="flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full text-[10px] text-amber-400 font-bold uppercase">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" /></svg>
                需要 Paid API Key
              </div>
            </div>
            
            <p className="text-slate-400 text-sm">輸入您的場景描述。建議包含主體、動作、環境與運鏡風格。</p>
            
            <div className="space-y-4">
              <textarea
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                placeholder="例如：一隻戴著耳機的未來派貓咪在光年外的太空艙內操作全息投影面板，電影級照明，8k..."
                className="w-full h-32 bg-slate-900/50 border border-slate-800 rounded-2xl p-4 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all placeholder:text-slate-600 resize-none"
              />
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] text-slate-500 uppercase font-bold px-1">影片比例</label>
                  <select 
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                    value={config.aspectRatio}
                    onChange={(e) => setConfig({...config, aspectRatio: e.target.value as any})}
                  >
                    <option value="16:9">16:9 橫向 (橫版影片)</option>
                    <option value="9:16">9:16 縱向 (短影音/手機)</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] text-slate-500 uppercase font-bold px-1">生成解析度</label>
                  <select 
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                    value={config.resolution}
                    onChange={(e) => setConfig({...config, resolution: e.target.value as any})}
                  >
                    <option value="720p">720p (較快)</option>
                    <option value="1080p">1080p (高品質)</option>
                  </select>
                </div>
              </div>

              <button
                onClick={startWorkflow}
                disabled={loadingStep !== null || !idea.trim()}
                className="w-full py-4 bg-blue-600 hover:bg-blue-500 rounded-2xl font-bold transition-all disabled:opacity-50 shadow-lg shadow-blue-600/20 active:scale-[0.98] group"
              >
                {loadingStep ? (
                   <span className="flex items-center justify-center gap-2">
                     <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                     {loadingStep === 1 ? '分析中...' : '優化提示詞...'}
                   </span>
                ) : '開始 3-Step 自動化生成'}
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="glass p-8 rounded-3xl space-y-8 animate-in slide-in-from-right-4 duration-500">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold flex items-center gap-3">
                <span className="text-blue-400">Phase 1 & 2.</span> 構建完成
              </h2>
              <button onClick={() => setStep(1)} className="text-xs text-slate-500 hover:text-white transition-colors">修改設定</button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800 space-y-4">
                <h4 className="text-xs font-bold text-blue-400 uppercase tracking-widest">智能分析摘要 🧠</h4>
                {analysis ? (
                   <div className="grid grid-cols-1 gap-2 text-xs">
                    {Object.entries(analysis).map(([k, v]) => (
                      <div key={k} className="flex justify-between border-b border-slate-800 pb-1">
                        <span className="text-slate-500 capitalize">{k}</span>
                        <span className="text-slate-200">{v}</span>
                      </div>
                    ))}
                  </div>
                ) : <div className="animate-pulse h-24 bg-slate-800 rounded-xl"></div>}
              </div>

              <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800 space-y-4">
                <h4 className="text-xs font-bold text-purple-400 uppercase tracking-widest">高品質提示詞 🎨</h4>
                {promptResult ? (
                  <div className="space-y-2">
                    <div className="p-3 bg-black/40 rounded-xl border border-white/5 text-xs text-slate-300 italic">
                      "{promptResult.prompt}"
                    </div>
                  </div>
                ) : <div className="animate-pulse h-24 bg-slate-800 rounded-xl"></div>}
              </div>
            </div>

            <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800 space-y-3">
              <h4 className="text-xs font-bold text-green-400 uppercase tracking-widest">Python 腳本預覽 💻</h4>
              {promptResult ? (
                <div className="bg-black/60 p-4 rounded-xl border border-white/5 font-mono text-[10px] text-green-400/80 overflow-x-auto whitespace-pre scrollbar-hide">
                  {promptResult.pythonScript}
                </div>
              ) : <div className="animate-pulse h-16 bg-slate-800 rounded-xl"></div>}
            </div>

            <div className="p-4 bg-blue-500/5 border border-blue-500/10 rounded-2xl text-[11px] text-blue-300 flex items-center gap-3">
              <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <span>注意：影片生成預計耗時 40-90 秒。請確保您已在「AI Studio」彈窗中選擇了具備付費權限的專案 Key。</span>
            </div>

            <button
              onClick={executeGeneration}
              disabled={loadingStep !== null || !promptResult}
              className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 rounded-2xl font-bold transition-all shadow-xl shadow-blue-600/20 flex items-center justify-center gap-3 active:scale-[0.98]"
            >
              立即執行 Veo 3.1 渲染引擎
            </button>
          </div>
        )}

        {step === 3 && (
          <div className="glass p-8 rounded-3xl space-y-6 animate-in zoom-in duration-500 text-center relative overflow-hidden">
            {loadingStep === 3 ? (
              <div className="py-16 space-y-8 relative z-10">
                <div className="relative w-28 h-28 mx-auto">
                   <div className="absolute inset-0 bg-blue-600/10 rounded-full animate-ping"></div>
                   <div className="relative w-full h-full bg-slate-900 rounded-full flex items-center justify-center border-2 border-blue-500/30">
                     <svg className="w-12 h-12 text-blue-500 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
                   </div>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">Veo 引擎渲染中...</h2>
                  <p className="text-slate-400 text-sm mt-3 max-w-xs mx-auto">正在將提示詞轉化為視覺幀。此過程涉及大量雲端運算，請勿關閉視窗。</p>
                </div>
                <div className="max-w-xs mx-auto h-1.5 bg-slate-800 rounded-full overflow-hidden shadow-inner">
                  <div className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-blue-500 animate-progress"></div>
                </div>
                <div className="flex justify-center gap-4 text-[10px] text-slate-500 font-mono">
                  <span>STATUS: POLLING</span>
                  <span className="animate-pulse">|</span>
                  <span>MODE: VEO-FAST</span>
                </div>
              </div>
            ) : videoUrl ? (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-1000">
                <div className="flex items-center justify-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <h2 className="text-2xl font-bold text-white">影片生成完畢</h2>
                </div>
                
                <div className="relative group rounded-3xl overflow-hidden border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] bg-black">
                  <video 
                    src={videoUrl} 
                    controls 
                    autoPlay 
                    loop 
                    playsInline
                    className="w-full h-auto max-h-[60vh] object-contain mx-auto" 
                  />
                  <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                    <p className="text-[10px] text-white/60 font-mono">{config.resolution} · {config.aspectRatio}</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <a 
                    href={videoUrl} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="flex-1 py-4 bg-slate-800 hover:bg-slate-700 rounded-2xl font-bold transition-all border border-slate-700 flex items-center justify-center gap-2 active:scale-95 shadow-lg"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                    下載高清文件
                  </a>
                  <button 
                    onClick={reset} 
                    className="flex-1 py-4 bg-blue-600 hover:bg-blue-500 rounded-2xl font-bold transition-all shadow-xl shadow-blue-600/30 flex items-center justify-center gap-2 active:scale-95"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                    製作下一個創意
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        )}

        {error && (
          <div className="p-6 bg-red-500/10 border border-red-500/20 rounded-3xl animate-in slide-in-from-top-2">
            <div className="flex items-start gap-4">
               <div className="p-2 bg-red-500/20 rounded-xl text-red-400">
                 <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
               </div>
               <div className="flex-1">
                 <h3 className="font-bold text-red-400 text-lg mb-1">渲染引擎報錯</h3>
                 <p className="text-sm text-red-400/80 leading-relaxed mb-3">{error}</p>
                 <div className="bg-black/20 p-3 rounded-xl">
                   <p className="text-[10px] text-red-400/60 uppercase font-bold mb-1">可能的原因：</p>
                   <ul className="text-[10px] text-red-300/60 list-disc pl-4 space-y-1">
                     <li>未在 IDX 中選擇具備付費權限 (Paid Project) 的 API Key</li>
                     <li>專案未啟用 Google Cloud Billing 或已達預算上限</li>
                     <li>提示詞觸發了模型的安全過濾機制</li>
                   </ul>
                 </div>
               </div>
               <button onClick={() => setError(null)} className="text-red-400 hover:bg-red-500/10 p-2 rounded-lg transition-colors">
                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
               </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoCreator;
