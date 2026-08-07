import React, { useState } from 'react';
import { 
  FileUp, FileText, BookOpen, Sparkles, Settings2, CheckCircle2, 
  HelpCircle, Sliders, ChevronDown, ChevronUp, AlertCircle, RefreshCw 
} from 'lucide-react';
import { SAMPLE_TEXTBOOKS } from '../data/sampleTextbooks';
import { extractTextFromPdf, fileToBase64 } from '../utils/pdfExtractor';
import { GenerationSettings, SampleTextbook } from '../types';

interface PdfUploaderProps {
  onGenerate: (payload: {
    textbookContent: string;
    pdfBase64?: string;
    pdfMimeType?: string;
    fileName?: string;
    settings: GenerationSettings;
  }) => Promise<void>;
  isLoading: boolean;
}

export const PdfUploader: React.FC<PdfUploaderProps> = ({ onGenerate, isLoading }) => {
  const [activeTab, setActiveTab] = useState<'pdf' | 'text' | 'sample'>('pdf');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [extractedText, setExtractedText] = useState<string>('');
  const [pdfBase64, setPdfBase64] = useState<string>('');
  const [isExtracting, setIsExtracting] = useState<boolean>(false);
  const [extractionInfo, setExtractionInfo] = useState<{ pages: number; name: string } | null>(null);
  const [selectedSample, setSelectedSample] = useState<SampleTextbook | null>(null);
  
  // Settings
  const [settings, setSettings] = useState<GenerationSettings>({
    subject: '과학',
    grade: '중학교 2학년',
    teachingStyle: 'interactive',
    slideCount: 8,
    includeQuiz: true,
    includeScript: true,
    customPrompt: '',
  });

  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Handle PDF file upload
  const handleFileChange = async (file: File) => {
    if (file.type !== 'application/pdf' && !file.name.endsWith('.pdf')) {
      setErrorMessage('PDF 포맷의 파일만 업로드 가능합니다.');
      return;
    }
    setErrorMessage('');
    setUploadedFile(file);
    setIsExtracting(true);

    try {
      const base64 = await fileToBase64(file);
      setPdfBase64(base64);

      const result = await extractTextFromPdf(file);
      setExtractedText(result.text);
      setExtractionInfo({ pages: result.pageCount, name: file.name });
    } catch (err: any) {
      console.error('PDF 추출 오류:', err);
      // Fallback: base64 is still available for Gemini inlineData PDF parser!
      setExtractionInfo({ pages: 1, name: file.name });
    } finally {
      setIsExtracting(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleSampleSelect = (sample: SampleTextbook) => {
    setSelectedSample(sample);
    setExtractedText(sample.fullContent);
    setUploadedFile(null);
    setPdfBase64('');
    setExtractionInfo(null);
    setSettings((prev) => ({
      ...prev,
      subject: sample.subject,
      grade: sample.grade,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!extractedText && !pdfBase64) {
      setErrorMessage('교과서 PDF 파일을 올리거나 샘플 단원을 선택해주세요.');
      return;
    }

    setErrorMessage('');
    await onGenerate({
      textbookContent: extractedText,
      pdfBase64: pdfBase64 || undefined,
      pdfMimeType: uploadedFile ? uploadedFile.type || 'application/pdf' : undefined,
      fileName: uploadedFile?.name || selectedSample?.title || '교과서 단원',
      settings,
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header Banner */}
      <div className="text-center mb-8">
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold bg-white/60 text-indigo-700 border border-indigo-100 shadow-2xs mb-3 backdrop-blur-md">
          <Sparkles className="w-3.5 h-3.5 text-indigo-600" /> 50년 경력 베테랑 교사 노하우 반영
        </span>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
          교과서 PDF 탑재로 <span className="text-indigo-600">수업용 PPT & 대본</span> 자동 생성
        </h2>
        <p className="mt-2 text-slate-600 text-sm sm:text-base max-w-2xl mx-auto font-medium leading-relaxed">
          PDF 단원 파일을 업로드하면 제미나이 AI가 수업목표, 본문 요약, 학생 질문, 형성평가 퀴즈와 <br className="hidden sm:inline" />
          교사의 실제 구어체 발문 대본까지 한 번에 구성하여 발표용 PPTX 파일로 생성합니다.
        </p>
      </div>

      <div className="bg-white/40 backdrop-blur-xl border border-white/60 rounded-3xl shadow-xl overflow-hidden">
        {/* Source Selection Tabs */}
        <div className="flex border-b border-white/30 bg-white/20 p-2 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('pdf')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-2xl text-sm font-bold transition ${
              activeTab === 'pdf'
                ? 'bg-white/80 text-indigo-700 shadow-sm border border-white/80 backdrop-blur-md'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/30'
            }`}
          >
            <FileUp className="w-4 h-4 text-indigo-600" />
            교과서 PDF 업로드
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('sample')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-2xl text-sm font-bold transition ${
              activeTab === 'sample'
                ? 'bg-white/80 text-indigo-700 shadow-sm border border-white/80 backdrop-blur-md'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/30'
            }`}
          >
            <BookOpen className="w-4 h-4 text-emerald-600" />
            예시 교과서 체험 (1초 로딩)
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('text')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-2xl text-sm font-bold transition ${
              activeTab === 'text'
                ? 'bg-white/80 text-indigo-700 shadow-sm border border-white/80 backdrop-blur-md'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/30'
            }`}
          >
            <FileText className="w-4 h-4 text-indigo-600" />
            텍스트 직접 입력
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
          {/* TAB 1: PDF File Drop Zone */}
          {activeTab === 'pdf' && (
            <div>
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-2xl p-8 text-center transition cursor-pointer ${
                  uploadedFile
                    ? 'border-indigo-400 bg-indigo-50/40'
                    : 'border-indigo-200/80 hover:border-indigo-400 bg-indigo-50/20 hover:bg-indigo-50/30'
                }`}
              >
                <input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => e.target.files?.[0] && handleFileChange(e.target.files[0])}
                  className="hidden"
                  id="pdf-upload-input"
                />
                <label htmlFor="pdf-upload-input" className="cursor-pointer block">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-white/80 text-indigo-600 flex items-center justify-center mb-4 shadow-sm border border-white/60">
                    <FileUp className="w-7 h-7 text-indigo-600" />
                  </div>

                  {uploadedFile ? (
                    <div>
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/80 text-indigo-800 text-xs font-bold mb-2 border border-indigo-100 shadow-2xs">
                        <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                        PDF 탑재 완료
                      </div>
                      <p className="text-base font-bold text-slate-800">{uploadedFile.name}</p>
                      <p className="text-xs text-slate-500 mt-1">
                        {(uploadedFile.size / (1024 * 1024)).toFixed(2)} MB • {extractionInfo?.pages ? `${extractionInfo.pages}페이지 분석 완료` : '제미나이 AI 직접 분석'}
                      </p>
                      <span className="inline-block mt-3 text-xs text-indigo-600 font-bold underline">
                        다른 PDF 파일 선택하기
                      </span>
                    </div>
                  ) : (
                    <div>
                      <p className="text-base font-bold text-slate-800">
                        교과서 단원 PDF 파일을 이곳에 드래그하거나 클릭하세요
                      </p>
                      <p className="text-xs text-slate-500 mt-1.5 font-medium">
                        지원 형식: PDF (최대 50MB, 스캔본 또는 디지털 교과서 단원)
                      </p>
                    </div>
                  )}
                </label>
              </div>

              {isExtracting && (
                <div className="mt-3 flex items-center justify-center gap-2 text-xs font-bold text-indigo-600">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  PDF 텍스트 및 레이아웃을 다각도로 분석 중입니다...
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Sample Textbooks */}
          {activeTab === 'sample' && (
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                실제 교과서 단원 샘플을 하나 선택해 보세요:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {SAMPLE_TEXTBOOKS.map((sample) => {
                  const isSelected = selectedSample?.id === sample.id;
                  return (
                    <div
                      key={sample.id}
                      onClick={() => handleSampleSelect(sample)}
                      className={`p-4 rounded-2xl border text-left cursor-pointer transition ${
                        isSelected
                          ? 'border-indigo-500 bg-white/90 shadow-md ring-2 ring-indigo-500/20'
                          : 'border-white/50 bg-white/50 hover:bg-white/80 hover:border-indigo-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-indigo-700 bg-indigo-100/80 px-2 py-0.5 rounded-full border border-indigo-200/50">
                          {sample.subject} • {sample.grade}
                        </span>
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-indigo-600" />}
                      </div>
                      <h4 className="text-sm font-bold text-slate-900">{sample.title}</h4>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">{sample.summary}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: Text Direct Input */}
          {activeTab === 'text' && (
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                교과서 본문 내용 붙여넣기
              </label>
              <textarea
                value={extractedText}
                onChange={(e) => setExtractedText(e.target.value)}
                placeholder="교과서 텍스트, 학습지 내용, 수업 단원 요약을 여기에 자유롭게 입력하세요..."
                rows={6}
                className="w-full p-3.5 rounded-2xl border border-white/60 bg-white/60 backdrop-blur-md text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          )}

          {/* Quick Primary Settings */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-white/30">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">과목</label>
              <select
                value={settings.subject}
                onChange={(e) => setSettings({ ...settings, subject: e.target.value })}
                className="w-full px-3 py-2 bg-white/60 backdrop-blur-md border border-white/60 rounded-xl text-sm font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="과학">과학</option>
                <option value="사회">사회 / 정치 / 지리</option>
                <option value="역사">역사 / 한국사</option>
                <option value="국어">국어 / 문학</option>
                <option value="수학">수학</option>
                <option value="영어">영어</option>
                <option value="도덕">도덕 / 윤리</option>
                <option value="음악/미술/체육">음악/미술/체육</option>
                <option value="기타">기타 과목</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">대상 학년</label>
              <select
                value={settings.grade}
                onChange={(e) => setSettings({ ...settings, grade: e.target.value })}
                className="w-full px-3 py-2 bg-white/60 backdrop-blur-md border border-white/60 rounded-xl text-sm font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="초등학교 3~4학년">초등 3~4학년</option>
                <option value="초등학교 5~6학년">초등 5~6학년</option>
                <option value="중학교 1학년">중학교 1학년</option>
                <option value="중학교 2학년">중학교 2학년</option>
                <option value="중학교 3학년">중학교 3학년</option>
                <option value="고등학교 1학년">고등학교 1학년</option>
                <option value="고등학교 2~3학년">고등학교 2~3학년</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">수업 진행 스타일</label>
              <select
                value={settings.teachingStyle}
                onChange={(e) => setSettings({ ...settings, teachingStyle: e.target.value as any })}
                className="w-full px-3 py-2 bg-white/60 backdrop-blur-md border border-white/60 rounded-xl text-sm font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="interactive">💡 질문 & 발문 중심 (수업 참여 유도)</option>
                <option value="standard">📚 체계적 개념 설명형 (표준 수업)</option>
                <option value="exam">🎯 핵심 요약 & 시험 대비형</option>
                <option value="storytelling">📖 스토리가 있는 이해 중심형</option>
              </select>
            </div>
          </div>

          {/* Advanced Accordion Toggle */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-indigo-600 transition"
            >
              <Settings2 className="w-3.5 h-3.5 text-indigo-600" />
              세부 옵션 설정 (슬라이드 수, 퀴즈, 교사대본)
              {showAdvanced ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            {showAdvanced && (
              <div className="mt-3 p-4 bg-white/50 backdrop-blur-md rounded-2xl border border-white/60 space-y-4 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      목표 슬라이드 수: <span className="text-indigo-600 font-extrabold">{settings.slideCount}장</span>
                    </label>
                    <input
                      type="range"
                      min={5}
                      max={15}
                      value={settings.slideCount}
                      onChange={(e) => setSettings({ ...settings, slideCount: parseInt(e.target.value) })}
                      className="w-48 accent-indigo-600"
                    />
                  </div>

                  <div className="flex items-center gap-6">
                    <label className="flex items-center gap-2 cursor-pointer font-bold text-xs text-slate-700">
                      <input
                        type="checkbox"
                        checked={settings.includeQuiz}
                        onChange={(e) => setSettings({ ...settings, includeQuiz: e.target.checked })}
                        className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                      />
                      형성평가 퀴즈 슬라이드 포함
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer font-bold text-xs text-slate-700">
                      <input
                        type="checkbox"
                        checked={settings.includeScript}
                        onChange={(e) => setSettings({ ...settings, includeScript: e.target.checked })}
                        className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                      />
                      교사 수업 대본(발문) 자동 작성
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    특별 요청사항 (선택사항)
                  </label>
                  <input
                    type="text"
                    value={settings.customPrompt}
                    onChange={(e) => setSettings({ ...settings, customPrompt: e.target.value })}
                    placeholder="예: 실생활 비유를 많이 들어주고, 마지막에 O/X 퀴즈 2문제를 만들어줘"
                    className="w-full px-3 py-2 bg-white/70 border border-white/60 rounded-xl text-xs font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Error Message if any */}
          {errorMessage && (
            <div className="flex items-center gap-2 p-3 bg-rose-50/80 backdrop-blur-md text-rose-700 rounded-xl text-xs font-bold border border-rose-200">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              {errorMessage}
            </div>
          )}

          {/* Generate Button */}
          <button
            type="submit"
            disabled={isLoading || isExtracting}
            className="w-full py-4 px-6 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-base sm:text-lg shadow-lg shadow-indigo-200 flex items-center justify-center gap-2.5 transition transform active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer border border-indigo-500"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                <span>제미나이 AI가 수업용 PPT 및 교사대본을 생성 중입니다...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 text-amber-300" />
                <span>AI 수업 PPT & 교사대본 자동 생성하기</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
