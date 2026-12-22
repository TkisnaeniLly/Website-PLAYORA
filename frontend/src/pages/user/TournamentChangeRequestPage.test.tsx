import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import type { ChangeRequestItem } from "@/types/change";

const useChangeRequests = vi.fn();
const useCreateChangeRequest = vi.fn();

vi.mock("@/hooks/useChangeRequests", () => ({
  useChangeRequests: (...a: unknown[]) => useChangeRequests(...a),
  useCreateChangeRequest: (...a: unknown[]) => useCreateChangeRequest(...a),
}));

const { TournamentChangeRequestPage } = await import("./TournamentChangeRequestPage");

function permintaanContoh(ubah: Partial<ChangeRequestItem> = {}): ChangeRequestItem {
  return {
    id: "cr1",
    payload: { prizePool: "Rp10.000.000" },
    message: "Hadiah naik karena sponsor baru.",
    status: "PENDING",
    adminNote: null,
    reviewedAt: null,
    createdAt: "2026-03-10T00:00:00.000Z",
    ...ubah,
  };
}

function hasilRiwayat(items: ChangeRequestItem[]) {
  return {
    data: items,
    isPending: false,
    isError: false,
    error: null,
    refetch: vi.fn(),
  };
}

function renderHalaman() {
  return render(
    <MemoryRouter initialEntries={["/tournaments/turnamen-1/perubahan"]}>
      <Routes>
        <Route
          path="/tournaments/:id/perubahan"
          element={<TournamentChangeRequestPage />}
        />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  useChangeRequests.mockReturnValue(hasilRiwayat([]));
  useCreateChangeRequest.mockReturnValue({
    mutate: vi.fn(),
    isPending: false,
    error: null,
    isSuccess: false,
  });
});

describe("TournamentChangeRequestPage", () => {
  it("menampilkan judul dan form pengajuan perubahan", () => {
    renderHalaman();

    expect(screen.getByTestId("halaman-perubahan-turnamen")).toBeTruthy();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Ajukan perubahan informasi",
    );
    expect(screen.getByTestId("form-perubahan")).toBeTruthy();
  });

  it("menampilkan keadaan kosong bila belum ada riwayat", () => {
    renderHalaman();

    expect(screen.getByText("Belum ada permintaan")).toBeTruthy();
  });

  it("merender riwayat perubahan beserta ringkasan field", () => {
    useChangeRequests.mockReturnValue(hasilRiwayat([permintaanContoh()]));

    renderHalaman();

    expect(screen.getAllByTestId("riwayat-perubahan")).toHaveLength(1);
    expect(screen.getByText("Hadiah naik karena sponsor baru.")).toBeTruthy();
    expect(screen.getByText(/Hadiah: Rp10.000.000/)).toBeTruthy();
    expect(screen.getByText("Menunggu tinjauan")).toBeTruthy();
  });

  it("menampilkan catatan admin pada riwayat yang sudah ditinjau", () => {
    useChangeRequests.mockReturnValue(
      hasilRiwayat([
        permintaanContoh({ status: "APPROVED", adminNote: "Sudah diperbarui." }),
      ]),
    );

    renderHalaman();

    expect(screen.getByText("Disetujui")).toBeTruthy();
    expect(screen.getByText(/Catatan admin: Sudah diperbarui/)).toBeTruthy();
  });

  it("menonaktifkan tombol kirim saat masih ada permintaan menunggu", () => {
    useChangeRequests.mockReturnValue(hasilRiwayat([permintaanContoh()]));

    renderHalaman();

    expect(screen.getByTestId("menunggu-tinjauan")).toBeTruthy();
    expect(screen.getByTestId("kirim-perubahan")).toBeDisabled();
  });

  it("mengirim payload hanya berisi kolom yang diisi", () => {
    const mutate = vi.fn();
    useCreateChangeRequest.mockReturnValue({
      mutate,
      isPending: false,
      error: null,
      isSuccess: false,
    });

    renderHalaman();

    fireEvent.change(screen.getByLabelText(/Alasan perubahan/), {
      target: { value: "Hadiah berubah." },
    });
    fireEvent.change(screen.getByLabelText("Hadiah"), {
      target: { value: "Rp20.000.000" },
    });
    fireEvent.click(screen.getByTestId("kirim-perubahan"));

    expect(mutate).toHaveBeenCalledWith(
      { message: "Hadiah berubah.", prizePool: "Rp20.000.000" },
      expect.anything(),
    );
  });

  it("menampilkan galat saat pengiriman gagal", () => {
    useCreateChangeRequest.mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isSuccess: false,
      error: new Error("gagal"),
    });

    renderHalaman();

    expect(screen.getByText(/Terjadi kesalahan/)).toBeTruthy();
  });
});
