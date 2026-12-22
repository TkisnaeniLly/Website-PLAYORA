import { describe, expect, it } from "vitest";
import { kamus, LABEL_LOCALE, LOCALES, TAG_LOCALE } from "./i18n";

describe("kamus terjemahan", () => {
  it("memuat tepat dua bahasa: id dan en", () => {
    expect([...LOCALES]).toEqual(["id", "en"]);
  });

  it("setiap bahasa punya kunci yang sama persis", () => {
    const kunciId = Object.keys(kamus.id).sort();
    const kunciEn = Object.keys(kamus.en).sort();
    expect(kunciEn).toEqual(kunciId);
  });

  it("tidak ada nilai terjemahan yang kosong", () => {
    for (const locale of LOCALES) {
      for (const [kunci, nilai] of Object.entries(kamus[locale])) {
        expect(nilai.trim(), `${locale}:${kunci}`).not.toBe("");
      }
    }
  });

  it("placeholder {nama} pada id juga ada di en", () => {
    const placeholder = (teks: string) =>
      (teks.match(/\{(\w+)\}/g) ?? []).sort();

    for (const kunci of Object.keys(kamus.id) as (keyof typeof kamus.id)[]) {
      expect(placeholder(kamus.en[kunci]), kunci).toEqual(
        placeholder(kamus.id[kunci]),
      );
    }
  });

  it("menyediakan label dan tag locale untuk setiap bahasa", () => {
    for (const locale of LOCALES) {
      expect(LABEL_LOCALE[locale]).toBeTruthy();
      expect(TAG_LOCALE[locale]).toMatch(/^[a-z]{2}-[A-Z]{2}$/);
    }
  });
});
