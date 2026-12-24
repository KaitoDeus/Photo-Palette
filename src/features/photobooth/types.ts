import React from "react";
import type { ServiceType } from "../../types/season2";

export type BoothStep =
  | "INTRO"
  | "SELECT_FRAME"
  | "CAPTURE"
  | "PROCESSING"
  | "RESULT";

export type LayoutType =
  | "STRIP_1X4"
  | "PORTRAIT_2X2"
  | "PORTRAIT_1X1"
  | "GRID_3X2"
  | "GRID_3X3";

export type FrameLayout = "1x4" | "2x2" | "1x1" | "6-cut" | "9-cut";

export type CountdownDuration = 3 | 5 | 10;

export type FilterPresetId =
  | "original"
  | "film-warm"
  | "bw-classic"
  | "cool-winter"
  | "vintage-red";

export type StampPresetId = "none" | "season-2" | "heart" | "star" | "film";

export interface BoothSignature {
  text: string;
  color: string;
  stamp: StampPresetId;
}

export interface ImageSlot {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface FrameMetrics {
  w: number;
  h: number;
  pt: number;
  pb: number;
  pl: number;
  pr: number;
  rowGap: number;
  colGap?: number;
  imageSlots?: ImageSlot[];
}

export interface Frame {
  id: string;
  name: string;
  layout: FrameLayout | string;
  category: string;
  serviceType?: ServiceType;
  edition?: string | null;
  color: string;
  borderColor: string;
  textColor: string;
  overlayImage?: string;
  customMetrics?: FrameMetrics;
}

export interface PhotoLayout {
  id: LayoutType;
  frameLayout: FrameLayout;
  name: string;
  count: number;
  icon: React.ReactNode;
  description: string;
  targetWidth: number;
  targetHeight: number;
}
