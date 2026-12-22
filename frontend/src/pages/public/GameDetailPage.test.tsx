import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AxiosError } from "axios";
import type { GameDetail } from "@/types/games";

const useGameDetail = vi.fn();

vi.mock("@/hooks/useGames", () => ({
  useGameDetail: (...args: unknown[]) => useGameDetail(...args),
}));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ data: undefined }) }));
vi.mock("@/hooks/usePersonal", () => ({
  useFavorites: () => ({ data: { items: [] } }),
  useToggleFavorite: () => ({ mutate: vi.fn(), isPending: false }),
}));
vi.mock("@/hooks/useHarga", () => ({
  useHargaGame: () => ({ data: undefined, isPending: false, isError: true }),
}));

const { GameDetailPage } = await import("./GameDetailPage");

function detailContoh(ubah: Partial<GameDetail> = {}): GameDetail {
  return {
    id: "g1",
    title: "Elden Ring",
    slug: "elden-ring",
    description: "Action RPG dunia terbuka yang menantang.",
    genre: "Action RPG",
    developer: "FromSoftware",
    publisher: "Bandai Namco",
    releaseDate: "2022-02-25T00:00:00.000Z",
    coverImageUrl: null,
    isPopular: true,
    platforms: [{ platform: { id: "p1", name: "PC" } }],
    articles: [],
    tournaments: [],
    ...ubah,
  };
}

function hasil(data: GameDetail | undefined, ekstra: Record<string, unknown> = {}) {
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
    <MemoryRouter initialEntries={["/games/elden-ring"]}>
      <Routes>
        <Route path="/games/:slug" element={<GameDetailPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  useGameDetail.mockReturnValue(hasil(detailContoh()));
});

describe("GameDetailPage", () => {
  it("menampilkan judul, genre, dan detail game", () => {
    renderHalaman();

    expect(screen.getByTestId("game-detail")).toBeTruthy();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Elden Ring");
    expect(screen.getAllByText(/Action RPG/).length).toBeGreaterThan(0);
    expect(screen.getByText("FromSoftware")).toBeTruthy();
    expect(screen.getByText("Bandai Namco")).toBeTruthy();
  });

  it("menampilkan pesan kosong untuk berita dan turnamen", () => {
    renderHalaman();

    expect(screen.getByText("Belum ada artikel yang membahas game ini.")).toBeTruthy();
    expect(screen.getByText("Belum ada turnamen terpublikasi.")).toBeTruthy();
  });

  it("merender artikel dan turnamen terkait bila ada", () => {
    useGameDetail.mockReturnValue(
      hasil(
        detailContoh({
          articles: [
            {
              id: "a1",
              title: "Panduan Elden Ring",
              slug: "panduan-elden-ring",
              excerpt: null,
              category: "TIPS",
              thumbnailUrl: null,
              publishedAt: "2026-01-01T00:00:00.000Z",
            },
          ],
          tournaments: [
            {
              id: "t1",
              title: "Turnamen Elden Ring",
              slug: "turnamen-elden-ring",
              organizerName: "PLAYORA",
              startDate: "2026-02-01T00:00:00.000Z",
              endDate: "2026-02-03T00:00:00.000Z",
              prizePool: "Rp5.000.000",
            },
          ],
        }),
      ),
    );

    renderHalaman();

    expect(screen.getByText("Panduan Elden Ring")).toBeTruthy();
    expect(screen.getByText("Turnamen Elden Ring")).toBeTruthy();
    expect(screen.getByText(/Rp5.000.000/)).toBeTruthy();
  });

  it("menampilkan 'tidak ditemukan' saat API membalas 404", () => {
    useGameDetail.mockReturnValue(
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

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Game tidak ditemukan");
    expect(screen.getByRole("link", { name: /Kembali ke katalog/i })).toBeTruthy();
  });

  it("menampilkan keadaan memuat", () => {
    useGameDetail.mockReturnValue({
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
