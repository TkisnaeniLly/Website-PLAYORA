import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import type { GameListItem } from "@/types/games";
import type { ArticleListItem } from "@/types/articles";

const useGames = vi.fn();
const useArticles = vi.fn();
const useUpcomingTournaments = vi.fn();

vi.mock("@/hooks/useGames", () => ({ useGames: (...a: unknown[]) => useGames(...a) }));
vi.mock("@/hooks/useArticles", () => ({ useArticles: (...a: unknown[]) => useArticles(...a) }));
vi.mock("@/hooks/useTournaments", () => ({
  useUpcomingTournaments: (...a: unknown[]) => useUpcomingTournaments(...a),
}));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ data: undefined }) }));
vi.mock("@/hooks/usePersonal", () => ({
  useFavorites: () => ({ data: { items: [] } }),
  useToggleFavorite: () => ({ mutate: vi.fn(), isPending: false }),
}));

const { HomePage } = await import("./HomePage");

function gameContoh(nomor: number): GameListItem {
  return {
    id: `g${nomor}`,
    title: `Game Populer ${nomor}`,
    slug: `game-populer-${nomor}`,
    genre: "Action",
    coverImageUrl: null,
    isPopular: true,
    releaseDate: null,
    platforms: [{ platform: { id: "p1", name: "PC" } }],
  };
}

function artikelContoh(nomor: number): ArticleListItem {
  return {
    id: `a${nomor}`,
    title: `Berita Terbaru ${nomor}`,
    slug: `berita-terbaru-${nomor}`,
    excerpt: "Ringkasan berita.",
    category: "NEWS",
    thumbnailUrl: null,
    publishedAt: "2026-03-10T00:00:00.000Z",
    author: { name: "Redaksi PLAYORA", username: "redaksi" },
    game: null,
  };
}

function renderHalaman() {
  return render(
    <MemoryRouter initialEntries={["/"]}>
      <HomePage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  useGames.mockReturnValue({
    data: { items: [gameContoh(1), gameContoh(2)], total: 2, page: 1, limit: 5 },
    isPending: false,
  });
  useArticles.mockReturnValue({
    data: { items: [artikelContoh(1)], total: 1, page: 1, limit: 3 },
  });
  useUpcomingTournaments.mockReturnValue({
    data: { items: [], total: 0, page: 1, limit: 2 },
  });
});

describe("HomePage", () => {
  it("menampilkan hero dengan game populer pertama", () => {
    renderHalaman();

    expect(screen.getByTestId("hero")).toBeTruthy();
    expect(screen.getAllByText("Game Populer 1").length).toBeGreaterThan(0);
  });

  it("merender grid game populer dan berita terbaru", () => {
    renderHalaman();

    expect(screen.getByTestId("grid-game-populer")).toBeTruthy();
    expect(screen.getAllByText("Berita Terbaru 1").length).toBeGreaterThan(0);
  });

  it("menampilkan keadaan kosong bila belum ada game", () => {
    useGames.mockReturnValue({ data: { items: [] }, isPending: false });

    renderHalaman();

    expect(screen.getByText(/belum ada game/i)).toBeTruthy();
  });

  it("tetap merender hero pengganti saat game kosong", () => {
    useGames.mockReturnValue({ data: undefined, isPending: true });

    renderHalaman();

    // Tanpa game, hero diganti ajakan menjelajahi katalog.
    expect(screen.queryByTestId("hero")).toBeNull();
    expect(screen.getByRole("link", { name: /Jelajahi/i })).toBeTruthy();
  });
});
