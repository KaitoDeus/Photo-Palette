import React from "react";
import { Camera } from "lucide-react";
import Button from "../../../components/common/Button";
import { useI18n } from "../../../i18n/I18nContext";

interface IntroStepProps {
  onStart: () => void;
}

const IntroStep: React.FC<IntroStepProps> = ({ onStart }) => {
  const { t } = useI18n();
  return (
    <div className="max-w-2xl mx-auto text-center py-12 px-6 space-y-6">
      <div className="w-14 h-14 bg-surface border border-rule text-accent rounded-2xl flex items-center justify-center mx-auto">
        <Camera size={26} strokeWidth={1.6} />
      </div>
      <div className="space-y-2">
        <h2 className="text-3xl sm:text-4xl font-semibold text-ink tracking-tight">
          {t("intro.title")}
        </h2>
        <p className="text-sm sm:text-base text-muted leading-relaxed max-w-md mx-auto">
          {t("intro.desc")}
        </p>
      </div>
      <div>
        <Button size="lg" onClick={onStart} withIcon>
          {t("intro.cta")}
        </Button>
      </div>
    </div>
  );
};

export default IntroStep;
