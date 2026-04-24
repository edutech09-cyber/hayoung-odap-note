"use client";

import { useState } from "react";
import SubjectButton from "@/components/SubjectButton";
import ImageUploader from "@/components/ImageUploader";
import ResultSection from "@/components/ResultSection";
import { Subject, AnalysisResult } from "@/types";

const SUBJECTS: Subject[] = ["국어", "영어", "수학", "과학", "역사"];
const PROBLEM_COUNTS = [3, 5, 10, 15, 20];

const K = {
  bg: "#3A3826",
  card: "#4D4B35",
  accent: "#7B7950",
  accentHover: "#8E8B5E",
  accentBorder: "#65633F",
  textLight: "#EDE9D0",
  textMuted: "#B8B490",
  border: "#5E5C40",
};

export default function Home() {
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [problemCount, setProblemCount] = useState<number>(5);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleImageSelect = (base64: string, preview: string) => {
    setImageBase64(base64);
    setImagePreview(preview);
    setResult(null);
    setError(null);
  };

  const handleGenerate = async () => {
    if (!selectedSubject) { setError("과목을 선택해주세요!"); return; }
    if (!imageBase64) { setError("문제 사진을 업로드해주세요! 📸"); return; }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64, subject: selectedSubject, problemCount }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "오류가 발생했습니다.");
      setResult(data);
      setTimeout(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }), 100);
    } catch (err) {
      setError(err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedSubject(null);
    setImageBase64(null);
    setImagePreview(null);
    setResult(null);
    setError(null);
    setProblemCount(5);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main className="min-h-screen" style={{ backgroundColor: K.bg }}>
      <div className="max-w-2xl mx-auto px-4 py-8">

        {/* 헤더 */}
        <header className="mb-8 flex items-center justify-between gap-4">
          <div className="flex flex-col items-start gap-2 flex-1">
            <h1 className="text-3xl font-extrabold drop-shadow-sm" style={{ color: K.textLight }}>
              하영이의 오답노트
            </h1>
            <p className="text-base font-medium" style={{ color: K.textMuted }}>
              문제 사진을 올리면 AI가 유사 문제를 만들어드려요!
            </p>
            <div className="w-20 h-1.5 rounded-full" style={{ backgroundColor: K.accent }} />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/mascot-dog.png" alt="마스코트" className="w-44 h-44 object-contain drop-shadow-md" />
        </header>

        {/* 메인 카드 */}
        <div className="rounded-3xl shadow-lg p-6 space-y-6 border-2" style={{ backgroundColor: K.card, borderColor: K.border }}>

          {/* 1단계: 과목 선택 */}
          <section>
            <h2 className="text-lg font-bold mb-3 flex items-center gap-2" style={{ color: K.textLight }}>
              <span className="text-white rounded-full w-7 h-7 flex items-center justify-center text-sm font-extrabold" style={{ backgroundColor: K.accent }}>1</span>
              과목 선택
            </h2>
            <div className="flex flex-wrap gap-3 justify-center">
              {SUBJECTS.map((subject) => (
                <SubjectButton
                  key={subject}
                  subject={subject}
                  selected={selectedSubject === subject}
                  onClick={setSelectedSubject}
                />
              ))}
            </div>
          </section>

          <hr style={{ borderColor: K.border }} />

          {/* 2단계: 사진 업로드 */}
          <section>
            <h2 className="text-lg font-bold mb-3 flex items-center gap-2" style={{ color: K.textLight }}>
              <span className="text-white rounded-full w-7 h-7 flex items-center justify-center text-sm font-extrabold" style={{ backgroundColor: K.accent }}>2</span>
              문제 사진 업로드
            </h2>
            <ImageUploader onImageSelect={handleImageSelect} preview={imagePreview} />
          </section>

          <hr style={{ borderColor: K.border }} />

          {/* 3단계: 문제 개수 선택 */}
          <section>
            <h2 className="text-lg font-bold mb-3 flex items-center gap-2" style={{ color: K.textLight }}>
              <span className="text-white rounded-full w-7 h-7 flex items-center justify-center text-sm font-extrabold" style={{ backgroundColor: K.accent }}>3</span>
              유사 문제 개수 선택
            </h2>
            <div className="flex flex-wrap gap-3 justify-center">
              {PROBLEM_COUNTS.map((count) => (
                <button
                  key={count}
                  onClick={() => setProblemCount(count)}
                  className="px-5 py-2 rounded-2xl border-2 font-bold text-base transition-all duration-150 cursor-pointer"
                  style={
                    problemCount === count
                      ? { backgroundColor: K.accent, color: "#fff", borderColor: K.accentBorder, transform: "scale(1.05)" }
                      : { backgroundColor: "#5A583E", color: K.textLight, borderColor: K.border }
                  }
                >
                  {count}개
                </button>
              ))}
            </div>
            <p className="text-center text-sm mt-2" style={{ color: K.textMuted }}>
              현재 선택: <strong style={{ color: K.textLight }}>{problemCount}개</strong>
            </p>
          </section>

          {/* 오류 메시지 */}
          {error && (
            <div className="border-2 rounded-2xl p-4 font-medium text-center" style={{ backgroundColor: "#4A2A2A", borderColor: "#7A4A4A", color: "#F0AAAA" }}>
              {error}
            </div>
          )}

          {/* 생성 버튼 */}
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full py-4 rounded-2xl text-xl font-extrabold transition-all duration-200 cursor-pointer shadow-md border-b-4"
            style={
              loading
                ? { backgroundColor: "#5A583E", color: K.textMuted, borderColor: K.border, cursor: "not-allowed" }
                : { backgroundColor: K.accent, color: "#fff", borderColor: K.accentBorder }
            }
          >
            {loading ? "AI가 문제를 만드는 중..." : "문제 생성하기!"}
          </button>
        </div>

        {/* 결과 섹션 */}
        {result && (
          <>
            <ResultSection result={result} />
            <div className="mt-6 text-center">
              <button
                onClick={handleReset}
                className="px-8 py-3 text-white font-bold rounded-2xl shadow-md border-b-4 transition-all hover:scale-105 cursor-pointer"
                style={{ backgroundColor: K.accent, borderColor: K.accentBorder }}
              >
                🔄 새 문제 분석하기
              </button>
            </div>
          </>
        )}

        {/* 푸터 */}
        <footer className="text-center mt-10 text-sm" style={{ color: K.textMuted }}>
          <p>하영이의 오답노트 · Powered by GPT-4o</p>
        </footer>
      </div>
    </main>
  );
}
