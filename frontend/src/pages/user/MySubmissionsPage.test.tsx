import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import type { SubmissionListItem } from "@/types/submissions";

const useMySubmissions = vi.fn();

vi.mock("@/hooks/useSubmissions", () => ({
  useMySubmissions: (...a: unknown[]) => useMySubmissions(...a),
}));

const { MySubmissionsPage } = await import("./MySubmissionsPage");

function pengajuanContoh(
  nomor: number,
  ubah: Partial<SubmissionListItem> = {},
): SubmissionListItem {
  return {
    id: `s${nomor}`,
    title: `Pengajuan Turnamen ${nomor}`,
    status: "PENDING",
    adminNote: null,
    submittedAt: "2026-03-10T00:00:00.000Z",
    reviewedAt: null,
    startDate: "2026-05-01T00:00:00.000Z",
    endDate: "2026-05-03T00:00:00.000Z",
    teamCount: 16,
    prizePool: "Rp5.000.000",
    game: { id: "g1", title: "Mobile Legends", slug: "mobile-legends" },
    ...ubah,
  };
}

function hasilDaftar(items: SubmissionListItem[]) {
  return {
    data: { items, total: items.length, page: 1, limit: 12 },
    isPending: false,
    isError: false,
    error: null,
    refetch: vi.fn(),
  };
}

function renderHalaman(entri = "/tournaments/submissions") {
  return render(
    <MemoryRouter initialEntries={[entri]}>
      <MySubmissionsPage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  useMySubmissions.mockReturnValue(hasilDaftar([pengajuanContoh(1)]));
});

describe("MySubmissionsPage", () => {
  it("menampilkan judul dan tombol ajukan turnamen", () => {
    renderHalaman();

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Pengajuan saya");
    expect(screen.getByRole("link", { name: "Ajukan turnamen" }).getAttribute("href")).toBe(
      "/tournaments/submit",
    );
  });

  it("merender daftar pengajuan dengan judul dan status", () => {
    renderHalaman();

    expect(screen.getByTestId("submissions-list")).toBeTruthy();
    expect(screen.getByText("Pengajuan Turnamen 1")).toBeTruthy();
    expect(screen.getByTestId("status-pengajuan")).toHaveTextContent("Menunggu");
  });

  it("menautkan setiap pengajuan ke halaman detailnya", () => {
    renderHalaman();

    const tautan = screen.getByRole("link", { name: /Pengajuan Turnamen 1/ });
    expect(tautan.getAttribute("href")).toBe("/tournaments/submissions/s1");
  });

  it("menampilkan catatan admin untuk status perlu revisi", () => {
    useMySubmissions.mockReturnValue(
      hasilDaftar([
        pengajuanContoh(2, { status: "NEEDS_REVISION", adminNote: "Lengkapi hadiah." }),
      ]),
    );

    renderHalaman();

    expect(screen.getByTestId("status-pengajuan")).toHaveTextContent("Perlu Revisi");
    expect(screen.getByText(/Lengkapi hadiah/)).toBeTruthy();
  });

  it("menampilkan keadaan kosong saat belum ada pengajuan", () => {
    useMySubmissions.mockReturnValue(hasilDaftar([]));

    renderHalaman();

    expect(screen.getByText("Belum ada pengajuan")).toBeTruthy();
  });

  it("menyediakan filter status", () => {
    renderHalaman();

    expect(screen.getByTestId("filter-status-pengajuan")).toBeTruthy();
    expect(screen.getByRole("option", { name: "Semua status" })).toBeTruthy();
  });
});
