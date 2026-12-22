import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AxiosError } from "axios";
import type { ArticleDetail } from "@/types/articles";

const useArticleDetail = vi.fn();

vi.mock("@/hooks/useArticles", () => ({
  useArticleDetail: (...args: unknown[]) => useArticleDetail(...args),
}));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ data: undefined }) }));
vi.mock("@/hooks/usePersonal", () => ({
  useBookmarks: () => ({ data: { items: [] } }),
  useToggleBookmark: () => ({ mutate: vi.fn(), isPending: false }),
}));

const { ArticleDetailPage } = await import("./ArticleDetailPage");

function detailContoh(ubah: Partial<ArticleDetail> = {}): ArticleDetail {
  return {
    id: "a1",
    title: "Update Besar Patch 1.2",
    slug: "update-besar-patch-1-2",
    excerpt: "Ringkasan pembaruan penting.",
    content: "Paragraf pertama.\n\nParagraf kedua.",
    category: "UPDATE",
    thumbnailUrl: null,
    publishedAt: "2026-03-10T00:00:00.000Z",
    createdAt: "2026-03-10T00:00:00.000Z",
    updatedAt: "2026-03-10T00:00:00.000Z",
    author: { name: "Redaksi PLAYORA", username: "redaksi", avatarUrl: null },
    game: null,
    ...ubah,
  };
}

function hasil(data: ArticleDetail | undefined, ekstra: Record<string, unknown> = {}) {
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
    <MemoryRouter initialEntries={["/news/update-besar-patch-1-2"]}>
      <Routes>
        <Route path="/news/:slug" element={<ArticleDetailPage tipe="berita" />} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  useArticleDetail.mockReturnValue(hasil(detailContoh()));
});

describe("ArticleDetailPage", () => {
  it("menampilkan judul, kutipan, dan paragraf isi", () => {
    renderHalaman();

    expect(screen.getByTestId("article-detail")).toBeTruthy();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Update Besar Patch 1.2");
    expect(screen.getByText("Ringkasan pembaruan penting.")).toBeTruthy();
    expect(screen.getByText("Paragraf pertama.")).toBeTruthy();
    expect(screen.getByText("Paragraf kedua.")).toBeTruthy();
  });

  it("menampilkan nama penulis dan kategori", () => {
    renderHalaman();

    expect(screen.getByText(/Redaksi PLAYORA/)).toBeTruthy();
    expect(screen.getByText("Pembaruan")).toBeTruthy();
  });

  it("menampilkan game terkait bila ada", () => {
    useArticleDetail.mockReturnValue(
      hasil(
        detailContoh({
          game: {
            id: "g1",
            title: "Elden Ring",
            slug: "elden-ring",
            genre: "Action RPG",
            coverImageUrl: null,
          },
        }),
      ),
    );

    renderHalaman();

    expect(screen.getByText("Game terkait")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Elden Ring" })).toBeTruthy();
  });

  it("menampilkan 'tidak ditemukan' saat API membalas 404", () => {
    useArticleDetail.mockReturnValue(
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

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Artikel tidak ditemukan");
  });
});
