"use client";

interface ChickMascotProps {
  size?: "sm" | "md" | "lg";
  animate?: boolean;
}

/** 병아리 마스코트 SVG 컴포넌트 */
export default function ChickMascot({ size = "md", animate = true }: ChickMascotProps) {
  const sizes = { sm: 60, md: 100, lg: 140 };
  const px = sizes[size];

  return (
    <div className={animate ? "animate-bounce-slow" : ""} style={{ width: px, height: px }}>
      <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* 몸통 */}
        <ellipse cx="50" cy="65" rx="28" ry="25" fill="#FFD700" />
        {/* 머리 */}
        <circle cx="50" cy="38" r="22" fill="#FFE135" />
        {/* 왼쪽 날개 */}
        <ellipse cx="22" cy="68" rx="10" ry="7" fill="#FFC107" transform="rotate(-20 22 68)" />
        {/* 오른쪽 날개 */}
        <ellipse cx="78" cy="68" rx="10" ry="7" fill="#FFC107" transform="rotate(20 78 68)" />
        {/* 왼쪽 눈 */}
        <circle cx="43" cy="34" r="5" fill="white" />
        <circle cx="44" cy="35" r="3" fill="#333" />
        <circle cx="45" cy="34" r="1" fill="white" />
        {/* 오른쪽 눈 */}
        <circle cx="57" cy="34" r="5" fill="white" />
        <circle cx="58" cy="35" r="3" fill="#333" />
        <circle cx="59" cy="34" r="1" fill="white" />
        {/* 부리 */}
        <ellipse cx="50" cy="43" rx="5" ry="3" fill="#FF8C00" />
        <path d="M45 43 L55 43 L50 47 Z" fill="#FF6B00" />
        {/* 왼쪽 발 */}
        <line x1="40" y1="88" x2="35" y2="95" stroke="#FF8C00" strokeWidth="3" strokeLinecap="round" />
        <line x1="35" y1="95" x2="29" y2="93" stroke="#FF8C00" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="35" y1="95" x2="33" y2="98" stroke="#FF8C00" strokeWidth="2.5" strokeLinecap="round" />
        {/* 오른쪽 발 */}
        <line x1="60" y1="88" x2="65" y2="95" stroke="#FF8C00" strokeWidth="3" strokeLinecap="round" />
        <line x1="65" y1="95" x2="71" y2="93" stroke="#FF8C00" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="65" y1="95" x2="67" y2="98" stroke="#FF8C00" strokeWidth="2.5" strokeLinecap="round" />
        {/* 볼 홍조 */}
        <circle cx="37" cy="42" r="4" fill="#FFB7B7" opacity="0.6" />
        <circle cx="63" cy="42" r="4" fill="#FFB7B7" opacity="0.6" />
        {/* 머리 털 */}
        <path d="M46 17 Q50 10 54 17" stroke="#FFB800" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M50 16 Q50 8 50 16" stroke="#FFB800" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </svg>
    </div>
  );
}
