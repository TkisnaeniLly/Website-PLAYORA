import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import type { CommunityPostItem } from "@/types/community";

const useCommunityPosts = vi.fn();
const useAuth = vi.fn();

vi.mock("@/hooks/useCommunity", () => ({
  useCommunityPosts: (...a: unknown[]) => useCommunityPosts(...a),
  useCreateCommunityPost: () => ({ mutate: vi.fn(), isPending: false, error: null }),
  useToggleCommunityLike: () => ({ mutate: vi.fn(), isPending: false }),
}));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => useAuth() }));
// Seksi Discord memanggil banyak hook jaringan; cukup dipalsukan di sini.
vi.mock("@/components/discord/DiscordRoomSection", () => ({
  DiscordRoomSection: () => <div data-testid="discord-section" />,
}));

const { CommunityPage } = await import("./CommunityPage");

function postContoh(nomor: number): CommunityPostItem {
  return {
    id: `c${nomor}`,
    title: `Diskusi Komunitas ${nomor}`,
    body: "Isi diskusi yang cukup panjang.",
    category: "DISKUSI",
    imageUrl: null,
    isHidden: false,
    createdAt: "2026-03-10T00:00:00.000Z",
    updatedAt: "2026-03-10T00:00:00.000Z",
    author: { id: "u1", name: "Tika", username: "tika", avatarUrl: null },
    commentCount: 2,
    likeCount: 5,
    likedByMe: false,
  };
}

function hasilDaftar(jumlah: number, total = jumlah) {
  return {
    data: {
      items: Array.from({ length: jumlah }, (_, i) => postContoh(i + 1)),
      total,
      page: 1,
      limit: 9,
    },
    isPending: false,
    isError: false,
    error: null,
    refetch: vi.fn(),
  };
}

function renderHalaman() {
  return render(
    <MemoryRouter initialEntries={["/community"]}>
      <CommunityPage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  useAuth.mockReturnValue({ data: undefined });
  useCommunityPosts.mockReturnValue(hasilDaftar(2));
});

describe("CommunityPage", () => {
  it("menampilkan judul, deskripsi, dan jumlah diskusi", () => {
    renderHalaman();

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Ruang diskusi gamer");
    expect(screen.getByTestId("jumlah-post")).toHaveTextContent("2 diskusi");
  });

  it("merender kartu untuk setiap postingan", () => {
    renderHalaman();

    expect(screen.getAllByTestId("kartu-post")).toHaveLength(2);
    expect(screen.getByText("Diskusi Komunitas 1")).toBeTruthy();
  });

  it("menyembunyikan form posting untuk tamu dan menampilkan ajakan masuk", () => {
    renderHalaman();

    expect(screen.queryByTestId("form-post")).toBeNull();
    expect(screen.getByText(/Masuk untuk ikut berdiskusi/i)).toBeTruthy();
  });

  it("menampilkan form posting untuk pengguna login", () => {
    useAuth.mockReturnValue({
      data: { id: "u1", name: "Tika", username: "tika", role: "USER" },
    });

    renderHalaman();

    expect(screen.getByTestId("form-post")).toBeTruthy();
    expect(screen.getByPlaceholderText("Judul diskusi…")).toBeTruthy();
  });

  it("menampilkan keadaan kosong saat belum ada diskusi", () => {
    useCommunityPosts.mockReturnValue(hasilDaftar(0, 0));

    renderHalaman();

    expect(screen.getByText("Belum ada diskusi")).toBeTruthy();
  });
});
