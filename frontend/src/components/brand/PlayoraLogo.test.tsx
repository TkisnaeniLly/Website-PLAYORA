import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { PlayoraLogo } from "./PlayoraLogo";

describe("PlayoraLogo", () => {
  it("memakai aset logo resmi PLAYORA", () => {
    render(<PlayoraLogo />);

    const logo = screen.getByAltText("PLAYORA");
    expect(logo.tagName).toBe("IMG");
    expect(logo.getAttribute("src")).toContain("logo-playora");
  });

  it("menyertakan ukuran intrinsik agar rasio logo tidak berubah", () => {
    render(<PlayoraLogo className="h-9" />);

    const logo = screen.getByAltText("PLAYORA");
    expect(logo.getAttribute("width")).toBe("376");
    expect(logo.getAttribute("height")).toBe("82");
    expect(logo.className).toContain("h-9");
    expect(logo.className).toContain("w-auto");
  });
});
