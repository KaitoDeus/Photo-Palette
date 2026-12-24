import React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import FrameSelectionModal from "../features/photobooth/components/FrameSelectionModal";
import { Frame } from "../features/photobooth/types";

const MOCK_FRAMES: Frame[] = [
  {
    id: "christmas-tree-6cut",
    name: "Christmas Tree",
    layout: "6-cut",
    category: "CHRISTMAS",
    serviceType: "PHOTOBOOTH",
    edition: "CHRISTMAS_2026",
  },
  {
    id: "selfbooth-retro-1x4",
    name: "Selfbooth Retro",
    layout: "1x4",
    category: "GENERAL",
    serviceType: "SELFBOOTH",
  },
  {
    id: "jolly-xmas-1x4",
    name: "Jolly Xmas",
    layout: "1x4",
    category: "CHRISTMAS",
    serviceType: "PHOTOBOOTH",
  },
  {
    id: "editorial-grid-9cut",
    name: "Editorial Grid",
    layout: "9-cut",
    category: "GENERAL",
    serviceType: "PHOTOBOOTH",
  },
];

vi.mock("../features/admin/context/AdminContext", () => ({
  useAdmin: () => ({ frames: MOCK_FRAMES }),
}));

describe("FrameSelectionModal", () => {
  it("filters frames by layout, category, serviceType, and search query", () => {
    const onSelect = vi.fn();
    const onClose = vi.fn();

    render(
      React.createElement(FrameSelectionModal, {
        isOpen: true,
        onClose,
        onSelect,
        selectedFrameId: "jolly-xmas-1x4",
        selectedLayoutId: "STRIP_1X4",
      }),
    );

    expect(screen.getByText("Selfbooth Retro")).toBeInTheDocument();
    expect(screen.getByText("Jolly Xmas")).toBeInTheDocument();
    expect(screen.queryByText("Christmas Tree")).not.toBeInTheDocument();
    expect(screen.queryByText("Editorial Grid")).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Lọc loại dịch vụ"), {
      target: { value: "SELFBOOTH" },
    });
    expect(screen.getByText("Selfbooth Retro")).toBeInTheDocument();
    expect(screen.queryByText("Jolly Xmas")).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Lọc loại dịch vụ"), {
      target: { value: "ALL" },
    });
    fireEvent.change(screen.getByLabelText("Lọc danh mục khung"), {
      target: { value: "CHRISTMAS" },
    });
    expect(screen.getByText("Jolly Xmas")).toBeInTheDocument();
    expect(screen.queryByText("Selfbooth Retro")).not.toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText("Tìm tên khung..."), {
      target: { value: "jolly" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Jolly Xmas/i }));

    expect(onSelect).toHaveBeenCalledWith(MOCK_FRAMES[2]);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("shows 6-cut frames when GRID_3X2 is selected", () => {
    render(
      React.createElement(FrameSelectionModal, {
        isOpen: true,
        onClose: vi.fn(),
        onSelect: vi.fn(),
        selectedFrameId: "",
        selectedLayoutId: "GRID_3X2",
      }),
    );

    expect(screen.getByText("Christmas Tree")).toBeInTheDocument();
    expect(screen.queryByText("Selfbooth Retro")).not.toBeInTheDocument();
  });

  it("renders nothing when closed", () => {
    const { container } = render(
      React.createElement(FrameSelectionModal, {
        isOpen: false,
        onClose: vi.fn(),
        onSelect: vi.fn(),
        selectedFrameId: "",
        selectedLayoutId: "STRIP_1X4",
      }),
    );
    expect(container.firstChild).toBeNull();
  });
});
