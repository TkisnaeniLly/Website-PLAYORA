import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import type { AppNotification } from "@/types/account";

const useNotifications = vi.fn();

vi.mock("@/hooks/useAccount", () => ({
  useNotifications: (...a: unknown[]) => useNotifications(...a),
  useMarkRead: () => ({ mutate: vi.fn(), isPending: false }),
  useMarkAllRead: () => ({ mutate: vi.fn(), isPending: false }),
}));

const { NotificationsPage } = await import("./NotificationsPage");

function notifContoh(nomor: number, isRead = false): AppNotification {
  return {
    id: `n${nomor}`,
    type: "SUBMISSION_APPROVED",
    title: `Notifikasi ${nomor}`,
    message: "Pengajuan Anda disetujui.",
    referenceId: "ref-1",
    isRead,
    createdAt: "2026-03-10T00:00:00.000Z",
  };
}

function hasilDaftar(items: AppNotification[], unreadCount: number) {
  return {
    data: { items, unreadCount, total: items.length, page: 1, limit: 10 },
    isPending: false,
    isError: false,
    error: null,
    refetch: vi.fn(),
  };
}

function renderHalaman(entri = "/notifications") {
  return render(
    <MemoryRouter initialEntries={[entri]}>
      <NotificationsPage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  useNotifications.mockReturnValue(hasilDaftar([notifContoh(1)], 1));
});

describe("NotificationsPage", () => {
  it("menampilkan judul dan jumlah belum dibaca", () => {
    renderHalaman();

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Notifikasi");
    expect(screen.getByTestId("jumlah-belum-dibaca")).toHaveTextContent("1 belum dibaca");
  });

  it("merender setiap notifikasi dengan judul dan pesan", () => {
    renderHalaman();

    expect(screen.getAllByTestId("item-notifikasi")).toHaveLength(1);
    expect(screen.getByText("Notifikasi 1")).toBeTruthy();
    expect(screen.getByText("Pengajuan Anda disetujui.")).toBeTruthy();
  });

  it("menandai notifikasi yang sudah dibaca", () => {
    useNotifications.mockReturnValue(hasilDaftar([notifContoh(2, true)], 0));

    renderHalaman();

    expect(screen.getByText("Sudah dibaca")).toBeTruthy();
    expect(screen.queryByTestId("tandai-dibaca")).toBeNull();
  });

  it("menonaktifkan tombol tandai semua bila tidak ada yang belum dibaca", () => {
    useNotifications.mockReturnValue(hasilDaftar([notifContoh(3, true)], 0));

    renderHalaman();

    expect(screen.getByTestId("tandai-semua")).toBeDisabled();
  });

  it("menampilkan keadaan kosong saat tidak ada notifikasi", () => {
    useNotifications.mockReturnValue(hasilDaftar([], 0));

    renderHalaman();

    expect(screen.getByText("Tidak ada notifikasi")).toBeTruthy();
    expect(
      screen.getByText(/Notifikasi akan muncul saat status pengajuan/i),
    ).toBeTruthy();
  });

  it("menampilkan pesan khusus saat filter 'belum dibaca' kosong", () => {
    useNotifications.mockReturnValue(hasilDaftar([], 0));

    renderHalaman("/notifications?unread=true");

    expect(screen.getByText("Semua notifikasi sudah dibaca.")).toBeTruthy();
    expect(screen.getByRole("button", { name: /Lihat semua/i })).toBeTruthy();
  });
});
