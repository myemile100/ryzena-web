import React from "react";

interface RyzenaLogoProps {
  /** "dark" renders light wordmark + acid-lime mark (for dark backgrounds); "light" renders dark wordmark (for light backgrounds) */
  variant?: "dark" | "light";
  className?: string;
  height?: number;
}

export function RyzenaLogo({ variant = "dark", className = "", height = 28 }: RyzenaLogoProps) {
  const isDark = variant === "dark";
  const fontSize = Math.round(height * 0.82);
  const markSize = Math.round(height * 0.9);
  const squareSize = Math.round(markSize * 0.6);

  return (
    <span
      className={`inline-flex items-center select-none ${className}`}
      style={{
        gap: `${Math.round(height * 0.38)}px`,
        fontFamily: "var(--font-manrope), Manrope, system-ui, sans-serif",
      }}
    >
      {/* Rotated double-square geometric mark */}
      <span
        aria-hidden="true"
        className="relative inline-grid shrink-0 -rotate-[20deg] place-items-center"
        style={{ width: `${markSize}px`, height: `${markSize}px` }}
      >
        <span
          className="absolute rounded-[4px] border-2"
          style={{
            width: `${squareSize}px`,
            height: `${squareSize}px`,
            borderColor: isDark ? "#c5ff65" : "#08090d",
          }}
        />
        <span
          className="absolute rounded-[4px] border-2"
          style={{
            width: `${squareSize}px`,
            height: `${squareSize}px`,
            borderColor: isDark ? "#c5ff65" : "#4b7a00",
            opacity: isDark ? 0.55 : 0.75,
            transform: `translate(${Math.round(markSize * 0.2)}px, ${-Math.round(markSize * 0.16)}px)`,
          }}
        />
      </span>

      {/* Tight-tracked lowercase grotesque wordmark */}
      <span
        className="font-extrabold leading-none tracking-[-0.055em]"
        style={{
          fontSize: `${fontSize}px`,
          color: isDark ? "#f4f3f0" : "#08090d",
        }}
      >
        ryzena
      </span>
    </span>
  );
}
