export type SlideType = 
  | 'cover' 
  | 'objective' 
  | 'concept' 
  | 'comparison' 
  | 'activity' 
  | 'quiz' 
  | 'summary';

export type ThemePalette = 'indigo' | 'emerald' | 'amber' | 'rose' | 'slate';

export interface SlideContentItem {
  heading?: string;
  detail: string;
  highlight?: boolean;
}

export interface SlideData {
  id: string;
  slideType: SlideType;
  title: string;
  subtitle?: string;
  keyTakeaway?: string;
  items: SlideContentItem[];
  teacherScript: string;
  studentQuestion?: string;
  keywords?: string[];
  visualConcept?: string;
  layout: 'bullet' | 'cards' | 'split' | 'quote' | 'quiz';
}

export interface PresentationData {
  title: string;
  unitTitle: string;
  subject: string;
  grade: string;
  targetAudience: string;
  theme: ThemePalette;
  slides: SlideData[];
  createdAt: string;
}

export interface GenerationSettings {
  subject: string;
  grade: string;
  teachingStyle: 'standard' | 'interactive' | 'exam' | 'storytelling';
  slideCount: number;
  includeQuiz: boolean;
  includeScript: boolean;
  customPrompt?: string;
}

export interface SampleTextbook {
  id: string;
  subject: string;
  grade: string;
  chapter: string;
  title: string;
  summary: string;
  fullContent: string;
}
