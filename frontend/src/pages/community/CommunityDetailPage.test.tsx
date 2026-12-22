import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import type { CommunityPostDetail } from "@/types/community";

const useCommunityPost = vi.fn();
const useAuth = vi.fn();

vi.mock("@/hooks/useCommunity", () => ({
  useCommunityPost: (...a: unknown[]) => useCommunityPost(...a),
  useToggleCommunityLike: () => ({ mutate: vi.fn(), isPending: false }),
  useAddCommunityComment: () => ({ mutate: vi.fn(), isPending: false, error: null }),
  useDeleteCommunityPost: () => ({ mutate: vi.fn(), isPending: false }),
}));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => useAuth() }));

const { CommunityDetailPage } = await import("./CommunityDetailPage");

function detailContoh(ubah: Partial<CommunityPostDetail> = {}): CommunityPostDetail {
  return {
    id: "c1",
    title: "Tips Menang Ranked",
    body: "Baris pertama.\nBaris kedua.",
    category: "TIPS",
    imageUrl: null,
    isHidden: false,
    createdAt: "2026-03-10T00:00:00.000Z",
    updatedAt: "2026-03-10T00:00:00.000Z",
    author: { id: "u1", name: "Tika", username: "tika", avatarUrl: null },
    commentCount: 1,
    likeCount: 7,
    likedByMe: false,
    comments: [
      {
        id: "k1",
        body: "Mantap, terima kasih!",
        createdAt: "2026-03-10T01:00:00.000Z",
        author: { id: "u2", name: "Arman", username: "arman", avatarUrl: null },
      },
    ],
    ...ubah,
  };
}

function hasil(data: CommunityPostDetail | undefined) {
  return { data, isPending: false, isError: false, error: null };
}

function renderHalaman() {
  return render(
    <MemoryRouter initialEntries={["/community/c1"]}>
      <Routes>
        <Route path="/community/:id" element={<CommunityDetailPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  useAuth.mockReturnValue({ data: undefined });
  useCommunityPost.mockReturnValue(hasil(detailContoh()));
});

describe("CommunityDetailPage", () => {
  it("menampilkan judul dan isi postingan", () => {
    renderHalaman();

    expect(screen.getByTestId("detail-post")).toBeTruthy();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Tips Menang Ranked");
    expect(screen.getByText(/Baris pertama/)).toBeTruthy();
  });

  it("menampilkan jumlah suka dan komentar", () => {
    renderHalaman();

    expect(screen.getByTestId("tombol-suka-detail")).toHaveTextContent("7 suka");
    expect(screen.getByText(/1 komentar/)).toBeTruthy();
  });

  it("merender daftar komentar", () => {
    renderHalaman();

    expect(screen.getByText("Mantap, terima kasih!")).toBeTruthy();
    expect(screen.getByText("Arman")).toBeTruthy();
  });

  it("menampilkan pesan kosong bila belum ada komentar", () => {
    useCommunityPost.mockReturnValue(hasil(detailContoh({ comments: [], commentCount: 0 })));

    renderHalaman();

    expect(screen.getByText("Belum ada komentar. Mulai diskusinya!")).toBeTruthy();
  });

  it("menampilkan form komentar untuk pengguna login", () => {
    useAuth.mockReturnValue({
      data: { id: "u3", name: "Syah", username: "syah", role: "USER" },
    });

    renderHalaman();

    expect(screen.getByTestId("form-komentar")).toBeTruthy();
  });

  it("menampilkan ajakan masuk untuk tamu", () => {
    renderHalaman();

    expect(screen.queryByTestId("form-komentar")).toBeNull();
    expect(screen.getByText(/untuk ikut berkomentar/i)).toBeTruthy();
  });
});
