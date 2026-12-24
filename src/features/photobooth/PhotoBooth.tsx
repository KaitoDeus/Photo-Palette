import React, { useState } from "react";
import { usePhotoBooth } from "./hooks/usePhotoBooth";
import IntroStep from "./components/IntroStep";
import LayoutSelectionStep from "./components/LayoutSelectionStep";
import ProcessingStep from "./components/ProcessingStep";
import ResultStep from "./components/ResultStep";
import { CustomerBookingModal } from "./components/CustomerBookingModal";

const PhotoBooth: React.FC = () => {
  const {
    state,
    refs: { videoRef, canvasRef },
    actions,
  } = usePhotoBooth();
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  const renderStep = () => {
    switch (state.step) {
      case "INTRO":
        return <IntroStep onStart={actions.handleStart} />;
      case "SELECT_FRAME":
      case "CAPTURE":
        return (
          <LayoutSelectionStep
            selectedLayout={state.selectedLayout}
            selectedFrame={state.selectedFrame}
            selectedFilter={state.selectedFilter}
            countDownDuration={state.countDownDuration}
            permissionDenied={state.permissionDenied}
            isCameraActive={state.isCameraActive}
            videoRef={videoRef}
            isMirrored={state.isMirrored}
            isRecapEnabled={state.isRecapEnabled}
            onSelectLayout={actions.setSelectedLayout}
            onSelectFrame={actions.setSelectedFrame}
            onSelectFilter={actions.setSelectedFilter}
            onSelectCountDown={actions.setCountDownDuration}
            onToggleMirror={actions.toggleMirrored}
            onToggleRecap={actions.toggleRecap}
            onStartCamera={actions.startCamera}
            onStartCapture={actions.startCaptureSequence}
            onManualCapture={actions.handleManualCapture}
            onAbortCapture={actions.abortCapture}
            onBack={
              state.retakeIndex !== null
                ? actions.cancelRetakeShot
                : actions.goToStart
            }
            countDown={state.countDown}
            photos={state.photos}
            retakeIndex={state.retakeIndex}
            lastPhoto={state.lastPhoto}
            isCapturing={state.step === "CAPTURE"}
          />
        );
      case "PROCESSING":
        return <ProcessingStep />;
      case "RESULT":
        return (
          <ResultStep
            photos={state.photos}
            selectedLayout={state.selectedLayout}
            selectedFrame={state.selectedFrame}
            selectedFilter={state.selectedFilter}
            recapVideoUrl={state.recapVideoUrl}
            onRetake={actions.handleRetake}
            onRetakeShot={actions.startRetakeShot}
            onBooking={() => setIsBookingOpen(true)}
            onSelectFrame={actions.setSelectedFrame}
          />
        );
      default:
        return null;
    }
  };

  return (
    <section
      id="photobooth"
      className="relative z-20 py-16 lg:py-20 bg-surface min-h-[540px] flex items-center"
    >
      <canvas ref={canvasRef} className="hidden" />
      <div className="w-full">{renderStep()}</div>
      <CustomerBookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
      />
    </section>
  );
};

export default PhotoBooth;
