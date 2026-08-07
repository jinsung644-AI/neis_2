import pptxgen from 'pptxgenjs';
import { PresentationData, SlideData, ThemePalette } from '../types';

interface ColorScheme {
  primary: string;
  secondary: string;
  accent: string;
  bg: string;
  cardBg: string;
  text: string;
  subtext: string;
}

const PALETTES: Record<ThemePalette, ColorScheme> = {
  indigo: {
    primary: '312E81',   // Indigo 900
    secondary: '4F46E5', // Indigo 600
    accent: 'EEF2FF',    // Indigo 50
    bg: 'F8FAFC',
    cardBg: 'FFFFFF',
    text: '0F172A',
    subtext: '475569',
  },
  emerald: {
    primary: '064E3B',   // Emerald 900
    secondary: '059669', // Emerald 600
    accent: 'ECFDF5',    // Emerald 50
    bg: 'F8FAFC',
    cardBg: 'FFFFFF',
    text: '0F172A',
    subtext: '475569',
  },
  amber: {
    primary: '78350F',   // Amber 900
    secondary: 'D97706', // Amber 600
    accent: 'FFFBEB',    // Amber 50
    bg: 'F8FAFC',
    cardBg: 'FFFFFF',
    text: '0F172A',
    subtext: '475569',
  },
  rose: {
    primary: '881337',   // Rose 900
    secondary: 'E11D48', // Rose 600
    accent: 'FFF1F2',    // Rose 50
    bg: 'F8FAFC',
    cardBg: 'FFFFFF',
    text: '0F172A',
    subtext: '475569',
  },
  slate: {
    primary: '0F172A',   // Slate 900
    secondary: '334155', // Slate 700
    accent: 'F1F5F9',    // Slate 100
    bg: 'FAFAFA',
    cardBg: 'FFFFFF',
    text: '0F172A',
    subtext: '475569',
  },
};

export async function exportToPptx(presentation: PresentationData): Promise<void> {
  const pptx = new pptxgen();
  
  // Set 16:9 widescreen layout
  pptx.layout = 'LAYOUT_16x9';
  pptx.title = presentation.title;
  pptx.subject = presentation.subject;
  
  const colors = PALETTES[presentation.theme || 'indigo'];

  presentation.slides.forEach((slideData, index) => {
    const slide = pptx.addSlide();
    slide.background = { color: colors.bg };

    // Teacher script notes in PowerPoint notes panel
    const notesText = [
      `[수업용 교사 대본 / 발문 노하우]`,
      slideData.teacherScript || '특이사항 없음',
      '',
      slideData.studentQuestion ? `[학생 유도 질문] ${slideData.studentQuestion}` : '',
      slideData.visualConcept ? `[추천 시각 자료] ${slideData.visualConcept}` : ''
    ].filter(Boolean).join('\n');
    
    slide.addNotes(notesText);

    if (slideData.slideType === 'cover') {
      renderCoverSlide(pptx, slide, presentation, slideData, colors);
    } else if (slideData.slideType === 'quiz') {
      renderQuizSlide(pptx, slide, slideData, index + 1, colors);
    } else {
      renderContentSlide(pptx, slide, slideData, index + 1, colors);
    }
  });

  const safeFileName = `${presentation.title.replace(/[\\/:*?"<>|]/g, '_')}_수업자료.pptx`;
  await pptx.writeFile({ fileName: safeFileName });
}

function renderCoverSlide(
  pptx: pptxgen,
  slide: any,
  presentation: PresentationData,
  slideData: SlideData,
  colors: ColorScheme
) {
  // Top Banner
  slide.addShape(pptx.ShapeType.rect, {
    x: 0, y: 0, w: '100%', h: 0.15,
    fill: { color: colors.secondary }
  });

  // Subject Tag Pill
  slide.addShape(pptx.ShapeType.roundRect, {
    x: 1.0, y: 1.2, w: 2.2, h: 0.5, rectRadius: 0.1,
    fill: { color: colors.accent },
    line: { color: colors.secondary, width: 1 }
  });
  slide.addText(`${presentation.subject} | ${presentation.grade}`, {
    x: 1.0, y: 1.2, w: 2.2, h: 0.5,
    fontSize: 13, bold: true, color: colors.secondary,
    align: 'center', valign: 'middle', fontFace: 'Malgun Gothic'
  });

  // Main Title
  slide.addText(presentation.title, {
    x: 1.0, y: 2.0, w: 11.3, h: 1.8,
    fontSize: 36, bold: true, color: colors.primary,
    fontFace: 'Malgun Gothic', valign: 'top'
  });

  // Unit Subtitle
  slide.addText(presentation.unitTitle || slideData.subtitle || '수업 발표 및 개념 정리', {
    x: 1.0, y: 3.8, w: 11.3, h: 0.8,
    fontSize: 20, color: colors.subtext,
    fontFace: 'Malgun Gothic', valign: 'top'
  });

  // Key Takeaways / Points Box
  if (slideData.items && slideData.items.length > 0) {
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 1.0, y: 4.8, w: 11.3, h: 1.8, rectRadius: 0.1,
      fill: { color: colors.cardBg },
      line: { color: colors.accent, width: 1.5 }
    });

    const bulletTexts = slideData.items.map(item => ({
      text: `${item.heading ? `• ${item.heading}: ` : '• '}${item.detail}\n`,
      options: { fontSize: 14, color: colors.text, fontFace: 'Malgun Gothic' }
    }));

    slide.addText(bulletTexts, {
      x: 1.2, y: 5.0, w: 10.9, h: 1.4,
      valign: 'top'
    });
  }

  // Footer Tag
  slide.addText('EduSlide AI • 스마트 수업 PPT 자동 생성기', {
    x: 1.0, y: 6.9, w: 11.3, h: 0.4,
    fontSize: 11, color: colors.subtext, fontFace: 'Malgun Gothic'
  });
}

function renderContentSlide(
  pptx: pptxgen,
  slide: any,
  slideData: SlideData,
  pageNum: number,
  colors: ColorScheme
) {
  // Top Header Bar Accent
  slide.addShape(pptx.ShapeType.rect, {
    x: 0.8, y: 0.5, w: 0.12, h: 0.6,
    fill: { color: colors.secondary }
  });

  // Slide Title
  slide.addText(slideData.title, {
    x: 1.0, y: 0.4, w: 10.5, h: 0.7,
    fontSize: 24, bold: true, color: colors.primary,
    fontFace: 'Malgun Gothic', valign: 'middle'
  });

  // Slide Number
  slide.addText(`${pageNum}`, {
    x: 12.0, y: 0.4, w: 0.8, h: 0.6,
    fontSize: 14, color: colors.subtext, fontFace: 'Malgun Gothic', align: 'right'
  });

  let currentY = 1.3;

  // Key Takeaway Banner if present
  if (slideData.keyTakeaway) {
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.8, y: currentY, w: 11.7, h: 0.6, rectRadius: 0.08,
      fill: { color: colors.accent },
      line: { color: colors.secondary, width: 1 }
    });
    slide.addText(`💡 핵심 요약: ${slideData.keyTakeaway}`, {
      x: 1.0, y: currentY, w: 11.3, h: 0.6,
      fontSize: 14, bold: true, color: colors.secondary,
      fontFace: 'Malgun Gothic', valign: 'middle'
    });
    currentY += 0.85;
  }

  // Items Display (Grid or Cards)
  const items = slideData.items || [];
  if (items.length <= 3 && slideData.layout === 'cards') {
    // Render horizontal card layout
    const cardWidth = (11.7 - (items.length - 1) * 0.3) / items.length;
    items.forEach((item, idx) => {
      const cardX = 0.8 + idx * (cardWidth + 0.3);
      slide.addShape(pptx.ShapeType.roundRect, {
        x: cardX, y: currentY, w: cardWidth, h: 3.6, rectRadius: 0.1,
        fill: { color: colors.cardBg },
        line: { color: 'E2E8F0', width: 1 }
      });

      if (item.heading) {
        slide.addText(item.heading, {
          x: cardX + 0.2, y: currentY + 0.3, w: cardWidth - 0.4, h: 0.6,
          fontSize: 16, bold: true, color: colors.primary, fontFace: 'Malgun Gothic'
        });
      }

      slide.addText(item.detail, {
        x: cardX + 0.2, y: currentY + (item.heading ? 1.0 : 0.4), w: cardWidth - 0.4, h: 2.2,
        fontSize: 14, color: colors.text, fontFace: 'Malgun Gothic', valign: 'top'
      });
    });
    currentY += 3.8;
  } else {
    // Vertical Cards / Bullets
    items.forEach((item, idx) => {
      if (currentY > 6.0) return; // Prevent overflow
      const cardHeight = item.heading && item.detail.length > 60 ? 1.1 : 0.85;
      
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.8, y: currentY, w: 11.7, h: cardHeight, rectRadius: 0.08,
        fill: { color: colors.cardBg },
        line: { color: item.highlight ? colors.secondary : 'E2E8F0', width: item.highlight ? 1.5 : 1 }
      });

      const textParts = [];
      if (item.heading) {
        textParts.push({ text: `${item.heading} : `, options: { bold: true, color: colors.primary, fontSize: 15, fontFace: 'Malgun Gothic' } });
      }
      textParts.push({ text: item.detail, options: { color: colors.text, fontSize: 14, fontFace: 'Malgun Gothic' } });

      slide.addText(textParts, {
        x: 1.1, y: currentY + 0.1, w: 11.1, h: cardHeight - 0.2,
        valign: 'middle'
      });

      currentY += cardHeight + 0.2;
    });
  }

  // Student Question Bar at bottom if space permits
  if (slideData.studentQuestion && currentY <= 6.2) {
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.8, y: 6.2, w: 11.7, h: 0.7, rectRadius: 0.08,
      fill: { color: 'FEF3C7' }, // Soft yellow
      line: { color: 'F59E0B', width: 1 }
    });
    slide.addText(`❓ [수업 발문] ${slideData.studentQuestion}`, {
      x: 1.0, y: 6.2, w: 11.3, h: 0.7,
      fontSize: 13, bold: true, color: '92400E',
      fontFace: 'Malgun Gothic', valign: 'middle'
    });
  }
}

function renderQuizSlide(
  pptx: pptxgen,
  slide: any,
  slideData: SlideData,
  pageNum: number,
  colors: ColorScheme
) {
  // Quiz Header
  slide.addShape(pptx.ShapeType.roundRect, {
    x: 0.8, y: 0.5, w: 2.2, h: 0.5, rectRadius: 0.1,
    fill: { color: 'FEE2E2' },
    line: { color: 'EF4444', width: 1 }
  });
  slide.addText('✏️ 형성평가 / 퀴즈', {
    x: 0.8, y: 0.5, w: 2.2, h: 0.5,
    fontSize: 13, bold: true, color: 'DC2626',
    align: 'center', valign: 'middle', fontFace: 'Malgun Gothic'
  });

  slide.addText(`${pageNum}`, {
    x: 12.0, y: 0.5, w: 0.8, h: 0.5,
    fontSize: 14, color: colors.subtext, fontFace: 'Malgun Gothic', align: 'right'
  });

  // Question Title
  slide.addText(slideData.title, {
    x: 0.8, y: 1.2, w: 11.7, h: 1.2,
    fontSize: 22, bold: true, color: colors.primary,
    fontFace: 'Malgun Gothic', valign: 'top'
  });

  // Options / Details Box
  if (slideData.items && slideData.items.length > 0) {
    let currentY = 2.5;
    slideData.items.forEach((item, idx) => {
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.8, y: currentY, w: 11.7, h: 0.8, rectRadius: 0.08,
        fill: { color: item.highlight ? 'ECFDF5' : colors.cardBg },
        line: { color: item.highlight ? '10B981' : 'E2E8F0', width: item.highlight ? 2 : 1 }
      });

      slide.addText(`${idx + 1}. ${item.detail}`, {
        x: 1.1, y: currentY, w: 11.1, h: 0.8,
        fontSize: 15, bold: !!item.highlight,
        color: item.highlight ? '065F46' : colors.text,
        fontFace: 'Malgun Gothic', valign: 'middle'
      });

      currentY += 0.95;
    });
  }

  // Teacher Script Note / Explanation Box at bottom
  if (slideData.keyTakeaway || slideData.teacherScript) {
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.8, y: 6.0, w: 11.7, h: 0.9, rectRadius: 0.08,
      fill: { color: colors.accent },
      line: { color: colors.secondary, width: 1 }
    });
    slide.addText(`✅ 정답 및 해설: ${slideData.keyTakeaway || slideData.teacherScript}`, {
      x: 1.0, y: 6.0, w: 11.3, h: 0.9,
      fontSize: 13, bold: true, color: colors.secondary,
      fontFace: 'Malgun Gothic', valign: 'middle'
    });
  }
}
