import React, { useState, useEffect, useRef } from 'react';
import { PresentationData, SlideData, ThemePalette } from '../types';
import { 
  X, ChevronLeft, ChevronRight, MessageSquare, Timer, Sparkles, 
  HelpCircle, Eye, EyeOff, Maximize, Minimize, PenTool, Eraser, Lightbulb 
} from 'lucide-react';

interface PresentModeProps {
  presentation: PresentationData;
  onClose: () => void;
}

export const PresentMode: React.FC<PresentModeProps> = ({ presentation, onClose }) => {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [showScript, setShowScript] = useState<boolean>(true);
  const [laserPointer, setLaserPointer] = useState<boolean>(false);
  const [mousePos, setMousePos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  
  // Classroom Timer State
  const [timerActive, setTimerActive] = useState<boolean>(false);
  const [timerSeconds, setTimerSeconds] = useState<number>(300); // default 5 min
  const [showTimer, setShowTimer] = useState<boolean>(false);

  // Drawing Canvas
  const [isDrawingMode, setIsDrawingMode] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);

  const currentSlide: SlideData = presentation.slides[currentIndex] || presentation.slides[0];

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
        if (currentIndex < presentation.slides.length - 1) {
          setCurrentIndex((prev) => prev + 1);
        }
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        if (currentIndex > 0) {
          setCurrentIndex((prev) => prev - 1);
        }
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, presentation.slides.length, onClose]);

  // Timer Interval
  useEffect(() => {
    let interval: any = null;
    if (timerActive && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0) {
      setTimerActive(false);
    }
    return () => clearInterval(interval);
  }, [timerActive, timerSeconds]);

  // Handle Laser Pointer Movement
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  // Drawing Canvas Handlers
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawingMode || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const rect = canvasRef.current.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawingMode || !isDrawing || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const rect = canvasRef.current.getBoundingClientRect();
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.strokeStyle = '#EF4444'; // Red pen
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 text-white flex flex-col justify-between overflow-hidden select-none">
      {/* Top Header Controls */}
      <div className="bg-slate-900/90 border-b border-slate-800 px-6 py-3 flex items-center justify-between z-20">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-indigo-400 bg-indigo-950/80 px-2.5 py-1 rounded-md border border-indigo-800">
            {presentation.subject} • {presentation.grade}
          </span>
          <h2 className="text-sm sm:text-base font-bold text-slate-200 truncate max-w-md">
            {presentation.title}
          </h2>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold">
          {/* Timer Display */}
          {showTimer && (
            <div className="flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700">
              <Timer className="w-4 h-4 text-amber-400" />
              <span className="font-mono text-sm text-amber-300 font-bold">{formatTime(timerSeconds)}</span>
              <button
                onClick={() => setTimerActive(!timerActive)}
                className="ml-1 text-xs text-indigo-300 hover:text-white underline"
              >
                {timerActive ? '일시정지' : '시작'}
              </button>
              <button
                onClick={() => setTimerSeconds(300)}
                className="text-xs text-slate-400 hover:text-slate-200"
              >
                리셋
              </button>
            </div>
          )}

          <button
            onClick={onClose}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold transition"
          >
            <X className="w-4 h-4" /> 발표 종료 (ESC)
          </button>
        </div>
      </div>

      {/* Main Slide Presentation Stage */}
      <div 
        className="relative flex-1 flex items-center justify-center p-4 sm:p-8 overflow-hidden cursor-crosshair"
        onMouseMove={handleMouseMove}
      >
        {/* Laser Pointer Dot */}
        {laserPointer && (
          <div
            className="pointer-events-none fixed z-50 w-6 h-6 rounded-full bg-rose-500 shadow-[0_0_15px_#f43f5e] opacity-80 transition-transform duration-75 -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${mousePos.x}px`, top: `${mousePos.y}px` }}
          />
        )}

        {/* 16:9 Aspect Ratio Slide Canvas */}
        <div className="w-full max-w-5xl aspect-video bg-white text-slate-900 rounded-2xl shadow-2xl overflow-hidden relative flex flex-col justify-between p-8 sm:p-12 border border-slate-200/50">
          
          {/* Slide Top Accent Bar */}
          <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-indigo-600"></span>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                {currentSlide.subtitle || presentation.unitTitle}
              </span>
            </div>
            <span className="text-sm font-black text-slate-400 font-mono">
              {currentIndex + 1} / {presentation.slides.length}
            </span>
          </div>

          {/* Slide Content */}
          <div className="flex-1 space-y-6 flex flex-col justify-center">
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight">
              {currentSlide.title}
            </h1>

            {/* Key Takeaway Banner */}
            {currentSlide.keyTakeaway && (
              <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl text-base font-bold text-indigo-900 flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-indigo-600 shrink-0" />
                <span>{currentSlide.keyTakeaway}</span>
              </div>
            )}

            {/* Items Cards / Bullets */}
            {currentSlide.items && currentSlide.items.length > 0 && (
              <div className={currentSlide.layout === 'cards' ? 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4' : 'space-y-3'}>
                {currentSlide.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 bg-slate-50 border border-slate-200 rounded-xl shadow-xs"
                  >
                    {item.heading && (
                      <h4 className="text-base font-bold text-indigo-950 mb-1">
                        • {item.heading}
                      </h4>
                    )}
                    <p className="text-sm sm:text-base font-medium text-slate-800 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Student Question */}
            {currentSlide.studentQuestion && (
              <div className="mt-4 p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-sm sm:text-base font-bold text-amber-900 flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-amber-600 shrink-0" />
                <span>수업 발문: {currentSlide.studentQuestion}</span>
              </div>
            )}
          </div>

          {/* Interactive Annotation Canvas Overlay */}
          <canvas
            ref={canvasRef}
            width={1000}
            height={562}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            className={`absolute inset-0 w-full h-full ${
              isDrawingMode ? 'pointer-events-auto cursor-pencil z-30' : 'pointer-events-none'
            }`}
          />
        </div>
      </div>

      {/* Teacher Script Floating Drawer */}
      {showScript && currentSlide.teacherScript && (
        <div className="bg-slate-900 border-t border-slate-800 p-4 px-6 max-h-32 overflow-y-auto">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-indigo-400 flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5" /> 🗣️ 이번 슬라이드 교사 수업 대본
              </span>
              <button
                onClick={() => setShowScript(false)}
                className="text-[11px] text-slate-400 hover:text-slate-200"
              >
                닫기
              </button>
            </div>
            <p className="text-xs sm:text-sm text-slate-200 font-medium leading-relaxed">
              "{currentSlide.teacherScript}"
            </p>
          </div>
        </div>
      )}

      {/* Bottom Floating Control Dock */}
      <div className="bg-slate-900/95 border-t border-slate-800 px-6 py-3 flex items-center justify-between z-20">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowScript(!showScript)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              showScript ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            교사 대본 {showScript ? '켜짐' : '꺼짐'}
          </button>

          <button
            onClick={() => setShowTimer(!showTimer)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              showTimer ? 'bg-amber-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Timer className="w-4 h-4" />
            수업 타이머
          </button>

          <button
            onClick={() => setLaserPointer(!laserPointer)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              laserPointer ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            레이저 포인터
          </button>

          <button
            onClick={() => setIsDrawingMode(!isDrawingMode)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              isDrawingMode ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <PenTool className="w-4 h-4" />
            판서 펜
          </button>

          {isDrawingMode && (
            <button
              onClick={clearCanvas}
              className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs"
              title="판서 지우기"
            >
              <Eraser className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Slide Navigation Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
            disabled={currentIndex === 0}
            className="p-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white rounded-lg transition"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <span className="text-sm font-bold font-mono px-2 text-slate-300">
            {currentIndex + 1} / {presentation.slides.length}
          </span>

          <button
            onClick={() => setCurrentIndex((prev) => Math.min(presentation.slides.length - 1, prev + 1))}
            disabled={currentIndex === presentation.slides.length - 1}
            className="p-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white rounded-lg transition"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
