import React from "react";
import { Loader2 } from "lucide-react";

const ProcessingStep: React.FC = () => (
  <div className="h-80 flex flex-col items-center justify-center text-center p-8 gap-3">
    <Loader2 size={28} strokeWidth={1.6} className="text-accent animate-spin" />
    <h3 className="text-base font-semibold text-ink">Đang hoàn thiện ảnh...</h3>
    <p className="font-mono-meta text-xs text-meta">
      ghép khung · áp filter màu · chuẩn bị qr
    </p>
  </div>
);

export default ProcessingStep;
