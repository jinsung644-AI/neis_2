import React, { useState } from 'react';
import { PresentationData, SlideData, ThemePalette } from '../types';
import { SlideCard } from './SlideCard';
import { SlideEditorModal } from './SlideEditorModal';
import { exportToPptx } from '../utils/pptxExporter';
import { 
  Play, Download, Plus, LayoutGrid, List, Sparkles, RefreshCw, 
  Palette, FileCode, Printer, CheckCircle2, AlertCircle, ArrowLeft, BookOpen
} from 'lucide-react';

interface SlideDeckProps {
  presentation: PresentationData;
  onUpdatePresentation: (presentation: PresentationData) => void;
  onNewRequest: () => void;
  onStartPresentMode: () => void;
  isAIProcessing?: boolean;
  onAIAction?: (slide: SlideData, action: 'rephrase' | 'add_quiz' | 'expand_script', customInstruction?: string) => Promise<void>;
}

export const SlideDeck: React.FC<SlideDeckProps> = ({
  presentation,
  onUpdatePresentation,
  onNewRequest,
  onStartPresentMode,
  isAIProcessing,
  onAIAction,
}) => {
  const [editingSlide, setEditingSlide] = useState<SlideData | null>(null);
  const [isExportingPptx, setIsExportingPptx] = useState<boolean>(false);
  const [exportSuccessMsg, setExportSuccessMsg] = useState<string>('');

  const handleThemeChange = (newTheme: ThemePalette) => {
    onUpdatePresentation({
      ...presentation,
      theme: newTheme,
    });
  };

  const handleSlideUpdate = (updatedSlide: SlideData) => {
    const updatedSlides = presentation.slides.map((s) =>
      s.id === updatedSlide.id ? updatedSlide : s
    );
    onUpdatePresentation({
      ...presentation,
      slides: updatedSlides,
    });
  };

  const handleSlideDelete = (id: string) => {
    if (presentation.slides.length <= 1) {
      alert('최소 1개의 슬라이드는 유지되어야 합니다.');
      return;
    }
    const updatedSlides = presentation.slides.filter((s) => s.id !== id);
    onUpdatePresentation({
      ...presentation,
      slides: updatedSlides,
    });
  };

  const handleAddSlide = () => {
    const newSlide: SlideData = {
      id: `slide-custom-${Date.now()}`,
      slideType: 'concept',
      title: '새로운 수업 개념',
      keyTakeaway: '새로운 핵심 개념을 입력하세요.',
      layout: 'cards',
      items: [
        { heading: '개념 1', detail: '교과서 세부 설명을 입력하세요.' },
        { heading: '개념 2', detail: '추가 세부 설명을 입력하세요.' },
      ],
      teacherScript: '학생 여러분, 이번 슬라이드에서는 새로운 개념에 대해 알아봅시다.',
      studentQuestion: '이 개념은 우리 생활 속 어떤 곳에서 찾아볼 수 있을까요?',
    };

    onUpdatePresentation({
      ...presentation,
      slides: [...presentation.slides, newSlide],
    });
  };

  const handleDownloadPptx = async () => {
    setIsExportingPptx(true);
    setExportSuccessMsg('');
    try {
      await exportToPptx(presentation);
      setExportSuccessMsg('파워포인트(.pptx) 다운로드가 완료되었습니다!');
      setTimeout(() => setExportSuccessMsg(''), 4000);
    } catch (e: any) {
      console.error(e);
      alert('PPTX 다운로드 중 오류가 발생했습니다: ' + e.message);
    } finally {
      setIsExportingPptx(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(presentation, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `${presentation.title}_수업자료.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Top Banner Control Panel in Frosted Glass */}
      <div className="bg-white/40 backdrop-blur-xl border border-white/60 rounded-3xl shadow-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/30 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <button
                onClick={onNewRequest}
                className="text-xs font-bold text-slate-600 hover:text-indigo-600 flex items-center gap-1 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> 교과서 재선택
              </button>
              <span className="text-xs font-bold text-indigo-700 bg-white/70 px-3 py-0.5 rounded-full border border-indigo-100 shadow-2xs">
                {presentation.subject} • {presentation.grade}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
              {presentation.title}
            </h1>
            <p className="text-sm font-bold text-slate-500 mt-1">
              {presentation.unitTitle} • 총 {presentation.slides.length}개 슬라이드 및 교사 대본 완성
            </p>
          </div>

          {/* Primary Call to Action Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onStartPresentMode}
              className="px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-lg shadow-indigo-200 flex items-center gap-2 transition transform active:scale-95 cursor-pointer border border-indigo-500"
            >
              <Play className="w-4 h-4 text-emerald-300 fill-emerald-300" />
              <span>수업 발표 모드 (전체화면)</span>
            </button>

            <button
              onClick={handleDownloadPptx}
              disabled={isExportingPptx}
              className="px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-lg shadow-emerald-200 flex items-center gap-2 transition transform active:scale-95 disabled:opacity-50 cursor-pointer border border-emerald-500"
            >
              {isExportingPptx ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              <span>PPTX 다운로드</span>
            </button>
          </div>
        </div>

        {/* Secondary Theme & Export Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          {/* Theme Palette Selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1 mr-1">
              <Palette className="w-4 h-4 text-indigo-600" /> 디자인 테마:
            </span>
            {(['indigo', 'emerald', 'amber', 'rose', 'slate'] as ThemePalette[]).map((palette) => {
              const isActive = presentation.theme === palette;
              const bgColors: Record<ThemePalette, string> = {
                indigo: 'bg-indigo-600',
                emerald: 'bg-emerald-600',
                amber: 'bg-amber-600',
                rose: 'bg-rose-600',
                slate: 'bg-slate-800',
              };
              return (
                <button
                  key={palette}
                  onClick={() => handleThemeChange(palette)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 transition ${
                    bgColors[palette]
                  } ${isActive ? 'ring-2 ring-offset-2 ring-indigo-600 scale-105 shadow-sm' : 'opacity-70 hover:opacity-100'}`}
                >
                  {palette.toUpperCase()}
                </button>
              );
            })}
          </div>

          {/* Export Options */}
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 text-xs font-bold text-slate-700 bg-white/60 hover:bg-white border border-white/60 rounded-xl flex items-center gap-1.5 shadow-2xs transition"
            >
              <Printer className="w-3.5 h-3.5 text-indigo-600" /> 인쇄 / PDF 저장
            </button>
            <button
              onClick={handleDownloadJson}
              className="px-3.5 py-1.5 text-xs font-bold text-slate-700 bg-white/60 hover:bg-white border border-white/60 rounded-xl flex items-center gap-1.5 shadow-2xs transition"
            >
              <FileCode className="w-3.5 h-3.5 text-indigo-600" /> JSON 백업
            </button>
          </div>
        </div>

        {/* Export Success Notification */}
        {exportSuccessMsg && (
          <div className="p-3.5 bg-emerald-50/80 backdrop-blur-md text-emerald-900 rounded-2xl text-xs font-bold border border-emerald-200/80 flex items-center gap-2 animate-fade-in shadow-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{exportSuccessMsg}</span>
          </div>
        )}
      </div>

      {/* Slide Cards List */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-extrabold text-slate-800 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            슬라이드 구성안 및 교사 대본 ({presentation.slides.length}장)
          </h3>

          <button
            onClick={handleAddSlide}
            className="px-4 py-2 bg-white/70 hover:bg-white text-indigo-700 font-bold text-xs rounded-2xl border border-white/80 shadow-xs flex items-center gap-1.5 transition backdrop-blur-md"
          >
            <Plus className="w-4 h-4" /> 슬라이드 추가
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {presentation.slides.map((slide, idx) => (
            <SlideCard
              key={slide.id}
              slide={slide}
              index={idx}
              totalSlides={presentation.slides.length}
              theme={presentation.theme}
              onEdit={(s) => setEditingSlide(s)}
              onDelete={handleSlideDelete}
              onAIAction={(s, action) => onAIAction && onAIAction(s, action)}
              isAIProcessing={isAIProcessing}
            />
          ))}
        </div>
      </div>

      {/* Slide Editor Modal */}
      {editingSlide && (
        <SlideEditorModal
          slide={editingSlide}
          onSave={handleSlideUpdate}
          onClose={() => setEditingSlide(null)}
          onAIRephrase={async (slide, custom) => {
            if (onAIAction) {
              await onAIAction(slide, 'rephrase', custom);
            }
          }}
        />
      )}
    </div>
  );
};
