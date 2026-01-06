
import React from 'react';
import { Strategy } from '../types';

const STRATEGIES: Strategy[] = [
  {
    id: 'context',
    title: '超大上下文窗口',
    tagline: '解決「人類閱讀需數小時，AI 僅需數秒」的高資訊密度工作',
    icon: '⚡',
    description: '利用 Gemini 1M/2M+ tokens 的優勢，處理一般模型無法處理的龐大數據。',
    points: [
      { title: '超長文本分析', content: '一鍵分析整本財報、法律文件或長篇小說，進行秒級摘要與合規審查。' },
      { title: '代碼重構與 Debug', content: '上傳整個專案代碼庫，讓 AI 進行全局 debug 或新增功能，接單高單價急件。' }
    ]
  },
  {
    id: 'multimodal',
    title: '原生多模態優勢',
    tagline: '聽懂音頻、看懂影片，不僅僅是處理文字',
    icon: '👁️',
    description: 'Gemini 天生具備分析影片與音頻的能力，是內容創作者的神器。',
    points: [
      { title: '影片內容自動化運營', content: '將長影片丟給 AI 生成時間軸、摘要與 SEO 文章，實現「搬運+原創」的批量生產。' },
      { title: '視覺數據提取', content: '從圖表、截圖中精準提取數據轉為 Excel，為企業提供高效率的數據清洗服務。' }
    ]
  },
  {
    id: 'automation',
    title: '生態整合與低成本',
    tagline: '利用 Google 生態與 Flash API 的極致性價比',
    icon: '⚙️',
    description: 'Gemini Flash 的極低價格適合大規模自動化任務。',
    points: [
      { title: 'AI 代理 (Agent) 搭建', content: '開發自動回覆郵件、自動整理發票的 Agent，為中小企業提供自動化解決方案。' },
      { title: '垂直領域套殼開發', content: '利用低成本 API 開發即時翻譯、學習伴侶等小工具，賺取穩定訂閱費。' }
    ]
  }
];

const StrategyGuide: React.FC = () => {
  return (
    <div className="space-y-8 pb-10">
      <div className="text-center space-y-2 mb-10">
        <h2 className="text-3xl font-bold text-white">Gemini 降維打擊：高效獲利邏輯</h2>
        <p className="text-slate-400">掌握 AI 核心技術，實現時薪 600 元+ 的產出價值</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {STRATEGIES.map((s) => (
          <div key={s.id} className="glass p-8 rounded-3xl relative overflow-hidden group hover:border-blue-500/50 transition-all">
            <div className="absolute top-0 right-0 p-8 text-6xl opacity-10 group-hover:scale-110 transition-transform">{s.icon}</div>
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-4">
                <span className="text-2xl">{s.icon}</span>
                <h3 className="text-2xl font-bold text-blue-400">{s.title}</h3>
              </div>
              <p className="text-lg font-medium text-slate-200 mb-2">{s.tagline}</p>
              <p className="text-slate-400 mb-6 text-sm">{s.description}</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {s.points.map((p, idx) => (
                  <div key={idx} className="bg-slate-900/50 p-5 rounded-2xl border border-slate-800">
                    <h4 className="font-bold text-white mb-2 flex items-center gap-2">
                      <div className="w-1 h-4 bg-blue-500 rounded-full"></div>
                      {p.title}
                    </h4>
                    <p className="text-slate-400 text-sm leading-relaxed">{p.content}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="p-6 bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-2xl border border-blue-500/30 text-center">
        <p className="text-blue-300 font-medium italic">
          「不要僅用 AI 寫詩，要用 AI 處理大數據和複雜任務。」
        </p>
      </div>
    </div>
  );
};

export default StrategyGuide;
