"use client";

import { AnalysisResult } from "@/types";
import MathFigureCard from "@/components/MathFigureCard";

interface ResultSectionProps {
  result: AnalysisResult;
}

const K = {
  card: "#4D4B35",
  cardAlt: "#555340",
  border: "#5E5C40",
  accent: "#7B7950",
  textLight: "#EDE9D0",
  textMuted: "#B8B490",
  itemBg: "#5A583E",
  itemBorder: "#6B6948",
};

/** 분석 결과 및 생성된 문제 표시 컴포넌트 */
export default function ResultSection({ result }: ResultSectionProps) {
  return (
    <div className="space-y-6 mt-8">
      {/* 도형 SVG */}
      {result.svg && (
        <MathFigureCard
          svg={result.svg}
          tikz={result.tikz}
          warnings={result.figureWarnings}
          errors={result.figureErrors}
        />
      )}

      {/* 주제 및 개념 요약 */}
      <div className="rounded-3xl p-6 shadow-md border-2" style={{ backgroundColor: K.card, borderColor: K.border }}>
        <h2 className="text-xl font-bold mb-1" style={{ color: K.accent }}>분석된 주제</h2>
        <p className="text-2xl font-extrabold mb-4" style={{ color: K.textLight }}>{result.topic}</p>

        <h3 className="text-lg font-bold mb-2" style={{ color: K.textMuted }}>📚 핵심 개념 요약</h3>
        <p className="leading-relaxed rounded-2xl p-4 whitespace-pre-wrap" style={{ backgroundColor: K.itemBg, color: K.textLight }}>
          {result.conceptSummary}
        </p>

        {result.keyPoints.length > 0 && (
          <div className="mt-4">
            <h3 className="text-lg font-bold mb-2" style={{ color: K.textMuted }}>⭐ 핵심 포인트</h3>
            <ul className="space-y-2">
              {result.keyPoints.map((point, i) => (
                <li key={i} className="flex items-start gap-2" style={{ color: K.textLight }}>
                  <span className="font-bold mt-0.5" style={{ color: K.accent }}>✔</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* 유사 문제 */}
      <div className="rounded-3xl p-6 shadow-md border-2" style={{ backgroundColor: K.card, borderColor: K.border }}>
        <h2 className="text-xl font-bold mb-4" style={{ color: K.accent }}>
          유사 문제 ({result.similarProblems.length}개)
        </h2>
        <div className="space-y-5">
          {result.similarProblems.map((problem) => (
            <div key={problem.number} className="rounded-2xl p-4 border" style={{ backgroundColor: K.itemBg, borderColor: K.itemBorder }}>
              <p className="font-bold mb-2" style={{ color: K.textLight }}>
                <span className="inline-block text-white rounded-full w-7 h-7 text-center leading-7 mr-2 text-sm" style={{ backgroundColor: K.accent }}>
                  {problem.number}
                </span>
                {problem.question}
              </p>

              {/* 유사 문제 도형 */}
              {problem.svg && (
                <div
                  className="flex justify-center rounded-xl p-3 my-2"
                  style={{ backgroundColor: K.card, border: `1px solid ${K.itemBorder}` }}
                  dangerouslySetInnerHTML={{ __html: problem.svg }}
                />
              )}

              <details className="mt-2">
                <summary className="cursor-pointer font-medium text-sm" style={{ color: K.textMuted }}>
                  💡 정답 및 풀이 보기
                </summary>
                <div className="mt-2 pl-4 border-l-2" style={{ borderColor: K.accent }}>
                  <p className="font-bold" style={{ color: "#A8C87A" }}>정답: {problem.answer}</p>
                  {problem.explanation && (
                    <p className="text-sm mt-1 whitespace-pre-wrap" style={{ color: K.textMuted }}>{problem.explanation}</p>
                  )}
                </div>
              </details>
            </div>
          ))}
        </div>
      </div>

      {/* 빈칸 채우기 문제 */}
      <div className="rounded-3xl p-6 shadow-md border-2" style={{ backgroundColor: K.card, borderColor: K.border }}>
        <h2 className="text-xl font-bold mb-4" style={{ color: K.accent }}>
          ✏️ 빈칸 채우기 문제 (10개)
        </h2>
        <div className="space-y-3">
          {result.blankProblems.map((problem) => (
            <div key={problem.number} className="rounded-2xl p-4 border" style={{ backgroundColor: K.itemBg, borderColor: K.itemBorder }}>
              <p className="mb-2" style={{ color: K.textLight }}>
                <span className="inline-block text-white rounded-full w-7 h-7 text-center leading-7 mr-2 text-sm" style={{ backgroundColor: K.accent }}>
                  {problem.number}
                </span>
                {problem.sentence}
              </p>
              <details className="mt-1">
                <summary className="cursor-pointer font-medium text-sm" style={{ color: K.textMuted }}>
                  💡 정답 보기
                </summary>
                <p className="mt-1 pl-4 font-bold border-l-2" style={{ color: "#A8C87A", borderColor: K.accent }}>
                  {problem.blank}
                </p>
              </details>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
