
import React, { useState, useEffect, useMemo } from 'react';
import { VideoAnalysis, ChatMessage, DownloadTool, HistoryItem } from './types';
import { analyzeVideoLink, createVideoChat } from './services/geminiService';
import Sidebar from './components/Sidebar';
import VideoAnalyzer from './components/VideoAnalyzer';
import ChatSidebar from './components/ChatSidebar';
import StrategyGuide from './components/StrategyGuide';
import VideoCreator from './components/VideoCreator';

const RECOMMENDED_TOOLS: DownloadTool[] = [
  {
    name: "DownKyi (嗶哩下載姬)",
    platform: "Windows",
    features: ["4K/8K 下載", "批量下載", "彈幕下載", "自動合併"],
    url: "https://github.com/leiurayer/downkyi",
    isRecommended: true
  },
  {
    name: "yt-dlp",
    platform: "Cross-platform",
    features: ["全能下載", "指令操作", "高自定義"],
    url: "https://github.com/yt-dlp/yt-dlp",
    isRecommended: false
  }
];

const STORAGE_KEY = 'v_master_analysis_history_v2';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'analyze' | 'tools' | 'guide' | 'strategies' | 'history' | 'create'>('analyze');
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ message: string; code?: string } | null>(null);
  const [analysis, setAnalysis] = useState<VideoAnalysis | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatSession, setChatSession] = useState(() => createVideoChat());

  useEffect(() => {
    const savedHistory = localStorage.getItem(STORAGE_KEY);
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  }, [history]);

  const sortedHistory = useMemo(() => {
    return [...history].sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return b.timestamp - a.timestamp;
    });
  }, [history]);

  const handleAnalyze = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!url) return;
    setLoading(true);
    setError(null);
    try {
      const result = await analyzeVideoLink(url);
      setAnalysis(result);
      
      const newItem: HistoryItem = {
        id: crypto.randomUUID?.() || Date.now().toString(),
        url,
        timestamp: Date.now(),
        analysis: result,
        isPinned: false
      };
      
      setHistory(prev => {
        const filtered = prev.filter(item => item.url !== url || item.isPinned);
        return [newItem, ...filtered].slice(0, 50);
      });
    } catch (err: any) {
      console.error("Analysis failed:", err);
      // Clear stale data to avoid user confusion
      setAnalysis(null);
      setError({ 
        message: "分析失敗，可能是網路連線不穩定或影片連結無效。",
        code: err.status || "UNKNOWN"
      });
    } finally {
      setLoading(false);
    }
  };

  const selectHistoryItem = (item: HistoryItem) => {
    setAnalysis(item.analysis);
    setUrl(item.url);
    setActiveTab('analyze');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const togglePin = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setHistory(prev => prev.map(item => 
      item.id === id ? { ...item, isPinned: !item.isPinned } : item
    ));
  };

  const deleteHistoryItem = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm("確定刪除？")) {
      setHistory(prev => prev.filter(item => item.id !== id));
    }
  };

  const handleResetSession = () => {
    setChatSession(createVideoChat());
    setChatMessages([]);
    alert("助手已重置。");
  };

  const handleChatSend = async () => {
    if (!chatInput.trim()) return;
    const userMsg = { role: 'user' as const, text: chatInput };
    setChatMessages(prev => [...prev, userMsg]);
    const currentInput = chatInput;
    setChatInput('');
    try {
      const response = await chatSession.sendMessage({ message: currentInput });
      const modelMsg = { role: 'model' as const, text: response.text || "..." };
      setChatMessages(prev => [...prev, modelMsg]);
    } catch (error) {
      setChatMessages(prev => [...prev, { role: 'model', text: "❌ 出錯了。" }]);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-950 text-slate-200">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} onReset={handleResetSession} />

      <main className="flex-1 flex flex-col overflow-y-auto pb-10">
        <header className="p-8 pb-4 sticky top-0 bg-slate-950/80 backdrop-blur-md z-10 border-b border-slate-900 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold gradient-text">V-Master AI 影片智慧助手</h1>
              <p className="text-slate-400 mt-1">
                {activeTab === 'analyze' && '高效分析與優化您的影片內容'}
                {activeTab === 'create' && '三步走：智能分析 -> 提示詞 -> 生成視頻'}
                {activeTab === 'history' && '您的個人影片分析檔案室'}
                {activeTab === 'strategies' && 'Gemini 獲利策略與降維打擊指南'}
                {activeTab === 'tools' && '精選專業級影片工具'}
                {activeTab === 'guide' && 'DownKyi 使用教程'}
              </p>
            </div>
          </div>
        </header>

        <div className="px-8 max-w-5xl w-full mx-auto">
          {activeTab === 'create' && <VideoCreator />}
          
          {activeTab === 'analyze' && (
            <div className="space-y-8 animate-in fade-in duration-500">
              <form onSubmit={handleAnalyze} className="glass p-6 rounded-2xl flex flex-wrap sm:flex-nowrap gap-3 shadow-2xl">
                <input
                  type="text"
                  placeholder="粘貼 Bilibili 或 YouTube 影片連結..."
                  className="flex-1 min-w-[200px] bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:ring-2 focus:ring-blue-500"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-xl font-bold transition-all disabled:opacity-50"
                >
                  {loading ? '分析中...' : '立即分析'}
                </button>
              </form>

              {error && (
                <div className="animate-in fade-in zoom-in duration-300">
                  <div className="p-6 bg-red-500/10 border border-red-500/20 rounded-2xl space-y-4 shadow-xl shadow-red-500/5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-red-500/20 rounded-xl flex items-center justify-center text-red-400 shadow-inner">
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                        </div>
                        <div>
                          <h3 className="text-red-400 font-bold text-lg">分析失敗</h3>
                          <p className="text-sm text-red-400/80">{error.message}</p>
                        </div>
                      </div>
                      <button onClick={() => setError(null)} className="p-2 hover:bg-red-500/20 rounded-lg text-red-300 transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                      </button>
                    </div>

                    <div className="pt-4 border-t border-red-500/20">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        故障排除建議
                      </h4>
                      <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-400">
                        <li className="flex gap-2 items-start">
                          <span className="text-red-400 mt-0.5">●</span> 
                          <span>檢查您的<strong>網路連線</strong>是否穩定。</span>
                        </li>
                        <li className="flex gap-2 items-start">
                          <span className="text-red-400 mt-0.5">●</span> 
                          <span>嘗試點擊左下角「重置助手」恢復 AI 連線狀態。</span>
                        </li>
                        <li className="flex gap-2 items-start">
                          <span className="text-red-400 mt-0.5">●</span> 
                          <span><strong>清除瀏覽器快取</strong>或嘗試在無痕視窗中開啟。</span>
                        </li>
                        <li className="flex gap-2 items-start">
                          <span className="text-red-400 mt-0.5">●</span> 
                          <span>確認影片連結在一般的瀏覽器分頁中是否可以正常播放。</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              <VideoAnalyzer analysis={analysis} loading={loading} />
            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-6 animate-in fade-in duration-500">
              <h2 className="text-2xl font-bold">本地紀錄 ({history.length})</h2>
              <div className="grid grid-cols-1 gap-4">
                {sortedHistory.map((item) => (
                  <div key={item.id} onClick={() => selectHistoryItem(item)} className={`glass p-5 rounded-2xl border transition-all cursor-pointer flex items-start gap-4 ${item.isPinned ? 'border-blue-500/40 bg-blue-500/5' : 'border-slate-800'}`}>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold truncate">{item.analysis.title}</h4>
                      <p className="text-xs text-slate-500 truncate">{item.url}</p>
                    </div>
                    <button onClick={(e) => togglePin(e, item.id)} className={`p-2 rounded-lg ${item.isPinned ? 'text-blue-400 bg-blue-500/10' : 'text-slate-600'}`}>
                      <svg className="w-5 h-5" fill={item.isPinned ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg>
                    </button>
                    <button onClick={(e) => deleteHistoryItem(e, item.id)} className="p-2 text-slate-600 hover:text-red-400">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'strategies' && <StrategyGuide />}
          {activeTab === 'tools' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {RECOMMENDED_TOOLS.map((tool, idx) => (
                <div key={idx} className="glass p-6 rounded-2xl">
                  <h3 className="text-xl font-bold mb-2">{tool.name}</h3>
                  <p className="text-sm text-slate-400 mb-4">{tool.features.join(' · ')}</p>
                  <a href={tool.url} target="_blank" className="text-blue-400 text-sm">獲取工具 →</a>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <ChatSidebar 
        messages={chatMessages} 
        inputValue={chatInput} 
        onInputChange={(e) => setChatInput(e.target.value)}
        onSend={handleChatSend}
      />
    </div>
  );
};

export default App;
