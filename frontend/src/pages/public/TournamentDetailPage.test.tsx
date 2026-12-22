import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AxiosError } from "axios";
import type { TournamentDetail } from "@/types/tournaments";

const useTournamentDetail = vi.fn();

vi.mock("@/hooks/useTournaments", () => ({
  useTournamentDetail: (...a: unknown[]) => useTournamentDetail(...a),
}));

const { TournamentDetailPage } = await import("./TournamentDetailPage");

function detailContoh(ubah: Partial<TournamentDetail> = {}): TournamentDetail {
  return {
    id: "t1",
    title: "Turnamen Kampus MLBB 2026",
    slug: "turnamen-kampus-mlbb-2026",
    organizerName: "Himpunan Mahasiswa TI",
    description: "Turnamen antar kampus se-Jawa.",
    registrationUrl: "https://contoh.id/daftar",
    contact: null,
    startDate: "2026-05-01T00:00:00.000Z",
    endDate: "2026-05-03T00:00:00.000Z",
    registrationDeadline: "2026-04-25T00:00:00.000Z",
    format: "5v5 grup + gugur",
    prizePool: "Rp10.000.000",
    requirements: "Mahasiswa aktif.",
    isPublished: true,
    publishedAt: "2026-03-01T00:00:00.000Z",
    canManage: false,
    status: "upcoming",
    game: { id: "g1", title: "Mobile Legends", slug: "mobile-legends", genre: "MOBA", coverImageUrl: null },
    results: [],
    ...ubah,
  };
}

function hasil(data: TournamentDetail | undefined, ekstra: Record<string, unknown> = {}) {
  return {
    data,
    isPending: false,
    isError: false,
    error: null,
    refetch: vi.fn(),
    ...ekstra,
  };
}

function renderHalaman() {
  return render(
    <MemoryRouter initialEntries={["/tournaments/turnamen-kampus-mlbb-2026"]}>
      <Routes>
        <Route path="/tournaments/:slug" element={<TournamentDetailPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  useTournamentDetail.mockReturnValue(hasil(detailContoh()));
});

describe("TournamentDetailPage", () => {
  it("menampilkan judul, penyelenggara, dan status", () => {
    renderHalaman();

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Turnamen Kampus MLBB 2026",
    );
    expect(screen.getByText("Himpunan Mahasiswa TI")).toBeTruthy();
    expect(screen.getByTestId("status-turnamen")).toHaveTextContent("Mendatang");
  });

  it("menampilkan informasi jadwal, hadiah, dan format", () => {
    renderHalaman();

    expect(screen.getByText("Rp10.000.000")).toBeTruthy();
    expect(screen.getByText("5v5 grup + gugur")).toBeTruthy();
    expect(screen.getByText("Mahasiswa aktif.")).toBeTruthy();
  });

  it("menautkan tombol pendaftaran ke URL eksternal dengan rel aman", () => {
    renderHalaman();

    const daftar = screen.getByRole("link", { name: /Daftar sekarang/i });
    expect(daftar).toHaveAttribute("href", "https://contoh.id/daftar");
    expect(daftar).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("menampilkan pesan bila hasil belum tersedia", () => {
    renderHalaman();

    expect(screen.getByText("Hasil pertandingan belum tersedia.")).toBeTruthy();
  });

  it("menampilkan pemenang saat hasil sudah ada", () => {
    useTournamentDetail.mockReturnValue(
      hasil(
        detailContoh({
          status: "finished",
          results: [{ id: "r1", position: 1, teamOrPlayer: "Tim Garuda", note: null }],
        }),
      ),
    );

    renderHalaman();

    expect(screen.getByText("Tim Garuda")).toBeTruthy();
    expect(screen.getByText("Juara 1")).toBeTruthy();
  });

  it("menampilkan 'tidak ditemukan' saat API membalas 404", () => {
    useTournamentDetail.mockReturnValue(
      hasil(undefined, {
        isError: true,
        error: new AxiosError("Not Found", "ERR_BAD_REQUEST", undefined, undefined, {
          status: 404,
          data: {},
          statusText: "Not Found",
          headers: {},
          config: {} as never,
        }),
      }),
    );

    renderHalaman();

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Turnamen tidak ditemukan",
    );
  });
});
