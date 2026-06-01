"use client";

import { useState } from "react";

interface MathFigureCardProps {
  svg: string;
  tikz?: string | null;
  warnings?: string[];
  errors?: string[];
}

const K = {
  card: "#4D4B35",
  border: "#5E5C40",
  accent: "#7B7950",
  textLight: "#EDE9D0",
  textMuted: "#B8B490",
  itemBg: "#5A583E",
  itemBorder: "#6B6948",
};

export default function MathFigureCard({ svg, tikz, warnings = [], errors = [] }: MathFigureCardProps) {
  const [showTikz, setShowTikz] = useState(false);

  return (
    <div className="rounded-3xl p-6 shadow-md border-2" style={{ backgroundColor: K.card, borderColor: K.border }}>
      <h2 className="text-xl font-bold mb-4" style={{ color: K.accent }}>📐 도형</h2>

      {/* SVG 렌더링 */}
      <div
        className="flex justify-center items-center rounded-2xl p-4"
        style={{ backgroundColor: K.itemBg, border: `1px solid ${K.itemBorder}` }}
        dangerouslySetInnerHTML={{ __html: svg }}
      />

      {/* 경고 */}
      {warnings.length > 0 && (
        <ul className="mt-3 space-y-1">
          {warnings.map((w, i) => (
            <li key={i} className="text-xs" style={{ color: K.textMuted }}>⚠ {w}</li>
          ))}
        </ul>
      )}

      {/* 오류 */}
      {errors.length > 0 && (
        <ul className="mt-3 space-y-1">
          {errors.map((e, i) => (
            <li key={i} className="text-xs" style={{ color: "#F0AAAA" }}>✕ {e}</li>
          ))}
        </ul>
      )}

      {/* TikZ 소스 토글 */}
      {tikz && (
        <div className="mt-4">
          <button
            onClick={() => setShowTikz((v) => !v)}
            className="text-xs font-medium px-3 py-1 rounded-xl border transition-all"
            style={{ color: K.textMuted, borderColor: K.border, backgroundColor: K.itemBg }}
          >
            {showTikz ? "TikZ 숨기기" : "TikZ 소스 보기"}
          </button>
          {showTikz && (
            <pre
              className="mt-2 text-xs rounded-xl p-3 overflow-x-auto whitespace-pre-wrap"
              style={{ backgroundColor: "#3A3826", color: K.textMuted, border: `1px solid ${K.border}` }}
            >
              {tikz}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
