import React, { useState } from 'react';
import { Header } from './components/Header';
import { PdfUploader } from './components/PdfUploader';
import { SlideDeck } from './components/SlideDeck';
import { PresentMode } from './components/PresentMode';
import { PresentationData, SlideData, GenerationSettings } from './types';

export default function App() {
  const [presentation, setPresentation] = useState<PresentationData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isPresenting, setIsPresenting] = useState<boolean>(false);
  const [isAIProcessing, setIsAIProcessing] = useState<boolean>(false);

  // Handle Generating PPT from Server
  const handleGeneratePpt = async (payload: {
    textbookContent: string;
    pdfBase64?: string;
    pdfMimeType?: string;
    fileName?: string;
    settings: GenerationSettings;
  }) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/generate-ppt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          textbookContent: payload.textbookContent,
          pdfBase64: payload.pdfBase64,
          pdfMimeType: payload.pdfMimeType,
          subject: payload.settings.subject,
          grade: payload.settings.grade,
          teachingStyle: payload.settings.teachingStyle,
          slideCount: payload.settings.slideCount,
          includeQuiz: payload.settings.includeQuiz,
          includeScript: payload.settings.includeScript,
          customPrompt: payload.settings.customPrompt,
          theme: 'indigo',
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'PPT 생성 요청 중 오류가 발생했습니다.');
      }

      setPresentation(data.presentation);
    } catch (error: any) {
      console.error('PPT Generation Failed:', error);
      alert('오류 발생: ' + (error.message || 'PPT를 생성할 수 없습니다. 다시 시도해 주세요.'));
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Individual Slide AI Action (Rephrase, Expand Script, Add Quiz)
  const handleAIActionOnSlide = async (
    slide: SlideData,
    action: 'rephrase' | 'add_quiz' | 'expand_script',
    customInstruction?: string
  ) => {
    if (!presentation) return;
    setIsAIProcessing(true);

    try {
      const response = await fetch('/api/ai-edit-slide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          currentSlide: slide,
          instruction: customInstruction,
          subject: presentation.subject,
          grade: presentation.grade,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || '슬라이드 AI 가공 실패');
      }

      if (action === 'add_quiz') {
        // Append new quiz slide
        setPresentation({
          ...presentation,
          slides: [...presentation.slides, data.slide],
        });
      } else {
        // Replace current slide
        const updatedSlides = presentation.slides.map((s) =>
          s.id === slide.id ? data.slide : s
        );
        setPresentation({
          ...presentation,
          slides: updatedSlides,
        });
      }
    } catch (error: any) {
      console.error('AI Slide Edit Failed:', error);
      alert('오류: ' + error.message);
    } finally {
      setIsAIProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#e0e7ff] via-[#f3e8ff] to-[#fce7f3] text-slate-800 font-sans flex flex-col selection:bg-indigo-200">
      <Header
        onNewPresentation={() => setPresentation(null)}
        hasPresentation={!!presentation}
      />

      <main className="flex-1">
        {isPresenting && presentation ? (
          <PresentMode
            presentation={presentation}
            onClose={() => setIsPresenting(false)}
          />
        ) : presentation ? (
          <SlideDeck
            presentation={presentation}
            onUpdatePresentation={setPresentation}
            onNewRequest={() => setPresentation(null)}
            onStartPresentMode={() => setIsPresenting(true)}
            isAIProcessing={isAIProcessing}
            onAIAction={handleAIActionOnSlide}
          />
        ) : (
          <PdfUploader
            onGenerate={handleGeneratePpt}
            isLoading={isLoading}
          />
        )}
      </main>

      {/* Footer with Frosted Glass aesthetic */}
      <footer className="bg-white/30 backdrop-blur-md border-t border-white/40 py-5 text-center text-xs text-slate-600 mt-8">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-semibold text-slate-700">
            © EduSlide AI • 50년 경력 노하우 기반 교과서 PDF 수업 PPT 자동 생성 시스템
          </p>
          <div className="flex items-center gap-4 text-slate-500 font-medium">
            <span>Gemini 3.6 Flash</span>
            <span>•</span>
            <span>PowerPoint PPTX Export</span>
            <span>•</span>
            <span>교사 수업대본 지원</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
