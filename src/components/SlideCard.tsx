import React, { useState } from 'react';
import { 
  SlideData, ThemePalette 
} from '../types';
import { 
  Sparkles, MessageSquare, HelpCircle, Edit3, Trash2, ChevronDown, 
  ChevronUp, CheckCircle, Lightbulb, List, LayoutGrid, HelpCircle as QuizIcon
} from 'lucide-react';

interface SlideCardProps {
  slide: SlideData;
  index: number;
  totalSlides: number;
  theme: ThemePalette;
  onEdit: (slide: SlideData) => void;
  onDelete: (id: string) => void;
  onAIAction: (slide: SlideData, action: 'rephrase' | 'add_quiz' | 'expand_script') => void;
  isAIProcessing?: boolean;
}

const THEME_STYLES: Record<ThemePalette, {
  border: string;
  badgeBg: string;
  badgeText: string;
  headerText: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  cardBg: string;
  cardBorder: string;
  highlightBorder: string;
}> = {
  indigo: {
    border: 'border-indigo-200 hover:border-indigo-400',
    badgeBg: 'bg-indigo-100',
    badgeText: 'text-indigo-800',
    headerText: 'text-indigo-950',
    accentBg: 'bg-indigo-50/80',
    accentBorder: 'border-indigo-200',
    accentText: 'text-indigo-700',
    cardBg: 'bg-white',
    cardBorder: 'border-slate-200',
    highlightBorder: 'border-indigo-500 ring-2 ring-indigo-500/10',
  },
  emerald: {
    border: 'border-emerald-200 hover:border-emerald-400',
    badgeBg: 'bg-emerald-100',
    badgeText: 'text-emerald-800',
    headerText: 'text-emerald-950',
    accentBg: 'bg-emerald-50/80',
    accentBorder: 'border-emerald-200',
    accentText: 'text-emerald-700',
    cardBg: 'bg-white',
    cardBorder: 'border-slate-200',
    highlightBorder: 'border-emerald-500 ring-2 ring-emerald-500/10',
  },
  amber: {
    border: 'border-amber-200 hover:border-amber-400',
    badgeBg: 'bg-amber-100',
    badgeText: 'text-amber-800',
    headerText: 'text-amber-950',
    accentBg: 'bg-amber-50/80',
    accentBorder: 'border-amber-200',
    accentText: 'text-amber-700',
    cardBg: 'bg-white',
    cardBorder: 'border-slate-200',
    highlightBorder: 'border-amber-500 ring-2 ring-amber-500/10',
  },
  rose: {
    border: 'border-rose-200 hover:border-rose-400',
    badgeBg: 'bg-rose-100',
    badgeText: 'text-rose-800',
    headerText: 'text-rose-950',
    accentBg: 'bg-rose-50/80',
    accentBorder: 'border-rose-200',
    accentText: 'text-rose-700',
    cardBg: 'bg-white',
    cardBorder: 'border-slate-200',
    highlightBorder: 'border-rose-500 ring-2 ring-rose-500/10',
  },
  slate: {
    border: 'border-slate-300 hover:border-slate-400',
    badgeBg: 'bg-slate-200',
    badgeText: 'text-slate-800',
    headerText: 'text-slate-900',
    accentBg: 'bg-slate-100',
    accentBorder: 'border-slate-300',
    accentText: 'text-slate-800',
    cardBg: 'bg-white',
    cardBorder: 'border-slate-200',
    highlightBorder: 'border-slate-600 ring-2 ring-slate-600/10',
  },
};

export const SlideCard: React.FC<SlideCardProps> = ({
  slide,
  index,
  totalSlides,
  theme,
  onEdit,
  onDelete,
  onAIAction,
  isAIProcessing,
}) => {
  const [showScript, setShowScript] = useState<boolean>(true);
  const styles = THEME_STYLES[theme || 'indigo'];

  const getSlideTypeBadge = (type: string) => {
    switch (type) {
      case 'cover':
        return { label: '표지 슬라이드', bg: 'bg-indigo-600 text-white' };
      case 'objective':
        return { label: '학습 목표', bg: 'bg-blue-600 text-white' };
      case 'concept':
        return { label: '본문 개념', bg: 'bg-emerald-600 text-white' };
      case 'quiz':
        return { label: '형성평가 / 퀴즈', bg: 'bg-rose-600 text-white' };
      case 'summary':
        return { label: '수업 정리', bg: 'bg-amber-600 text-white' };
      default:
        return { label: '수업 내용', bg: 'bg-slate-700 text-white' };
    }
  };

  const badge = getSlideTypeBadge(slide.slideType);

  return (
    <div className="bg-white/40 backdrop-blur-xl rounded-3xl border border-white/60 shadow-lg overflow-hidden transition-all duration-200 group">
      {/* Slide Top Bar */}
      <div className="bg-white/30 backdrop-blur-md px-4 py-3 border-b border-white/40 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-slate-800 text-white text-xs font-extrabold flex items-center justify-center shadow-xs">
            {index + 1}
          </span>
          <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full shadow-2xs ${badge.bg}`}>
            {badge.label}
          </span>
          {slide.subtitle && (
            <span className="text-xs font-semibold text-slate-500 hidden sm:inline truncate max-w-[200px]">
              {slide.subtitle}
            </span>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onAIAction(slide, 'rephrase')}
            disabled={isAIProcessing}
            title="AI로 문장 다듬기"
            className="flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-slate-700 hover:text-indigo-600 bg-white/70 hover:bg-white border border-white/80 rounded-xl transition shadow-2xs"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span className="hidden sm:inline">문장 다듬기</span>
          </button>

          <button
            onClick={() => onEdit(slide)}
            title="슬라이드 직접 편집"
            className="p-1.5 text-slate-600 hover:text-slate-900 bg-white/70 hover:bg-white border border-white/80 rounded-xl transition shadow-2xs"
          >
            <Edit3 className="w-3.5 h-3.5 text-slate-700" />
          </button>

          <button
            onClick={() => onDelete(slide.id)}
            title="슬라이드 삭제"
            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50/80 bg-white/50 border border-white/60 rounded-xl transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Slide Simulated 16:9 Canvas View */}
      <div className="p-5 sm:p-6 space-y-4 min-h-[220px]">
        {/* Title */}
        <div>
          <h3 className={`text-xl sm:text-2xl font-black ${styles.headerText} tracking-tight leading-snug`}>
            {slide.title}
          </h3>
          {slide.subtitle && (
            <p className="text-sm font-semibold text-slate-500 mt-1">{slide.subtitle}</p>
          )}
        </div>

        {/* Key Takeaway Banner */}
        {slide.keyTakeaway && (
          <div className={`p-3 rounded-xl ${styles.accentBg} border ${styles.accentBorder} flex items-start gap-2 text-sm font-semibold ${styles.accentText}`}>
            <Lightbulb className="w-4 h-4 shrink-0 mt-0.5" />
            <span>핵심 요약: {slide.keyTakeaway}</span>
          </div>
        )}

        {/* Slide Content Items (Cards or Bullets) */}
        {slide.items && slide.items.length > 0 && (
          <div className={slide.layout === 'cards' ? 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3' : 'space-y-2.5'}>
            {slide.items.map((item, idx) => (
              <div
                key={idx}
                className={`p-3.5 rounded-xl border ${item.highlight ? styles.highlightBorder : styles.cardBorder} ${styles.cardBg} shadow-xs transition`}
              >
                {item.heading && (
                  <h4 className="text-sm font-bold text-slate-900 mb-1 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-600"></span>
                    {item.heading}
                  </h4>
                )}
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        )}

        {/* Student Question Box */}
        {slide.studentQuestion && (
          <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs sm:text-sm font-semibold text-amber-900 flex items-start gap-2">
            <HelpCircle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
            <div>
              <span className="text-amber-700 font-bold mr-1">[학생 유도 발문]:</span>
              {slide.studentQuestion}
            </div>
          </div>
        )}
      </div>

      {/* Teacher Script Section (Collapsible) */}
      <div className="border-t border-slate-100 bg-slate-900 text-slate-200 p-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowScript(!showScript)}
            className="flex items-center gap-2 text-xs font-bold text-indigo-300 hover:text-white transition"
          >
            <MessageSquare className="w-4 h-4 text-indigo-400" />
            <span>🗣️ 교사 수업 대본 (발문 노하우)</span>
            {showScript ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={() => onAIAction(slide, 'expand_script')}
            disabled={isAIProcessing}
            className="text-[11px] font-medium text-slate-400 hover:text-indigo-300 underline"
          >
            대본 더 풍부하게 보강
          </button>
        </div>

        {showScript && (
          <div className="mt-2.5 p-3 rounded-xl bg-slate-800/80 border border-slate-700 text-xs text-slate-300 leading-relaxed font-sans">
            "{slide.teacherScript || '교사 대본을 생성할 수 있습니다.'}"
          </div>
        )}
      </div>
    </div>
  );
};
