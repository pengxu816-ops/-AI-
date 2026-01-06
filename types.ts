
export interface VideoAnalysis {
  title: string;
  summary: string;
  tags: string[];
  recommendations: string[];
  qualityOptions: string[];
  technicalDetails: {
    format: string;
    resolution: string;
    bitrate: string;
  };
}

// Step 1 Output
export interface SmartAnalysisResult {
  subject: string;
  style: string;
  camera: string;
  lighting: string;
  mood: string;
}

// Step 2 Output
export interface PromptEngineeringResult {
  prompt: string;
  negativePrompt: string;
  pythonScript: string;
}

// Full workflow state
export interface VideoCreationConcept {
  analysis: SmartAnalysisResult;
  promptData: PromptEngineeringResult;
}

export interface HistoryItem {
  id: string;
  url: string;
  timestamp: number;
  analysis: VideoAnalysis;
  isPinned?: boolean;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface DownloadTool {
  name: string;
  platform: string;
  features: string[];
  url: string;
  isRecommended: boolean;
}

export interface Strategy {
  id: string;
  title: string;
  tagline: string;
  description: string;
  points: { title: string; content: string }[];
  icon: string;
}
