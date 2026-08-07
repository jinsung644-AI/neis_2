import React, { useState } from 'react';
import { SlideData, SlideType } from '../types';
import { X, Sparkles, Plus, Trash2, Check, RefreshCw } from 'lucide-react';

interface SlideEditorModalProps {
  slide: SlideData;
  onSave: (updatedSlide: SlideData) => void;
  onClose: () => void;
  onAIRephrase?: (slide: SlideData, customInstruction?: string) => Promise<void>;
}

export const SlideEditorModal: React.FC<SlideEditorModalProps> = ({
  slide,
  onSave,
  onClose,
  onAIRephrase,
}) => {
  const [formData, setFormData] = useState<SlideData>({ ...slide });
  const [customAIInstruction, setCustomAIInstruction] = useState<string>('');
  const [isAIProcessing, setIsAIProcessing] = useState<boolean>(false);

  const handleItemChange = (index: number, field: 'heading' | 'detail' | 'highlight', value: any) => {
    const updatedItems = [...formData.items];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    setFormData({ ...formData, items: updatedItems });
  };

  const handleAddItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { detail: '새로운 내용 항목' }],
    });
  };

  const handleRemoveItem = (index: number) => {
    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index),
    });
  };

  const handleTriggerAI = async () => {
    if (!onAIRephrase) return;
    setIsAIProcessing(true);
    try {
      await onAIRephrase(formData, customAIInstruction);
      onClose();
    } catch (e) {
      console.error(e);
    } finally {
      setIsAIProcessing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white/90 backdrop-blur-2xl rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-white/80">
        <div className="p-5 border-b border-white/40 flex items-center justify-between sticky top-0 bg-white/80 backdrop-blur-md z-10">
          <h3 className="text-lg font-bold text-slate-900">슬라이드 세부 편집 및 AI 다듬기</h3>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-white/60 rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* AI Quick Improvement Assistant */}
          <div className="p-4 bg-indigo-50/70 rounded-xl border border-indigo-100 space-y-2">
            <label className="block text-xs font-bold text-indigo-900 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              AI로 슬라이드 자동 다듬기
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={customAIInstruction}
                onChange={(e) => setCustomAIInstruction(e.target.value)}
                placeholder="예: 초등학생 눈높이에 맞게 더 쉽게 설명해줘, 키워드 중심으로 요약해줘"
                className="flex-1 px-3 py-1.5 text-xs bg-white border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
              <button
                type="button"
                onClick={handleTriggerAI}
                disabled={isAIProcessing}
                className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg flex items-center gap-1 transition"
              >
                {isAIProcessing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                AI 변환
              </button>
            </div>
          </div>

          {/* Slide Type & Layout */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">슬라이드 유형</label>
              <select
                value={formData.slideType}
                onChange={(e) => setFormData({ ...formData, slideType: e.target.value as SlideType })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-slate-50 focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="cover">표지 (Cover)</option>
                <option value="objective">학습 목표 (Objective)</option>
                <option value="concept">본문 개념 (Concept)</option>
                <option value="quiz">형성평가/퀴즈 (Quiz)</option>
                <option value="summary">수업 요약 (Summary)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">배치 레이아웃</label>
              <select
                value={formData.layout}
                onChange={(e) => setFormData({ ...formData, layout: e.target.value as any })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-slate-50 focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="cards">카드 박스 형태 (Cards)</option>
                <option value="bullet">불릿 목록 형태 (Bullet List)</option>
                <option value="quiz">퀴즈 전용 형태 (Quiz)</option>
              </select>
            </div>
          </div>

          {/* Title & Subtitle */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">슬라이드 제목</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">핵심 요약 1줄 (Key Takeaway)</label>
            <input
              type="text"
              value={formData.keyTakeaway || ''}
              onChange={(e) => setFormData({ ...formData, keyTakeaway: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          {/* Items List */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-bold text-slate-700">본문 내용 항목 목록</label>
              <button
                type="button"
                onClick={handleAddItem}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> 항목 추가
              </button>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto p-1">
              {formData.items.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2 p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="flex-1 space-y-1.5">
                    <input
                      type="text"
                      placeholder="소제목/키워드 (선택)"
                      value={item.heading || ''}
                      onChange={(e) => handleItemChange(idx, 'heading', e.target.value)}
                      className="w-full px-2.5 py-1 text-xs bg-white border border-slate-200 rounded font-semibold focus:ring-1 focus:ring-indigo-500 outline-none"
                    />
                    <textarea
                      placeholder="세부 내용 설명"
                      value={item.detail}
                      onChange={(e) => handleItemChange(idx, 'detail', e.target.value)}
                      rows={2}
                      className="w-full px-2.5 py-1 text-xs bg-white border border-slate-200 rounded focus:ring-1 focus:ring-indigo-500 outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveItem(idx)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Student Question */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">학생 유도 발문 질문</label>
            <input
              type="text"
              value={formData.studentQuestion || ''}
              onChange={(e) => setFormData({ ...formData, studentQuestion: e.target.value })}
              placeholder="예: 자전축이 기울어지지 않는다면 계절 변화는 어떻게 될까?"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          {/* Teacher Script */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">🗣️ 교사 수업 대본 (발문 대본)</label>
            <textarea
              value={formData.teacherScript}
              onChange={(e) => setFormData({ ...formData, teacherScript: e.target.value })}
              rows={3}
              className="w-full p-3 border border-slate-300 rounded-xl text-xs leading-relaxed focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
            >
              취소
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl flex items-center gap-1.5 shadow-md transition"
            >
              <Check className="w-4 h-4" /> 저장하기
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
