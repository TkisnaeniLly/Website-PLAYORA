import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import type { ArticleListItem } from "@/types/articles";

const useArticles = vi.fn();
const useArticleFilters = vi.fn();

vi.mock("@/hooks/useArticles", () => ({
  useArticles: (...args: unknown[]) => useArticles(...args),
  useArticleFilters: () => useArticleFilters(),
}));

const { ArticleListPage } = await import("./ArticleListPage");

function artikelContoh(nomor: number): ArticleListItem {
  return {
    id: `a${nomor}`,
    title: `Artikel Berita ${nomor}`,
    slug: `artikel-berita-${nomor}`,
    excerpt: "Ringkasan berita terbaru.",
    category: "NEWS",
    thumbnailUrl: null,
    publishedAt: "2026-03-10T00:00:00.000Z",
    author: { name: "Redaksi PLAYORA", username: "redaksi" },
    game: null,
  };
}

function hasilDaftar(jumlah: number, total = jumlah) {
  return {
    data: {
      items: Array.from({ length: jumlah }, (_, i) => artikelContoh(i + 1)),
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

function renderHalaman(entri = "/news") {
  return render(
    <MemoryRouter initialEntries={[entri]}>
      <ArticleListPage tipe="berita" />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  useArticleFilters.mockReturnValue({
    data: {
      categories: [
        { value: "NEWS", count: 3 },
        { value: "TIPS", count: 1 },
      ],
    },
  });
  useArticles.mockReturnValue(hasilDaftar(2));
});

describe("ArticleListPage", () => {
  it("menampilkan judul tipe dan jumlah hasil", () => {
    renderHalaman();

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Berita");
    expect(screen.getByText(/2 berita ditemukan/i)).toBeTruthy();
  });

  it("merender kartu artikel sesuai jumlah data", () => {
    renderHalaman();

    expect(screen.getAllByTestId("kartu-artikel")).toHaveLength(2);
    expect(screen.getByText("Artikel Berita 1")).toBeTruthy();
  });

  it("hanya menampilkan kategori yang relevan untuk tipe berita", () => {
    renderHalaman();

    expect(screen.getByRole("option", { name: /Berita/i })).toBeTruthy();
    // TIPS milik tipe panduan, jadi tidak boleh muncul di halaman berita.
    expect(screen.queryByRole("option", { name: /^Tips$/i })).toBeNull();
  });

  it("menampilkan keadaan kosong saat tidak ada artikel", () => {
    useArticles.mockReturnValue(hasilDaftar(0, 0));

    renderHalaman();

    expect(screen.getByText(/Tidak ada berita yang cocok/i)).toBeTruthy();
  });
});
