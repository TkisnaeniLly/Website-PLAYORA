import { describe, expect, it } from "vitest";
import { ambilTeks, ambilTeksOpsional, bacaBahasa } from "../../src/utils/lokalisasi";

describe("bacaBahasa", () => {
  it("mengenali en dan menjatuhkan nilai lain ke id", () => {
    expect(bacaBahasa("en")).toBe("en");
    expect(bacaBahasa("id")).toBe("id");
    expect(bacaBahasa("fr")).toBe("id");
    expect(bacaBahasa(undefined)).toBe("id");
    expect(bacaBahasa(null)).toBe("id");
  });
});

describe("ambilTeks", () => {
  it("memakai bahasa Indonesia untuk locale id", () => {
    expect(ambilTeks("Halo", "Hello", "id")).toBe("Halo");
  });

  it("memakai terjemahan Inggris untuk locale en", () => {
    expect(ambilTeks("Halo", "Hello", "en")).toBe("Hello");
  });

  it("jatuh ke bahasa Indonesia bila terjemahan kosong", () => {
    expect(ambilTeks("Halo", null, "en")).toBe("Halo");
    expect(ambilTeks("Halo", "   ", "en")).toBe("Halo");
    expect(ambilTeks("Halo", undefined, "en")).toBe("Halo");
  });

  it("mengembalikan string kosong bila keduanya kosong", () => {
    expect(ambilTeks(null, null, "en")).toBe("");
  });
});

describe("ambilTeksOpsional", () => {
  it("mempertahankan null untuk kolom opsional", () => {
    expect(ambilTeksOpsional(null, null, "en")).toBeNull();
    expect(ambilTeksOpsional(null, "Excerpt", "en")).toBe("Excerpt");
    expect(ambilTeksOpsional("Ringkasan", null, "en")).toBe("Ringkasan");
    expect(ambilTeksOpsional("Ringkasan", "Excerpt", "en")).toBe("Excerpt");
  });
});
