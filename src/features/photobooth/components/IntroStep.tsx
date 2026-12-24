import React from "react";
import { Camera } from "lucide-react";
import Button from "../../../components/common/Button";

interface IntroStepProps {
  onStart: () => void;
}

const IntroStep: React.FC<IntroStepProps> = ({ onStart }) => {
  return (
    <div className="max-w-2xl mx-auto text-center py-12 px-6 space-y-6">
      <div className="w-14 h-14 bg-surface border border-rule text-accent rounded-2xl flex items-center justify-center mx-auto">
        <Camera size={26} strokeWidth={1.6} />
      </div>
      <div className="space-y-2">
        <h2 className="text-3xl sm:text-4xl font-semibold text-ink tracking-tight">
          Chụp thử trên trình duyệt
        </h2>
        <p className="text-sm sm:text-base text-muted leading-relaxed max-w-md mx-auto">
          Chọn layout, khung và filter màu trước khi bật camera.
        </p>
      </div>
      <div>
        <Button size="lg" onClick={onStart} withIcon>
          Bắt đầu thiết lập
        </Button>
      </div>
    </div>
  );
};

export default IntroStep;
