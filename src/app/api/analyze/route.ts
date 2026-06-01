import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { AnalyzeRequest, AnalysisResult, Subject } from "@/types";
import { normalizeFigureSpec } from "@/lib/math/normalizeFigureSpec";
import { validateFigureSpec } from "@/lib/math/validateFigure";
import { renderMathFigure, wrapTikzDocument } from "@/lib/math/renderMathFigure";
import { renderMathFigureSVG } from "@/lib/math/renderSVG";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const subjectGuide: Record<Subject, string> = {
  국어: "중학교 국어 (문법, 문학, 독해, 쓰기 등)",
  영어: "중학교 영어 (문법, 독해, 어휘, 회화 등)",
  수학: "중학교 수학 (대수, 기하, 확률과 통계 등)",
  과학: "중학교 과학 (물리, 화학, 생물, 지구과학 등)",
  역사: "중학교 역사 (한국사, 세계사 등)",
};

/**
 * 문제 사진을 분석하고 유사 문제를 생성하는 API 엔드포인트
 */
export async function POST(req: NextRequest) {
  try {
    const body: AnalyzeRequest = await req.json();
    const { imageBase64, subject, problemCount } = body;

    if (!imageBase64 || !subject || !problemCount) {
      return NextResponse.json({ error: "필수 파라미터가 누락되었습니다." }, { status: 400 });
    }

    const prompt = `당신은 ${subjectGuide[subject]} 전문 교사입니다.
업로드된 문제 사진을 분석하여 다음 형식의 JSON을 반환해주세요.

분석 기준:
1. 문제의 주제와 핵심 개념을 파악
2. 관련 단원의 핵심 개념 요약
3. 유사 문제 ${problemCount}개 생성 (업로드 문제와 동일한 유형)
4. 빈칸 채우기 문제 10개 생성 (핵심 개념 관련)
5. 문제에 기하 도형이 포함된 경우 figureSpec 생성

반드시 아래 JSON 형식으로만 응답하세요 (다른 텍스트 없이):
{
  "subject": "${subject}",
  "topic": "문제의 주제/단원명",
  "conceptSummary": "관련 단원의 핵심 개념 요약 (3~5문장)",
  "keyPoints": ["핵심 포인트 1", "핵심 포인트 2", "핵심 포인트 3"],
  "similarProblems": [
    {
      "number": 1,
      "question": "유사 문제 내용",
      "answer": "정답",
      "explanation": "풀이 설명",
      "figureSpec": null
    }
  ],
  "blankProblems": [
    {
      "number": 1,
      "sentence": "빈칸이 포함된 문장 (빈칸은 ___로 표시)",
      "blank": "빈칸 정답"
    }
  ],
  "figureSpec": null
}

figureSpec 작성 규칙 (최상위 figureSpec과 각 similarProblem의 figureSpec 모두 동일하게 적용):
- 기하 도형이 없으면 null
- 2D: { "kind": "geometry2d", "figureType": "triangle"|"circle"|"quadrilateral",
        "points": {"A": [x,y], ...}, "segments": [["A","B"], ...], "labels": ["A","B",...] }
- 3D: { "kind": "solid3d", "solidType": "prism"|"cube"|"cuboid",
        "base": {"type": "regular", "sides": 3, "edge": 숫자},
        "width": 숫자, "depth": 숫자, "height": 숫자,
        "labels": ["A","B",...],
        "view": {"projection": "isometric", "hiddenLineStyle": "dashed"} }`;

    const response = await client.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${imageBase64}`,
                detail: "high",
              },
            },
            {
              type: "text",
              text: prompt,
            },
          ],
        },
      ],
      max_tokens: 8000,
      temperature: 0.7,
    });

    const content = response.choices[0]?.message?.content ?? "";
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json({ error: "AI 응답을 파싱할 수 없습니다." }, { status: 500 });
    }

    const parsed = JSON.parse(jsonMatch[0]);

    // 원본 문제 도형 파이프라인
    const normalized = normalizeFigureSpec(parsed.figureSpec ?? null, parsed.topic ?? "");
    const validation = validateFigureSpec(normalized.figure);

    let tikz: string | null = null;
    let latex: string | null = null;
    let svg: string | null = null;

    if (normalized.figure && validation.ok) {
      tikz = renderMathFigure(normalized.figure);
      latex = wrapTikzDocument(tikz);
      svg = renderMathFigureSVG(normalized.figure);
    }

    // 유사 문제 도형 파이프라인: 각 문제마다 normalize → validate → render
    const similarProblems = (parsed.similarProblems ?? []).map(
      (problem: { question?: string; figureSpec?: unknown;[key: string]: unknown }) => {
        const pNorm = normalizeFigureSpec(problem.figureSpec ?? null, problem.question ?? "");
        const pValid = validateFigureSpec(pNorm.figure);

        let pSvg: string | null = null;
        let pTikz: string | null = null;

        if (pNorm.figure && pValid.ok) {
          pTikz = renderMathFigure(pNorm.figure);
          pSvg = renderMathFigureSVG(pNorm.figure);
        }

        return { ...problem, figureSpec: pNorm.figure, svg: pSvg, tikz: pTikz };
      }
    );

    const result: AnalysisResult = {
      ...parsed,
      similarProblems,
      figureSpec: normalized.figure,
      tikz,
      latex,
      svg,
      figureWarnings: [...normalized.warnings, ...validation.warnings],
      figureErrors: validation.errors,
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error("분석 오류:", error);
    return NextResponse.json({ error: "문제 분석 중 오류가 발생했습니다." }, { status: 500 });
  }
}
