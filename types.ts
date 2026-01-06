
export interface SocialContent {
  text: string;
  hashtags: string[];
}

export interface AnalysisResult {
  instagram: SocialContent;
  facebook: SocialContent;
  description: string;
}

export enum Platform {
  INSTAGRAM = 'instagram',
  FACEBOOK = 'facebook'
}

export interface ImageFile {
  base64: string;
  preview: string;
  mimeType: string;
}
