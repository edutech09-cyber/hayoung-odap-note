"use client";

import { useRef, useState } from "react";

interface ImageUploaderProps {
  onImageSelect: (base64: string, preview: string) => void;
  preview: string | null;
}

/** 문제 사진 업로드 컴포넌트 */
export default function ImageUploader({ onImageSelect, preview }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const processFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      const base64 = dataUrl.split(",")[1];
      onImageSelect(base64, dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  };

  return (
    <div
      className="relative border-4 border-dashed rounded-3xl p-6 text-center cursor-pointer transition-all duration-200 min-h-[200px] flex flex-col items-center justify-center"
      style={{
        borderColor: dragging ? "#9B9B6A" : "#7B7950",
        backgroundColor: dragging ? "#555340" : "#504E38",
      }}
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) processFile(f); }}
      />
      {preview ? (
        <div className="w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="업로드된 문제" className="max-h-64 mx-auto rounded-2xl shadow-md object-contain" />
          <p className="mt-3 text-sm font-medium" style={{ color: "#B8B490" }}>📷 클릭하여 다른 사진으로 교체</p>
        </div>
      ) : (
        <>
          <div className="text-5xl mb-3">📸</div>
          <p className="font-bold text-lg" style={{ color: "#EDE9D0" }}>문제 사진을 여기에 올려주세요!</p>
          <p className="text-sm mt-1" style={{ color: "#B8B490" }}>클릭하거나 사진을 드래그해서 넣어주세요</p>
        </>
      )}
    </div>
  );
}
