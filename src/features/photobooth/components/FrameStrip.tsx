import React from "react";
import { BoothSignature, Frame } from "../types";
import { computeFrameSlots } from "../utils/imageExport";
import model1 from "../../../assets/photobooth/model-1.webp";
import model2 from "../../../assets/photobooth/model-2.webp";
import model3 from "../../../assets/photobooth/model-3.webp";
import model4 from "../../../assets/photobooth/model-4.webp";
import model1x4_1 from "../../../assets/photobooth/model-1x4-1.webp";
import model1x4_2 from "../../../assets/photobooth/model-1x4-2.webp";
import model1x4_3 from "../../../assets/photobooth/model-1x4-3.webp";
import model1x4_4 from "../../../assets/photobooth/model-1x4-4.webp";

const MODELS = [model1, model2, model3, model4];
const MODELS_1X4 = [model1x4_1, model1x4_2, model1x4_3, model1x4_4];

interface FrameStripProps {
  frame: Frame;
  filled: boolean;
  size?: "sm" | "md" | "lg" | "xl";
  photos?: string[];
  disableHover?: boolean;
  aspectMode?: "capture" | "original";
  imageFit?: "cover" | "fill";
  filterCss?: string;
  signature?: BoothSignature;
}

function renderStampIcon(stamp: BoothSignature["stamp"], color: string) {
  if (stamp === "none") return null;
  if (stamp === "heart") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill={color} aria-hidden="true">
        <path d="M12 21s-7-4.5-9.5-8.5C.5 9.2 2.5 5 6.5 5c2.2 0 3.7 1.2 5.5 3.1C13.8 6.2 15.3 5 17.5 5c4 0 6 4.2 4 7.5C19 16.5 12 21 12 21z" />
      </svg>
    );
  }
  if (stamp === "star") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill={color} aria-hidden="true">
        <path d="m12 2 2.9 6.2 6.8.8-5 4.7 1.3 6.8L12 17.2 6 20.5l1.3-6.8-5-4.7 6.8-.8z" />
      </svg>
    );
  }
  if (stamp === "season-2") {
    return (
      <span
        className="font-mono-meta text-[10px] font-semibold px-1.5 py-0.5 rounded border leading-none"
        style={{ color, borderColor: color }}
      >
        S2
      </span>
    );
  }
  return (
    <svg width="18" height="14" viewBox="0 0 24 18" fill="none" stroke={color} strokeWidth="1.8" aria-hidden="true">
      <rect x="1.5" y="1.5" width="21" height="15" rx="1.5" />
      <rect x="4" y="3.5" width="2.5" height="2" fill={color} stroke="none" />
      <rect x="10.75" y="3.5" width="2.5" height="2" fill={color} stroke="none" />
      <rect x="17.5" y="3.5" width="2.5" height="2" fill={color} stroke="none" />
      <rect x="4" y="12.5" width="2.5" height="2" fill={color} stroke="none" />
      <rect x="10.75" y="12.5" width="2.5" height="2" fill={color} stroke="none" />
      <rect x="17.5" y="12.5" width="2.5" height="2" fill={color} stroke="none" />
    </svg>
  );
}

export const FrameStrip: React.FC<FrameStripProps> = ({
  frame,
  filled,
  size = "md",
  photos = [],
  disableHover = false,
  imageFit = "cover",
  filterCss,
  signature,
}) => {
  const isStrip = frame.layout === "1x4";
  const is6Cut = frame.layout === "6-cut";
  const is9Cut = frame.layout === "9-cut";

  const { w: baseW, h: baseH, slots } = computeFrameSlots(frame);
  const ratio = `${baseW} / ${baseH}`;

  const widthClassMap: Record<NonNullable<FrameStripProps["size"]>, string> = {
    sm: isStrip
      ? "w-[50px]"
      : is6Cut
        ? "w-[132px]"
        : is9Cut
          ? "w-[104px]"
          : "w-[96px]",
    md: isStrip
      ? "w-[96px]"
      : is6Cut
        ? "w-[280px] sm:w-[320px]"
        : is9Cut
          ? "w-[220px]"
          : "w-[190px]",
    lg: isStrip
      ? "w-[230px] max-w-[44vw]"
      : is6Cut
        ? "w-[680px] max-w-[85vw]"
        : is9Cut
          ? "w-[460px] max-w-[82vw]"
          : "w-[400px] max-w-[80vw]",
    xl: isStrip
      ? "w-[240px] sm:w-[270px]"
      : is6Cut
        ? "w-[520px] max-w-[92vw]"
        : is9Cut
          ? "w-[420px] max-w-[90vw]"
          : "w-[360px] sm:w-[400px] max-w-[90vw]",
  };

  return (
    <div
      className={`relative overflow-hidden bg-white border border-rule ${widthClassMap[size]} ${
        disableHover ? "" : "transition-transform duration-200 hover:scale-[1.02]"
      }`}
      style={{ aspectRatio: ratio }}
    >
      {slots.map((slot, i) => {
        const sampleSrc = isStrip || is6Cut
          ? MODELS_1X4[i % MODELS_1X4.length]
          : MODELS[i % MODELS.length];
        const imgSrc = photos.length > 0 ? photos[i] || photos[0] : sampleSrc;

        return (
          <div
            key={i}
            className="absolute bg-subtle overflow-hidden z-0"
            style={{
              top: `calc(${(slot.y / baseH) * 100}% - 1px)`,
              left: `calc(${(slot.x / baseW) * 100}% - 1px)`,
              width: `calc(${(slot.w / baseW) * 100}% + 2px)`,
              height: `calc(${(slot.h / baseH) * 100}% + 2px)`,
            }}
          >
            {filled && (
              <img
                src={imgSrc}
                alt={`Ảnh ô ${i + 1}`}
                loading="eager"
                decoding="async"
                className={`w-full h-full object-center ${
                  imageFit === "fill" ? "object-fill" : "object-cover"
                }`}
                style={filterCss ? { filter: filterCss } : undefined}
              />
            )}
          </div>
        );
      })}

      {frame.overlayImage ? (
        <img
          src={frame.overlayImage}
          alt={frame.name}
          loading="eager"
          decoding="async"
          className="absolute inset-0 w-full h-full object-fill z-20 pointer-events-none"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      ) : (
        <div className="absolute inset-x-0 bottom-0 z-20 px-2 pb-1.5 flex items-center justify-between text-[9px] font-mono-meta text-ink pointer-events-none bg-surface/85 border-t border-rule">
          <span className="truncate">Photo Palette</span>
          {size !== "sm" && (
            <span className="shrink-0">
              {new Date().toLocaleDateString("vi-VN")}
            </span>
          )}
        </div>
      )}

      {signature && (signature.text.trim() || signature.stamp !== "none") && (
        <div
          className="absolute inset-x-0 bottom-0 z-30 px-3 pb-2.5 flex items-end justify-between gap-2 pointer-events-none"
          style={{ color: signature.color || "#1C1917" }}
        >
          <span className="font-script text-base sm:text-lg font-semibold leading-none truncate">
            {signature.text.trim()}
          </span>
          <span className="shrink-0 flex items-center">
            {renderStampIcon(signature.stamp, signature.color || "#1C1917")}
          </span>
        </div>
      )}
    </div>
  );
};
