import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Initialize Gemini Client
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not configured.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// API Health
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Primary PPT Generator API
app.post("/api/generate-ppt", async (req, res) => {
  try {
    const {
      textbookContent,
      pdfBase64,
      pdfMimeType,
      subject,
      grade,
      teachingStyle,
      slideCount = 8,
      includeQuiz = true,
      includeScript = true,
      customPrompt,
      theme = "indigo",
    } = req.body;

    if (!textbookContent && !pdfBase64) {
      return res.status(400).json({ error: "교과서 본문 텍스트 또는 PDF 파일이 필요합니다." });
    }

    const ai = getGeminiClient();

    const systemInstruction = `
당신은 50년 경력의 베테랑 교육 공학 전문가이자 수업 자료 디자이너입니다.
교사가 수업 시간에 바로 사용할 수 있는 고품질 수업용 PPT 슬라이드 구성안을 작성합니다.

수업 연령대: ${grade || "중학교"}
과목: ${subject || "과목"}
수업 스타일: ${teachingStyle || "기본 설명형"}
요청 슬라이드 수: 약 ${slideCount}장
퀴즈 포함 여부: ${includeQuiz ? "예 (마지막 단원에 형성평가/퀴즈 슬라이드 1~2개 필수 포함)" : "아니오"}
교사대본 포함 여부: ${includeScript ? "예 (각 슬라이드마다 교사가 수업 중 말할 친근하고 전문적인 발문/대본 작성)" : "아니오"}

지침:
1. 교과서 내용을 분석하여 학습 목표, 본문 핵심 개념, 요약, 실생활 적용/질문, 형성평가(퀴즈)로 완벽한 수업 구조를 짜시오.
2. 슬라이드는 가독성이 뛰어나고 명확해야 합니다. 각 슬라이드의 items는 핵심 단어 중심의 핵심 정리여야 합니다.
3. 각 슬라이드의 teacherScript에는 교사가 수업 중 학생들에게 전할 친절하고 몰입감 넘치는 실제 설명 대본(말투: "~해봅시다", "~을 알아볼까요?")을 작성하세요.
4. studentQuestion에는 수업 분위기를 환기하고 생각을 유도하는 발문 질문 1개를 포함하세요.
5. JSON 포맷 표준에 맞춰 명확하게 응답하세요.
`;

    const promptText = `
[교과서 및 요구사항]
- 요청 과목/학년: ${subject} / ${grade}
- 요구사항: ${customPrompt || "교과서 핵심 내용을 이해하기 쉽게 정리해주세요."}
${textbookContent ? `\n[교과서 텍스트 본문]:\n${textbookContent}` : ""}
`;

    // Construct request parts (supports PDF inlineData if uploaded)
    const parts: any[] = [];
    if (pdfBase64) {
      parts.push({
        inlineData: {
          mimeType: pdfMimeType || "application/pdf",
          data: pdfBase64,
        },
      });
    }
    parts.push({ text: promptText });

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: { parts },
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "수업 PPT 전체 제목" },
            unitTitle: { type: Type.STRING, description: "단원명 및 차시" },
            subject: { type: Type.STRING, description: "과목명" },
            grade: { type: Type.STRING, description: "학년" },
            targetAudience: { type: Type.STRING, description: "대상 학생" },
            slides: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  slideType: {
                    type: Type.STRING,
                    description: "cover | objective | concept | comparison | activity | quiz | summary",
                  },
                  title: { type: Type.STRING, description: "슬라이드 제목" },
                  subtitle: { type: Type.STRING, description: "부제목 또는 소단원" },
                  keyTakeaway: { type: Type.STRING, description: "슬라이드 1줄 핵심 요약" },
                  layout: {
                    type: Type.STRING,
                    description: "bullet | cards | split | quote | quiz",
                  },
                  items: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        heading: { type: Type.STRING, description: "항목 소제목 또는 핵심용어" },
                        detail: { type: Type.STRING, description: "세부 설명 문장" },
                        highlight: { type: Type.BOOLEAN, description: "강조 여부" },
                      },
                      required: ["detail"],
                    },
                  },
                  teacherScript: {
                    type: Type.STRING,
                    description: "교사가 수업 중 실제로 발표/전달할 구어체 수업 대본",
                  },
                  studentQuestion: {
                    type: Type.STRING,
                    description: "수업 중 학생 유도 발문 질문",
                  },
                  keywords: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "핵심 키워드 태그",
                  },
                  visualConcept: {
                    type: Type.STRING,
                    description: "추천 시각 자료 또는 그림 설명",
                  },
                },
                required: ["slideType", "title", "items", "teacherScript"],
              },
            },
          },
          required: ["title", "unitTitle", "subject", "grade", "slides"],
        },
      },
    });

    const jsonText = response.text || "{}";
    const resultData = JSON.parse(jsonText);

    // Ensure IDs and default theme
    resultData.theme = theme;
    resultData.createdAt = new Date().toISOString();
    resultData.slides = resultData.slides.map((s: any, idx: number) => ({
      ...s,
      id: s.id || `slide-${idx + 1}-${Date.now()}`,
      layout: s.layout || (s.slideType === "quiz" ? "quiz" : s.items?.length <= 3 ? "cards" : "bullet"),
    }));

    return res.json({ success: true, presentation: resultData });
  } catch (error: any) {
    console.error("PPT Generation Error:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "PPT 생성 중 오류가 발생했습니다. 제미나이 API 상태를 확인하세요.",
    });
  }
});

// API for AI editing or enhancing a specific slide or adding a slide
app.post("/api/ai-edit-slide", async (req, res) => {
  try {
    const { action, currentSlide, instruction, subject, grade } = req.body;

    const ai = getGeminiClient();

    let systemInstruction = "당신은 수업용 PPT 슬라이드를 다듬는 50년 경력의 베테랑 교수학습 전문가입니다.";
    let prompt = "";

    if (action === "rephrase") {
      prompt = `현재 슬라이드의 내용을 학생들이 이해하기 더 명확하고 쉬운 구어체 표현으로 다듬어주세요.\n지침: ${instruction || "더 직관적으로 설명"}\n현재 슬라이드 JSON:\n${JSON.stringify(currentSlide)}`;
    } else if (action === "add_quiz") {
      prompt = `현재 슬라이드 학습 내용을 바탕으로 수업용 MCQ 퀴즈 또는 O/X 퀴즈 슬라이드를 1개 추가 생성해주세요.\n과목: ${subject}, 학년: ${grade}\n원본 내용:\n${JSON.stringify(currentSlide)}`;
    } else if (action === "expand_script") {
      prompt = `현재 슬라이드의 교사 수업 대본(teacherScript)을 훨씬 더 풍부하고 학생들의 호기심을 자극하는 발문 중심으로 보강해주세요.\n현재 대본: ${currentSlide.teacherScript}\n슬라이드 주제: ${currentSlide.title}`;
    } else {
      prompt = `다음 지시사항에 따라 슬라이드 내용을 변경하세요:\n지시: ${instruction}\n현재 슬라이드 JSON:\n${JSON.stringify(currentSlide)}`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            subtitle: { type: Type.STRING },
            keyTakeaway: { type: Type.STRING },
            layout: { type: Type.STRING },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  heading: { type: Type.STRING },
                  detail: { type: Type.STRING },
                  highlight: { type: Type.BOOLEAN },
                },
                required: ["detail"],
              },
            },
            teacherScript: { type: Type.STRING },
            studentQuestion: { type: Type.STRING },
            keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
            visualConcept: { type: Type.STRING },
          },
          required: ["title", "items", "teacherScript"],
        },
      },
    });

    const updatedSlide = JSON.parse(response.text || "{}");
    return res.json({
      success: true,
      slide: {
        ...currentSlide,
        ...updatedSlide,
      },
    });
  } catch (error: any) {
    console.error("Slide Edit Error:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "슬라이드 수정 중 오류가 발생했습니다.",
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`EduSlide AI Server running on http://localhost:${PORT}`);
  });
}

startServer();
