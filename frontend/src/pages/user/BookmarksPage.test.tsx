import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import type { ArticleListItem } from "@/types/articles";
import type { BookmarksResult } from "@/types/personal";

const useBookmarks = vi.fn();

vi.mock("@/hooks/usePersonal", () => ({
  useBookmarks: (...args: unknown[]) => useBookmarks(...args),
}));

const { BookmarksPage } = await import("./BookmarksPage");

function artikelContoh(nomor: number): ArticleListItem {
  return {
    id: `a${nomor}`,
    title: `Artikel tersimpan ${nomor}`,
    slug: `artikel-tersimpan-${nomor}`,
    excerpt: "Ringkasan artikel tersimpan.",
    category: "NEWS",
    thumbnailUrl: null,
    publishedAt: "2026-03-10T00:00:00.000Z",
    author: { name: "Redaksi PLAYORA", username: "redaksi" },
    game: null,
  };
}

function hasilSimpanan(jumlah: number): BookmarksResult {
  return {
    items: Array.from({ length: jumlah }, (_, i) => ({
      id: `b${i + 1}`,
      createdAt: "2026-03-11T00:00:00.000Z",
      article: artikelContoh(i + 1),
    })),
    total: jumlah,
  };
}

function renderHalaman() {
  return render(
    <MemoryRouter initialEntries={["/profile/bookmarks"]}>
      <BookmarksPage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  useBookmarks.mockReturnValue({
    data: hasilSimpanan(0),
    isPending: false,
    isError: false,
    error: null,
    refetch: vi.fn(),
  });
});

describe("BookmarksPage - tata letak kartu", () => {
  it("menyusun kartu dalam grid 4-5 kolom pada layar lebar", () => {
    useBookmarks.mockReturnValue({
      data: hasilSimpanan(3),
      isPending: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });

    renderHalaman();

    const grid = screen.getByTestId("grid-simpanan");
    expect(grid.className).toContain("grid");
    expect(grid.className).toContain("xl:grid-cols-4");
    expect(grid.className).toContain("2xl:grid-cols-5");
  });

  it("memakai varian kartu ringkas agar lebih kecil", () => {
    useBookmarks.mockReturnValue({
      data: hasilSimpanan(5),
      isPending: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });

    renderHalaman();

    const kartu = screen.getAllByTestId("kartu-artikel");
    expect(kartu).toHaveLength(5);
    for (const item of kartu) {
      expect(item).toHaveAttribute("data-variant", "kompak");
    }
  });

  it("menampilkan seluruh artikel tersimpan dalam satu grid", () => {
    useBookmarks.mockReturnValue({
      data: hasilSimpanan(5),
      isPending: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });

    renderHalaman();

    const grid = screen.getByTestId("grid-simpanan");
    expect(grid.children).toHaveLength(5);
    expect(screen.getByText("Artikel tersimpan 5")).toBeInTheDocument();
  });

  it("tidak memakai grid saat daftar kosong", () => {
    renderHalaman();

    expect(screen.queryByTestId("grid-simpanan")).toBeNull();
    expect(screen.getByTestId("empty-state")).toBeInTheDocument();
  });

  it("menampilkan skeleton ringkas saat memuat", () => {
    useBookmarks.mockReturnValue({
      data: undefined,
      isPending: true,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });

    renderHalaman();

    const skeleton = screen.getByTestId("loading-state");
    expect(skeleton.children).toHaveLength(5);
    expect(screen.queryByTestId("kartu-artikel")).toBeNull();
  });
});
