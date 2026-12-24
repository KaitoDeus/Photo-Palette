import { useCallback, useEffect, useRef, useState } from "react";
import {
  BoothStep,
  CountdownDuration,
  FilterPresetId,
  Frame,
  LayoutType,
} from "../types";
import { getLayoutConfig, LAYOUT_TO_FRAME } from "../constants";
import { getFilterPreset } from "../filters";
import { FRAMES } from "../data/frames";
import { useAdmin } from "../../admin/context/AdminContext";

export const usePhotoBooth = () => {
  const { frames } = useAdmin();
  const [step, setStep] = useState<BoothStep>("INTRO");
  const [selectedLayout, setSelectedLayout] = useState<LayoutType>("STRIP_1X4");
  const [selectedFrame, setSelectedFrame] = useState<Frame>(
    () => frames[0] || FRAMES[0],
  );
  const [selectedFilter, setSelectedFilter] =
    useState<FilterPresetId>("original");
  const [photos, setPhotos] = useState<string[]>([]);
  const [retakeIndex, setRetakeIndex] = useState<number | null>(null);
  const [countDownDuration, setCountDownDuration] =
    useState<CountdownDuration>(3);
  const [countDown, setCountDown] = useState<number | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [lastPhoto, setLastPhoto] = useState<string | null>(null);
  const [isMirrored, setIsMirrored] = useState(true);
  const [isRecapEnabled, setIsRecapEnabled] = useState(true);
  const [recapVideoUrl, setRecapVideoUrl] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const animationFrameRef = useRef<number | null>(null);
  const isAutoCapturingRef = useRef<boolean>(false);
  const photosCountRef = useRef<number>(0);
  const recapUrlRef = useRef<string | null>(null);

  const revokeRecapUrl = useCallback(() => {
    if (recapUrlRef.current) {
      URL.revokeObjectURL(recapUrlRef.current);
      recapUrlRef.current = null;
    }
    setRecapVideoUrl(null);
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  }, []);

  const stopRecorder = useCallback(() => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopRecorder();
      stopCamera();
      revokeRecapUrl();
    };
  }, [stopRecorder, stopCamera, revokeRecapUrl]);

  // Attach active camera stream whenever the <video> element mounts or switches
  useEffect(() => {
    if (
      isCameraActive &&
      streamRef.current &&
      videoRef.current &&
      videoRef.current.srcObject !== streamRef.current
    ) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [isCameraActive, step]);

  const handleSelectLayout = useCallback(
    (layout: LayoutType) => {
      setSelectedLayout(layout);
      const frameLayoutStr = LAYOUT_TO_FRAME[layout];
      const matchingFrame =
        frames.find((f) => f.layout === frameLayoutStr) ||
        FRAMES.find((f) => f.layout === frameLayoutStr);

      if (matchingFrame) {
        setSelectedFrame(matchingFrame);
      } else {
        setSelectedFrame({
          id: `fallback-${frameLayoutStr}`,
          name: "Photo Palette Basic",
          layout: frameLayoutStr,
          category: "GENERAL",
          serviceType: "PHOTOBOOTH",
          color: "bg-white",
          borderColor: "border-rule",
          textColor: "text-ink",
        });
      }
    },
    [frames],
  );

  const startCamera = useCallback(async () => {
    try {
      const cfg = getLayoutConfig(selectedLayout);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { min: 640, ideal: 1280 },
          height: { min: 480, ideal: 720 },
          aspectRatio: { ideal: cfg.targetWidth / cfg.targetHeight },
        },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setPermissionDenied(false);
      setIsCameraActive(true);
      return true;
    } catch (err) {
      console.error("Camera error:", err);
      setPermissionDenied(true);
      setIsCameraActive(false);
      return false;
    }
  }, [selectedLayout]);

  const drawCoverFrame = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      video: HTMLVideoElement,
      targetWidth: number,
      targetHeight: number,
      cssFilter: string,
    ) => {
      const videoRatio = video.videoWidth / video.videoHeight;
      const targetRatio = targetWidth / targetHeight;
      let sw: number;
      let sh: number;
      let sx: number;
      let sy: number;

      if (videoRatio > targetRatio) {
        sh = video.videoHeight;
        sw = sh * targetRatio;
        sx = (video.videoWidth - sw) / 2;
        sy = 0;
      } else {
        sw = video.videoWidth;
        sh = sw / targetRatio;
        sx = 0;
        sy = (video.videoHeight - sh) / 2;
      }

      ctx.save();
      if (isMirrored) {
        ctx.translate(targetWidth, 0);
        ctx.scale(-1, 1);
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.filter = cssFilter;
      ctx.drawImage(video, sx, sy, sw, sh, 0, 0, targetWidth, targetHeight);
      ctx.restore();
    },
    [isMirrored],
  );

  const capturePhoto = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return null;
    if (video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
      return null;
    }

    const { targetWidth, targetHeight } = getLayoutConfig(selectedLayout);
    const filterCss = getFilterPreset(selectedFilter).cssFilter;

    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return null;

    drawCoverFrame(ctx, video, targetWidth, targetHeight, filterCss);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    if (retakeIndex !== null) {
      setPhotos((prev) =>
        prev.map((item, idx) => (idx === retakeIndex ? dataUrl : item)),
      );
    } else {
      photosCountRef.current += 1;
      setPhotos((prev) => [...prev, dataUrl]);
    }
    return dataUrl;
  }, [selectedLayout, selectedFilter, drawCoverFrame, retakeIndex]);

  const startRecorder = useCallback(() => {
    if (!isRecapEnabled || typeof MediaRecorder === "undefined") return;
    try {
      const { targetWidth, targetHeight } = getLayoutConfig(selectedLayout);
      const filterCss = getFilterPreset(selectedFilter).cssFilter;
      const canvas = document.createElement("canvas");
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const draw = () => {
        const video = videoRef.current;
        if (video && video.readyState >= 2) {
          drawCoverFrame(ctx, video, targetWidth, targetHeight, filterCss);
        }
        animationFrameRef.current = requestAnimationFrame(draw);
      };
      draw();

      const stream = canvas.captureStream(30);
      recordedChunksRef.current = [];
      let mimeType = "video/webm";
      if (MediaRecorder.isTypeSupported("video/webm;codecs=vp9")) {
        mimeType = "video/webm;codecs=vp9";
      } else if (MediaRecorder.isTypeSupported("video/webm")) {
        mimeType = "video/webm";
      } else if (MediaRecorder.isTypeSupported("video/mp4")) {
        mimeType = "video/mp4";
      }

      const recorder = new MediaRecorder(stream, { mimeType });
      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };
      recorder.onstop = () => {
        revokeRecapUrl();
        const blob = new Blob(recordedChunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        recapUrlRef.current = url;
        setRecapVideoUrl(url);
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
          animationFrameRef.current = null;
        }
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
    } catch (err) {
      console.error("Failed to start recording:", err);
    }
  }, [isRecapEnabled, selectedLayout, selectedFilter, drawCoverFrame, revokeRecapUrl]);

  const startCaptureSequence = async () => {
    if (!isCameraActive) {
      const ok = await startCamera();
      if (!ok) return;
    }

    setStep("CAPTURE");
    setPhotos([]);
    photosCountRef.current = 0;
    setLastPhoto(null);
    revokeRecapUrl();
    isAutoCapturingRef.current = true;

    await new Promise((r) => window.setTimeout(r, 400));
    startRecorder();

    const targetCount = getLayoutConfig(selectedLayout).count;
    for (let i = 0; i < targetCount; i++) {
      if (!isAutoCapturingRef.current) break;

      for (let c = countDownDuration; c > 0; c--) {
        if (!isAutoCapturingRef.current) break;
        setCountDown(c);
        await new Promise((r) => window.setTimeout(r, 1000));
      }

      if (!isAutoCapturingRef.current) break;
      setCountDown(null);

      const capturedUrl = capturePhoto();
      if (capturedUrl) setLastPhoto(capturedUrl);

      await new Promise((r) => window.setTimeout(r, 180));
    }

    if (isAutoCapturingRef.current) {
      stopRecorder();
      setLastPhoto(null);
      stopCamera();
      setStep("PROCESSING");
      await new Promise((r) => window.setTimeout(r, 1200));
      setStep("RESULT");
    }
    isAutoCapturingRef.current = false;
  };

  const abortCapture = () => {
    isAutoCapturingRef.current = false;
    setCountDown(null);
    setPhotos([]);
    photosCountRef.current = 0;
    setLastPhoto(null);
    stopRecorder();
    setStep("SELECT_FRAME");
  };

  const handleManualCapture = async () => {
    if (!isCameraActive) {
      const ok = await startCamera();
      if (!ok) return;
    }

    if (retakeIndex !== null) {
      const capturedUrl = capturePhoto();
      if (capturedUrl) {
        setLastPhoto(capturedUrl);
        setRetakeIndex(null);
        stopCamera();
        setStep("RESULT");
      }
      return;
    }

    if (photosCountRef.current === 0) {
      startRecorder();
    }

    const capturedUrl = capturePhoto();
    if (capturedUrl) setLastPhoto(capturedUrl);

    const targetCount = getLayoutConfig(selectedLayout).count;
    if (photosCountRef.current >= targetCount) {
      stopRecorder();
      setLastPhoto(null);
      stopCamera();
      setStep("PROCESSING");
      window.setTimeout(() => setStep("RESULT"), 1200);
    }
  };

  // Pre-camera setup: let users configure layout/frame/filter BEFORE granting camera permission
  const handleStart = () => {
    setPhotos([]);
    setRetakeIndex(null);
    photosCountRef.current = 0;
    setLastPhoto(null);
    setStep("SELECT_FRAME");
  };

  const handleRetake = () => {
    setPhotos([]);
    setRetakeIndex(null);
    photosCountRef.current = 0;
    setLastPhoto(null);
    revokeRecapUrl();
    setStep("SELECT_FRAME");
  };

  const startRetakeShot = async (index: number) => {
    setRetakeIndex(index);
    setLastPhoto(null);
    setStep("SELECT_FRAME");
    await startCamera();
  };

  const cancelRetakeShot = () => {
    setRetakeIndex(null);
    stopCamera();
    setStep("RESULT");
  };

  return {
    state: {
      step,
      selectedLayout,
      selectedFrame,
      selectedFilter,
      photos,
      retakeIndex,
      lastPhoto,
      countDownDuration,
      countDown,
      permissionDenied,
      isCameraActive,
      isMirrored,
      isRecapEnabled,
      recapVideoUrl,
    },
    refs: { videoRef, canvasRef },
    actions: {
      setStep,
      setSelectedLayout: handleSelectLayout,
      setSelectedFrame,
      setSelectedFilter,
      setCountDownDuration,
      startCamera,
      stopCamera,
      startCaptureSequence,
      handleManualCapture,
      abortCapture,
      handleStart,
      handleRetake,
      startRetakeShot,
      cancelRetakeShot,
      toggleMirrored: () => setIsMirrored((prev) => !prev),
      toggleRecap: () => setIsRecapEnabled((prev) => !prev),
      goToStart: () => {
        isAutoCapturingRef.current = false;
        stopRecorder();
        stopCamera();
        setStep("INTRO");
        setPhotos([]);
        photosCountRef.current = 0;
      },
    },
  };
};
