import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AxiosError } from "axios";
import type { GameListItem } from "@/types/games";

const useGames = vi.fn();
const useGameFilters = vi.fn();

vi.mock("@/hooks/useGames", () => ({
  useGames: (...args: unknown[]) => useGames(...args),
  useGameFilters: () => useGameFilters(),
}));

// Komponen kartu memuat tombol favorit yang bergantung pada sesi; kembalikan
// kondisi "belum login" agar tombol tidak dirender dan test fokus ke katalog.
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ data: undefined }) }));
vi.mock("@/hooks/usePersonal", () => ({
  useFavorites: () => ({ data: { items: [] } }),
  useToggleFavorite: () => ({ mutate: vi.fn(), isPending: false }),
}));

const { GamesPage } = await import("./GamesPage");

function gameContoh(nomor: number): GameListItem {
  return {
    id: `g${nomor}`,
    title: `Game Contoh ${nomor}`,
    slug: `game-contoh-${nomor}`,
    genre: "Action",
    coverImageUrl: null,
    isPopular: false,
    releaseDate: "2024-01-01T00:00:00.000Z",
    platforms: [{ platform: { id: "p1", name: "PC" } }],
  };
}

function hasilDaftar(jumlah: number, total = jumlah) {
  return {
    data: {
      items: Array.from({ length: jumlah }, (_, i) => gameContoh(i + 1)),
      total,
      page: 1,
      limit: 12,
    },
    isPending: false,
    isError: false,
    error: null,
    refetch: vi.fn(),
  };
}

function renderHalaman(entri = "/games") {
  return render(
    <MemoryRouter initialEntries={[entri]}>
      <GamesPage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  useGameFilters.mockReturnValue({
    data: {
      platforms: [
        { id: "p1", name: "PC" },
        { id: "p2", name: "PlayStation 5" },
      ],
      genres: ["Action", "RPG"],
    },
  });
  useGames.mockReturnValue(hasilDaftar(2));
});

describe("GamesPage", () => {
  it("menampilkan judul katalog dan jumlah hasil", () => {
    renderHalaman();

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Jelajahi Game");
    expect(screen.getByTestId("jumlah-hasil")).toHaveTextContent("2 game ditemukan");
  });

  it("merender satu kartu per game", () => {
    renderHalaman();

    const kartu = screen.getAllByTestId("kartu-game");
    expect(kartu).toHaveLength(2);
    expect(screen.getByText("Game Contoh 1")).toBeTruthy();
    expect(screen.getByText("Game Contoh 2")).toBeTruthy();
  });

  it("mengisi pilihan platform dan genre dari filter API", () => {
    renderHalaman();

    expect(screen.getByRole("option", { name: "PC" })).toBeTruthy();
    expect(screen.getByRole("option", { name: "PlayStation 5" })).toBeTruthy();
    expect(screen.getByRole("option", { name: "RPG" })).toBeTruthy();
  });

  it("menampilkan keadaan kosong beserta ajakan hapus filter saat ada filter", () => {
    useGames.mockReturnValue(hasilDaftar(0, 0));

    renderHalaman("/games?q=zzz");

    expect(screen.getByText("Tidak ada game yang cocok")).toBeTruthy();
    // Tombol "Hapus filter" muncul di header dan di empty state.
    expect(screen.getAllByRole("button", { name: "Hapus filter" }).length).toBeGreaterThan(0);
  });

  it("menampilkan keadaan kosong umum tanpa filter", () => {
    useGames.mockReturnValue(hasilDaftar(0, 0));

    renderHalaman();

    expect(screen.getByText("Tidak ada game yang cocok")).toBeTruthy();
    expect(screen.getByText("Katalog masih kosong.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Hapus filter" })).toBeNull();
  });

  it("menampilkan galat dan tombol coba lagi saat permintaan gagal", () => {
    useGames.mockReturnValue({
      data: undefined,
      isPending: false,
      isError: true,
      error: new AxiosError(
        "Network Error",
        "ERR_NETWORK",
        undefined,
        undefined,
        undefined,
      ),
      refetch: vi.fn(),
    });

    renderHalaman();

    expect(screen.getByText(/tidak dapat menghubungi server/i)).toBeTruthy();
    expect(screen.getByRole("button", { name: /coba lagi/i })).toBeTruthy();
  });

  it("mengirim kata kunci ke hook setelah pengguna mengetik", async () => {
    renderHalaman();

    const input = screen.getByTestId("search-input");
    fireEvent.change(input, { target: { value: "valorant" } });

    await waitFor(
      () => {
        const panggilanTerakhir = useGames.mock.calls.at(-1)?.[0];
        expect(panggilanTerakhir).toMatchObject({ q: "valorant" });
      },
      { timeout: 2000 },
    );
  });
});
