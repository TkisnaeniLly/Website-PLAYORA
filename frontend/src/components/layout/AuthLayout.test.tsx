import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthLayout } from "./AuthLayout";

function renderAuth() {
  return render(
    <MemoryRouter initialEntries={["/login"]}>
      <Routes>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<p>Form masuk</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe("AuthLayout", () => {
  it("tidak menampilkan logo di header (logo ada di dalam form)", () => {
    renderAuth();

    // Logo di header dihapus agar tidak muncul ganda dengan logo di form.
    expect(screen.queryByAltText("PLAYORA")).toBeNull();
  });

  it("menyediakan tautan kembali ke situs", () => {
    renderAuth();

    const kembali = screen.getByTestId("kembali-ke-situs");
    expect(kembali.getAttribute("href")).toBe("/");
    expect(kembali.textContent).toContain("Kembali ke situs");
  });
});
