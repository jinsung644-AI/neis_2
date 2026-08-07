import React from 'react';
import { Presentation, Sparkles, BookOpen, Download, HelpCircle, GraduationCap } from 'lucide-react';

interface HeaderProps {
  onNewPresentation?: () => void;
  hasPresentation?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onNewPresentation, hasPresentation }) => {
  return (
    <header className="sticky top-0 z-40 bg-white/40 backdrop-blur-md border-b border-white/50 text-slate-800 px-4 lg:px-8 py-3.5 shadow-xs">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Brand logo & title */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center text-white font-bold text-xl shadow-md shadow-indigo-500/20">
            <Presentation className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-slate-800">
                EduSlide AI
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-white/60 text-indigo-600 border border-indigo-100 shadow-2xs">
                <Sparkles className="w-3 h-3 text-indigo-600" /> 50년 노하우 탑재
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium hidden sm:block">
              교과서 PDF 자동 분석 • 수업 PPT 생성 & 교사대본 • PPTX 다운로드
            </p>
          </div>
        </div>

        {/* Header Right badges & action */}
        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 text-xs font-bold text-indigo-600 bg-white/60 px-3 py-1.5 rounded-full border border-indigo-100 shadow-2xs">
            <GraduationCap className="w-4 h-4 text-indigo-600" />
            <span>Gemini 3.6 Flash Active</span>
          </div>

          {hasPresentation && (
            <button
              onClick={onNewPresentation}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-white/70 hover:bg-white text-indigo-700 border border-white/60 shadow-sm transition"
            >
              <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
              새 PPT 생성하기
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
