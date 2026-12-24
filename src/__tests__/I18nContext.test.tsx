import React from "react";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { I18nProvider, useI18n } from "../i18n/I18nContext";

const Probe: React.FC = () => {
  const { lang, toggleLang, t } = useI18n();
  return (
    <div>
      <span data-testid="lang">{lang}</span>
      <span data-testid="title">{t("pricing.title")}</span>
      <span data-testid="desc">{t("hero.desc", { count: 37 })}</span>
      <button type="button" onClick={toggleLang}>
        switch
      </button>
    </div>
  );
};

describe("I18nContext", () => {
  it("switches between Vietnamese and English with interpolation", () => {
    window.localStorage.removeItem("pp_lang");
    render(
      React.createElement(I18nProvider, null, React.createElement(Probe)),
    );

    expect(screen.getByTestId("lang")).toHaveTextContent("vi");
    expect(screen.getByTestId("title")).toHaveTextContent("Bảng giá");
    expect(screen.getByTestId("desc")).toHaveTextContent("37 studio");

    fireEvent.click(screen.getByRole("button", { name: "switch" }));

    expect(screen.getByTestId("lang")).toHaveTextContent("en");
    expect(screen.getByTestId("title")).toHaveTextContent("Pricing");
    expect(screen.getByTestId("desc")).toHaveTextContent("37 studios");
  });
});
