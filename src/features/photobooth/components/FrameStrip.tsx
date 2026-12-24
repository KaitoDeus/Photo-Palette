import React from "react";
import { Frame } from "../types";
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
}

export const FrameStrip: React.FC<FrameStripProps> = ({
  frame,
  filled,
  size = "md",
  photos = [],
  disableHover = false,
  imageFit = "cover",
  filterCss,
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
    </div>
  );
};
