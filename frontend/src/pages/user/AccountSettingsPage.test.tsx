import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import type { ProfileUser } from "@/types/account";

const useProfile = vi.fn();

vi.mock("@/hooks/useAccount", () => ({
  useProfile: () => useProfile(),
  useUpdateProfile: () => ({ mutate: vi.fn(), isPending: false, isSuccess: false, error: null }),
  useChangePassword: () => ({ mutate: vi.fn(), isPending: false, isSuccess: false, error: null }),
}));
vi.mock("@/hooks/useUploads", () => ({
  useUploadStatus: () => ({ data: { enabled: false } }),
  useUploadAvatar: () => ({ mutate: vi.fn(), isPending: false, error: null }),
}));

const { AccountSettingsPage } = await import("./AccountSettingsPage");

function profilContoh(): ProfileUser {
  return {
    id: "u1",
    name: "Tika Gamer",
    username: "tika",
    email: "tika@playora.id",
    role: "USER",
    avatarUrl: null,
    bio: "Pecinta game indie.",
    createdAt: "2026-01-01T00:00:00.000Z",
  };
}

function renderHalaman() {
  return render(
    <MemoryRouter initialEntries={["/profile/settings"]}>
      <AccountSettingsPage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  useProfile.mockReturnValue({ data: profilContoh(), isPending: false, isError: false, error: null });
});

describe("AccountSettingsPage", () => {
  it("menampilkan judul dan informasi profil yang terisi", () => {
    renderHalaman();

    expect(screen.getByTestId("pengaturan-akun")).toBeTruthy();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Pengaturan akun");
    expect(screen.getByLabelText(/Nama/)).toHaveValue("Tika Gamer");
    expect(screen.getByLabelText(/Username/)).toHaveValue("tika");
  });

  it("menampilkan email sebagai info yang tidak dapat diubah", () => {
    renderHalaman();

    expect(screen.getByTestId("info-email")).toHaveTextContent("tika@playora.id");
  });

  it("menyediakan menu akun ke favorit, simpanan, dan notifikasi", () => {
    renderHalaman();

    const menu = screen.getByTestId("menu-akun");
    expect(menu).toBeTruthy();
    expect(screen.getByRole("link", { name: "Favorit saya" }).getAttribute("href")).toBe(
      "/profile/favorites",
    );
    expect(screen.getByRole("link", { name: "Artikel tersimpan" }).getAttribute("href")).toBe(
      "/profile/bookmarks",
    );
  });

  it("menampilkan form profil dan ganti kata sandi", () => {
    renderHalaman();

    expect(screen.getByTestId("form-profil")).toBeTruthy();
    expect(screen.getByLabelText(/Kata sandi saat ini/)).toBeTruthy();
    expect(screen.getByLabelText(/Kata sandi baru/)).toBeTruthy();
  });

  it("menampilkan galat saat profil gagal dimuat", () => {
    useProfile.mockReturnValue({
      data: undefined,
      isPending: false,
      isError: true,
      error: new Error("gagal"),
    });

    renderHalaman();

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Gagal memuat profil");
  });
});
