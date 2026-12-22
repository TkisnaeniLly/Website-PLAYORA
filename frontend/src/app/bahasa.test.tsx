import { describe, expect, it } from "vitest";
import { render as rtlRender, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BahasaProvider, useBahasa } from "./bahasa";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { kamus } from "@/lib/i18n";

function Contoh() {
  const { t, locale } = useBahasa();
  return (
    <div>
      <LanguageSwitcher />
      <p data-testid="teks">{t("nav.beranda")}</p>
      <p data-testid="bahasa">{locale}</p>
      <p data-testid="par">{t("header.menu_profil_notif", { jumlah: 3 })}</p>
    </div>
  );
}

function render() {
  window.localStorage.clear();
  return rtlRender(
    <BahasaProvider>
      <Contoh />
    </BahasaProvider>,
  );
}

describe("BahasaProvider & LanguageSwitcher", () => {
  it("memakai bahasa Indonesia sebagai bawaan", () => {
    render();
    expect(screen.getByTestId("teks")).toHaveTextContent(kamus.id["nav.beranda"]);
    expect(screen.getByTestId("bahasa")).toHaveTextContent("id");
  });

  it("mengganti ke English saat tombol EN diklik", async () => {
    const user = userEvent.setup();
    render();

    await user.click(screen.getByTestId("bahasa-en"));

    expect(screen.getByTestId("teks")).toHaveTextContent(kamus.en["nav.beranda"]);
    expect(screen.getByTestId("bahasa")).toHaveTextContent("en");
    expect(screen.getByTestId("bahasa-en")).toHaveAttribute("aria-checked", "true");
    expect(screen.getByTestId("bahasa-id")).toHaveAttribute("aria-checked", "false");
  });

  it("menyimpan pilihan bahasa ke localStorage", async () => {
    const user = userEvent.setup();
    render();

    await user.click(screen.getByTestId("bahasa-en"));

    expect(window.localStorage.getItem("playora.locale")).toBe("en");
  });

  it("memulihkan bahasa tersimpan saat dimuat ulang", () => {
    window.localStorage.setItem("playora.locale", "en");
    rtlRender(
      <BahasaProvider>
        <Contoh />
      </BahasaProvider>,
    );
    expect(screen.getByTestId("bahasa")).toHaveTextContent("en");
  });

  it("mengganti placeholder dengan nilai parameter", () => {
    render();
    expect(screen.getByTestId("par")).toHaveTextContent("3");
  });

  it("mengabaikan nilai tersimpan yang tidak dikenal", () => {
    window.localStorage.setItem("playora.locale", "jp");
    rtlRender(
      <BahasaProvider>
        <Contoh />
      </BahasaProvider>,
    );
    expect(screen.getByTestId("bahasa")).toHaveTextContent("id");
  });
});
