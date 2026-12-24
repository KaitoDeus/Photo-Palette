import React from "react";
import {
  Columns,
  Grid2x2,
  Grid3x3,
  LayoutGrid,
  RectangleVertical,
} from "lucide-react";
import { FrameLayout, LayoutType, PhotoLayout } from "./types";

export const LAYOUTS: PhotoLayout[] = [
  {
    id: "STRIP_1X4",
    frameLayout: "1x4",
    name: "1x4 Dải dọc",
    count: 4,
    icon: React.createElement(Columns, { size: 18 }),
    description: "4 ảnh · 4:3",
    targetWidth: 1600,
    targetHeight: 1200,
  },
  {
    id: "PORTRAIT_2X2",
    frameLayout: "2x2",
    name: "2x2 Lưới lớn",
    count: 4,
    icon: React.createElement(Grid2x2, { size: 18 }),
    description: "4 ảnh · 1:1",
    targetWidth: 1500,
    targetHeight: 1500,
  },
  {
    id: "PORTRAIT_1X1",
    frameLayout: "1x1",
    name: "1x1 Chân dung",
    count: 1,
    icon: React.createElement(RectangleVertical, { size: 18 }),
    description: "1 ảnh · 1:1",
    targetWidth: 1500,
    targetHeight: 1500,
  },
  {
    id: "GRID_3X2",
    frameLayout: "6-cut",
    name: "6-cut Ngang",
    count: 6,
    icon: React.createElement(LayoutGrid, { size: 18 }),
    description: "6 ảnh · 4:3",
    targetWidth: 1200,
    targetHeight: 900,
  },
  {
    id: "GRID_3X3",
    frameLayout: "9-cut",
    name: "9-cut Lưới",
    count: 9,
    icon: React.createElement(Grid3x3, { size: 18 }),
    description: "9 ảnh · 1:1",
    targetWidth: 900,
    targetHeight: 900,
  },
];

export const LAYOUT_TO_FRAME: Record<LayoutType, FrameLayout> = {
  STRIP_1X4: "1x4",
  PORTRAIT_2X2: "2x2",
  PORTRAIT_1X1: "1x1",
  GRID_3X2: "6-cut",
  GRID_3X3: "9-cut",
};

export function getLayoutConfig(id: LayoutType): PhotoLayout {
  return LAYOUTS.find((l) => l.id === id) || LAYOUTS[0];
}
