
import { GoogleGenAI, Type } from "@google/genai";
import { VideoAnalysis, SmartAnalysisResult, PromptEngineeringResult } from "../types";

// 基礎輔助：獲取最新的 AI 實例（IDX 環境中 process.env.API_KEY 會動態更新）
const getLatestAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Step 1: 智能分析 (AVAE 核心)
 */
export const step1AnalyzeIdea = async (idea: string): Promise<SmartAnalysisResult> => {
  const ai = getLatestAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `你是一個 AI 影片自動化引擎 (AVAE)。
      請將以下創意想法解構成結構化的技術參數，這將用於後續的影片提示詞工程。
      創意描述：${idea}
      
      請輸出 JSON 格式：`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            subject: { type: Type.STRING },
            style: { type: Type.STRING },
            camera: { type: Type.STRING },
            lighting: { type: Type.STRING },
            mood: { type: Type.STRING }
          },
          required: ["subject", "style", "camera", "lighting", "mood"]
        }
      }
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Step 1 智能分析失敗:", error);
    throw error;
  }
};

/**
 * Step 2: 提示詞工程與自動化腳本
 */
export const step2GeneratePrompt = async (analysis: SmartAnalysisResult): Promise<PromptEngineeringResult> => {
  const ai = getLatestAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `根據以下分析結果，為 Veo 3.1 模型生成專業的英文提示詞 (Prompt)，並提供一段 Python 代碼示例。
      
      分析數據：${JSON.stringify(analysis)}
      
      要求：
      1. Prompt 必須是長格式的英文描述，包含光影、細節、材質。
      2. pythonScript 必須展示如何使用 API 調用生成。
      
      請輸出 JSON 格式：`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            prompt: { type: Type.STRING },
            negativePrompt: { type: Type.STRING },
            pythonScript: { type: Type.STRING }
          },
          required: ["prompt", "negativePrompt", "pythonScript"]
        }
      }
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Step 2 提示詞生成失敗:", error);
    throw error;
  }
};

/**
 * Step 3: 真實執行生成 (Veo 3.1)
 */
export const step3ExecuteVideo = async (
  prompt: string, 
  config: { aspectRatio: '16:9' | '9:16', resolution: '720p' | '1080p' } = { aspectRatio: '16:9', resolution: '720p' }
): Promise<string> => {
  const aistudio = (window as any).aistudio;

  // 1. 檢查 API Key 選擇狀態（Veo 必須使用 Paid Project Key）
  if (aistudio && typeof aistudio.hasSelectedApiKey === 'function') {
    const hasKey = await aistudio.hasSelectedApiKey();
    if (!hasKey) {
      await aistudio.openSelectKey();
      // 根據規範：觸發後直接繼續，假設用戶會完成選擇
    }
  }

  // 2. 重要：每次 API 呼叫前都重新實例化以抓取最新 Key
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt,
      config: {
        numberOfVideos: 1,
        resolution: config.resolution,
        aspectRatio: config.aspectRatio
      }
    });

    console.debug("Veo Operation Started:", operation.id);

    // 3. 輪詢直到操作完成 (Polling)
    while (!operation.done) {
      // 根據 Veo 速度，每 8 秒輪詢一次
      await new Promise(resolve => setTimeout(resolve, 8000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
      console.debug("Checking generation status...");
    }

    // 4. 驗證結果
    if (operation.error) {
      throw new Error(`Veo 渲染引擎錯誤: ${operation.error.message}`);
    }

    const videoData = operation.response?.generatedVideos?.[0]?.video;
    const uri = videoData?.uri;

    if (!uri) {
      throw new Error("模型未返回有效的影片 URI，可能触发了安全過濾。");
    }

    // 5. 返回帶有 Key 的下載連結，以便 <video> 標籤能直接讀取
    return `${uri}&key=${process.env.API_KEY}`;

  } catch (error: any) {
    const errorMsg = error?.message || String(error);
    console.error("Step 3 影片生成異常:", error);

    // 6. 處理 404 (Requested entity was not found.) - 這是 Key 問題的典型報錯
    if (errorMsg.includes("Requested entity was not found.") && aistudio) {
      alert("偵測到 API Key 權限不足或未從 Paid 專案選擇。請重新選擇具備帳單權限的 Key。");
      await aistudio.openSelectKey();
    }
    
    throw error;
  }
};

/**
 * 影片分析 (Link Analyzer)
 */
export const analyzeVideoLink = async (url: string): Promise<VideoAnalysis> => {
  const ai = getLatestAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `分析此影片連結並返回元數據 JSON: ${url}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            tags: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
            qualityOptions: { type: Type.ARRAY, items: { type: Type.STRING } },
            technicalDetails: {
              type: Type.OBJECT,
              properties: {
                format: { type: Type.STRING },
                resolution: { type: Type.STRING },
                bitrate: { type: Type.STRING }
              },
              required: ["format", "resolution", "bitrate"]
            }
          },
          required: ["title", "summary", "tags", "recommendations", "qualityOptions", "technicalDetails"]
        }
      }
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("連結分析失敗:", error);
    throw error;
  }
};

export const createVideoChat = () => {
  const ai = getLatestAI();
  return ai.chats.create({
    model: 'gemini-3-pro-preview',
    config: {
      systemInstruction: "你是一位資深的 AI 影片工程專家，專精於 Veo 與 Gemini 多模態應用。",
    }
  });
};
