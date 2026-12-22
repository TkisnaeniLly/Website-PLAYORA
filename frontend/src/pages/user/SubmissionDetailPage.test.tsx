import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AxiosError } from "axios";
import type { SubmissionDetail } from "@/types/submissions";

const useSubmissionDetail = vi.fn();

vi.mock("@/hooks/useSubmissions", () => ({
  useSubmissionDetail: (...a: unknown[]) => useSubmissionDetail(...a),
  useUpdateSubmission: () => ({ mutate: vi.fn(), isPending: false, error: null }),
}));
// TournamentForm mengambil katalog game lewat useGames.
vi.mock("@/hooks/useGames", () => ({
  useGames: () => ({ data: { items: [] }, isPending: false }),
}));

const { SubmissionDetailPage } = await import("./SubmissionDetailPage");

function detailContoh(ubah: Partial<SubmissionDetail> = {}): SubmissionDetail {
  return {
    id: "s1",
    title: "Turnamen Kampus MLBB",
    status: "PENDING",
    adminNote: null,
    submittedAt: "2026-03-10T00:00:00.000Z",
    reviewedAt: null,
    startDate: "2026-05-01T00:00:00.000Z",
    endDate: "2026-05-03T00:00:00.000Z",
    teamCount: 16,
    prizePool: "Rp5.000.000",
    game: { id: "g1", title: "Mobile Legends", slug: "mobile-legends" },
    organizerName: "Himpunan Mahasiswa TI",
    description: "Turnamen antar kampus.",
    registrationUrl: "https://contoh.id/daftar",
    contact: "admin@contoh.id",
    registrationMethod: "Formulir daring",
    registrationDeadline: "2026-04-25T00:00:00.000Z",
    format: "5v5 grup + gugur",
    requirements: "Mahasiswa aktif.",
    reviewer: null,
    tournament: null,
    ...ubah,
  };
}

function hasil(data: SubmissionDetail | undefined, ekstra: Record<string, unknown> = {}) {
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
    <MemoryRouter initialEntries={["/tournaments/submissions/s1"]}>
      <Routes>
        <Route path="/tournaments/submissions/:id" element={<SubmissionDetailPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  useSubmissionDetail.mockReturnValue(hasil(detailContoh()));
});

describe("SubmissionDetailPage", () => {
  it("menampilkan judul dan rincian pengajuan", () => {
    renderHalaman();

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Turnamen Kampus MLBB");
    expect(screen.getByText("Himpunan Mahasiswa TI")).toBeTruthy();
    expect(screen.getByText("5v5 grup + gugur")).toBeTruthy();
    expect(screen.getByText("Mahasiswa aktif.")).toBeTruthy();
  });

  it("menampilkan tautan pendaftaran sebagai URL eksternal", () => {
    renderHalaman();

    const tautan = screen.getByRole("link", { name: "https://contoh.id/daftar" });
    expect(tautan).toHaveAttribute("target", "_blank");
    expect(tautan).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("menampilkan 'tidak ditemukan' saat API membalas 404", () => {
    useSubmissionDetail.mockReturnValue(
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
      "Pengajuan tidak ditemukan",
    );
  });

  it("menampilkan keadaan memuat", () => {
    useSubmissionDetail.mockReturnValue({
      data: undefined,
      isPending: true,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });

    renderHalaman();

    expect(screen.getByTestId("loading-state")).toBeTruthy();
  });
});
