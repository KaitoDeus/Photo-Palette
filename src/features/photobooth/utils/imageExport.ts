import { BoothSignature, Frame, ImageSlot, StampPresetId } from "../types";

export const STAMP_PRESETS: Array<{ id: StampPresetId; label: string }> = [
  { id: "none", label: "Không" },
  { id: "season-2", label: "S2" },
  { id: "heart", label: "Tim" },
  { id: "star", label: "Sao" },
  { id: "film", label: "Film" },
];

export const SIGNATURE_COLORS = ["#1C1917", "#8B1E28", "#2B4C65", "#FFFFFF"];

function drawVectorStamp(
  ctx: CanvasRenderingContext2D,
  stamp: StampPresetId,
  x: number,
  y: number,
  size: number,
  color: string,
): void {
  if (stamp === "none") return;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, size * 0.09);

  if (stamp === "heart") {
    const s = size * 0.45;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.65);
    ctx.bezierCurveTo(-s * 1.1, -s * 0.05, -s * 1.0, -s * 1.05, 0, -s * 0.35);
    ctx.bezierCurveTo(s * 1.0, -s * 1.05, s * 1.1, -s * 0.05, 0, s * 0.65);
    ctx.fill();
  } else if (stamp === "star") {
    const outer = size * 0.5;
    const inner = size * 0.22;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const angle = (Math.PI / 5) * i - Math.PI / 2;
      const px = Math.cos(angle) * r;
      const py = Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else if (stamp === "season-2") {
    ctx.beginPath();
    ctx.roundRect(-size * 0.62, -size * 0.36, size * 1.24, size * 0.72, size * 0.16);
    ctx.stroke();
    ctx.font = `600 ${Math.round(size * 0.42)}px "JetBrains Mono", monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("S2", 0, size * 0.02);
  } else if (stamp === "film") {
    const w = size * 1.15;
    const h = size * 0.72;
    ctx.strokeRect(-w / 2, -h / 2, w, h);
    const hole = size * 0.12;
    for (let i = -1; i <= 1; i++) {
      ctx.fillRect(i * size * 0.32 - hole / 2, -h / 2 + hole * 0.6, hole, hole * 0.7);
      ctx.fillRect(i * size * 0.32 - hole / 2, h / 2 - hole * 1.3, hole, hole * 0.7);
    }
  }
  ctx.restore();
}

export function computeFrameSlots(frame: Frame): {
  w: number;
  h: number;
  slots: ImageSlot[];
} {
  const is1x4 = frame.layout === "1x4";
  const is6Cut = frame.layout === "6-cut";
  const is9Cut = frame.layout === "9-cut";
  const is1x1 = frame.layout === "1x1";

  const base = frame.customMetrics || {
    w: is6Cut ? 1200 : is9Cut ? 1080 : 600,
    h: is1x4 ? 1800 : is6Cut ? 840 : is9Cut ? 1240 : 900,
    pt: 60,
    pb: 100,
    pl: 20,
    pr: 20,
    rowGap: 16,
    colGap: 16,
  };

  if (base.imageSlots && base.imageSlots.length > 0) {
    return { w: base.w, h: base.h, slots: base.imageSlots };
  }

  const colGap = base.colGap ?? 16;
  const availW = base.w - base.pl - base.pr;
  const availH = base.h - base.pt - base.pb;
  const slots: ImageSlot[] = [];

  if (is1x4) {
    const slotH = (availH - 3 * base.rowGap) / 4;
    for (let i = 0; i < 4; i++) {
      slots.push({ x: base.pl, y: base.pt + i * (slotH + base.rowGap), w: availW, h: slotH });
    }
  } else if (is6Cut) {
    const cols = 3;
    const rows = 2;
    const slotW = (availW - (cols - 1) * colGap) / cols;
    const slotH = (availH - (rows - 1) * base.rowGap) / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        slots.push({
          x: base.pl + c * (slotW + colGap),
          y: base.pt + r * (slotH + base.rowGap),
          w: slotW,
          h: slotH,
        });
      }
    }
  } else if (is9Cut) {
    const cols = 3;
    const rows = 3;
    const slotW = (availW - (cols - 1) * colGap) / cols;
    const slotH = (availH - (rows - 1) * base.rowGap) / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        slots.push({
          x: base.pl + c * (slotW + colGap),
          y: base.pt + r * (slotH + base.rowGap),
          w: slotW,
          h: slotH,
        });
      }
    }
  } else if (is1x1) {
    slots.push({ x: base.pl, y: base.pt, w: availW, h: availH });
  } else {
    const slotW = (availW - colGap) / 2;
    const slotH = (availH - base.rowGap) / 2;
    slots.push({ x: base.pl, y: base.pt, w: slotW, h: slotH });
    slots.push({ x: base.pl + slotW + colGap, y: base.pt, w: slotW, h: slotH });
    slots.push({ x: base.pl, y: base.pt + slotH + base.rowGap, w: slotW, h: slotH });
    slots.push({
      x: base.pl + slotW + colGap,
      y: base.pt + slotH + base.rowGap,
      w: slotW,
      h: slotH,
    });
  }

  return { w: base.w, h: base.h, slots };
}

export const exportFinalImage = async (
  frame: Frame,
  photos: string[],
  filterCss?: string,
  signature?: BoothSignature,
): Promise<string> => {
  const { w: baseW, h: baseH, slots: rawSlots } = computeFrameSlots(frame);
  const scale = Math.max(1, 2400 / Math.max(baseW, baseH));
  const width = Math.round(baseW * scale);
  const height = Math.round(baseH * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) throw new Error("Could not get canvas context");

  const colorMap: Record<string, string> = {
    "bg-pink-50": "#fdf2f8",
    "bg-blue-50": "#eff6ff",
    "bg-red-50": "#fef2f2",
    "bg-purple-50": "#faf5ff",
    "bg-yellow-50": "#fefce8",
    "bg-slate-50": "#f8fafc",
    "bg-white": "#ffffff",
  };
  ctx.fillStyle = frame.color ? colorMap[frame.color] || "#ffffff" : "#ffffff";
  ctx.fillRect(0, 0, width, height);

  const loadImage = (src: string): Promise<HTMLImageElement> =>
    new Promise((res, rej) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => res(img);
      img.onerror = rej;
      img.src = src;
    });

  for (let i = 0; i < rawSlots.length; i++) {
    const slot = rawSlots[i];
    const photoSrc = photos[i] || photos[0];
    if (!photoSrc) continue;
    try {
      const img = await loadImage(photoSrc);
      const targetRatio = slot.w / slot.h;
      const imgRatio = img.width / img.height;
      let sw: number;
      let sh: number;
      let sx: number;
      let sy: number;

      if (imgRatio > targetRatio) {
        sh = img.height;
        sw = sh * targetRatio;
        sx = (img.width - sw) / 2;
        sy = 0;
      } else {
        sw = img.width;
        sh = sw / targetRatio;
        sx = 0;
        sy = (img.height - sh) / 2;
      }

      ctx.save();
      if (filterCss) ctx.filter = filterCss;
      ctx.drawImage(
        img,
        sx,
        sy,
        sw,
        sh,
        slot.x * scale,
        slot.y * scale,
        slot.w * scale,
        slot.h * scale,
      );
      ctx.restore();
    } catch (e) {
      console.error("Failed to load photo", i, e);
    }
  }

  if (frame.overlayImage) {
    try {
      const overlayImg = await loadImage(frame.overlayImage);
      ctx.drawImage(overlayImg, 0, 0, width, height);
    } catch (e) {
      console.error("Failed to load frame overlay", e);
    }
  } else {
    ctx.fillStyle = "#1c1917";
    ctx.font = `600 ${Math.round(width * 0.036)}px sans-serif`;
    ctx.textAlign = "left";
    ctx.fillText("Photo Palette", Math.round(width * 0.04), height - Math.round(height * 0.025));
    ctx.textAlign = "right";
    ctx.fillText(
      new Date().toLocaleDateString("vi-VN"),
      width - Math.round(width * 0.04),
      height - Math.round(height * 0.025),
    );
  }

  if (signature && (signature.text.trim() || signature.stamp !== "none")) {
    const inkColor = signature.color || "#1C1917";
    const marginX = Math.round(width * 0.055);
    const baseY = height - Math.round(height * 0.032);
    const stampSize = Math.round(Math.min(width, height) * 0.048);

    if (signature.text.trim()) {
      ctx.save();
      ctx.fillStyle = inkColor;
      ctx.font = `600 ${Math.round(Math.min(width, height) * 0.042)}px "Dancing Script", Georgia, serif`;
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      ctx.fillText(signature.text.trim().slice(0, 28), marginX, baseY);
      ctx.restore();
    }

    if (signature.stamp !== "none") {
      drawVectorStamp(
        ctx,
        signature.stamp,
        width - marginX - stampSize * 0.6,
        baseY - stampSize * 0.25,
        stampSize,
        inkColor,
      );
    }
  }

  return canvas.toDataURL("image/jpeg", 0.94);
};
