
export interface HeadshotStyle {
  id: string;
  name: string;
  description: string;
  prompt: string;
  previewUrl: string;
}

export type AppState = 'IDLE' | 'UPLOADING' | 'GENERATING' | 'EDITING' | 'RESULT';

export interface GenerationResult {
  originalImage: string;
  generatedImage: string;
  currentImage: string;
  style: HeadshotStyle | null;
}
