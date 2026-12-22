import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const useCreateSubmission = vi.fn();

vi.mock("@/hooks/useSubmissions", () => ({
  useCreateSubmission: () => useCreateSubmission(),
}));
// TournamentForm memuat katalog game; cukup dua game contoh.
vi.mock("@/hooks/useGames", () => ({
  useGames: () => ({
    data: {
      items: [
        { id: "g1", title: "Mobile Legends", slug: "mobile-legends" },
        { id: "g2", title: "Valorant", slug: "valorant" },
      ],
    },
    isPending: false,
  }),
}));

const { SubmitTournamentPage } = await import("./SubmitTournamentPage");

function renderHalaman() {
  return render(
    <MemoryRouter initialEntries={["/tournaments/submit"]}>
      <SubmitTournamentPage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  useCreateSubmission.mockReturnValue({
    mutate: vi.fn(),
    isPending: false,
    error: null,
    isSuccess: false,
  });
});

describe("SubmitTournamentPage", () => {
  it("menampilkan judul dan deskripsi halaman", () => {
    renderHalaman();

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Ajukan turnamen");
    expect(screen.getByRole("link", { name: /Pengajuan saya/ }).getAttribute("href")).toBe(
      "/tournaments/submissions",
    );
  });

  it("merender form turnamen lengkap", () => {
    renderHalaman();

    expect(screen.getByTestId("form-turnamen")).toBeTruthy();
    expect(screen.getByLabelText("Judul turnamen")).toBeTruthy();
    expect(screen.getByLabelText("Nama penyelenggara")).toBeTruthy();
  });

  it("mengisi pilihan game dari katalog API", () => {
    renderHalaman();

    expect(screen.getByRole("option", { name: "Mobile Legends" })).toBeTruthy();
    expect(screen.getByRole("option", { name: "Valorant" })).toBeTruthy();
  });

  it("menampilkan label tombol kirim dari halaman", () => {
    renderHalaman();

    expect(screen.getByRole("button", { name: "Kirim pengajuan" })).toBeTruthy();
  });

  it("menonaktifkan tombol saat pengiriman berlangsung", () => {
    useCreateSubmission.mockReturnValue({
      mutate: vi.fn(),
      isPending: true,
      error: null,
      isSuccess: false,
    });

    renderHalaman();

    expect(screen.getByRole("button", { name: "Mengirim…" })).toBeDisabled();
  });
});
