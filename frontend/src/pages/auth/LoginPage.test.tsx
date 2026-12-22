import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import type { AuthUser } from "@/types/api";

const useLogin = vi.fn();
const useAuth = vi.fn();

vi.mock("@/hooks/useAuth", () => ({
  useLogin: () => useLogin(),
  useAuth: () => useAuth(),
}));

const { LoginPage } = await import("./LoginPage");

function pengguna(role: AuthUser["role"]): AuthUser {
  return {
    id: "u1",
    name: role === "ADMIN" ? "Admin PLAYORA" : "Tika Gamer",
    username: role === "ADMIN" ? "admin" : "tika",
    email: "akun@playora.id",
    role,
    avatarUrl: null,
    bio: null,
    createdAt: "2026-01-01T00:00:00.000Z",
  };
}

function renderLogin(state?: { from: string }) {
  return render(
    <MemoryRouter initialEntries={[{ pathname: "/login", state }]}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<p>Beranda pengguna</p>} />
        <Route path="/admin" element={<p>Panel admin</p>} />
        <Route path="/admin/users" element={<p>Kelola pengguna</p>} />
        <Route path="/profile/favorites" element={<p>Favorit saya</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

function masuk() {
  fireEvent.click(screen.getByRole("button", { name: "Masuk" }));
}

beforeEach(() => {
  vi.clearAllMocks();
  useAuth.mockReturnValue({ data: null, isPending: false });
});

describe("LoginPage - tujuan setelah masuk", () => {
  it("mengarahkan administrator langsung ke panel admin", async () => {
    useLogin.mockReturnValue({
      mutate: (_payload: unknown, opsi?: { onSuccess?: (user: AuthUser) => void }) =>
        opsi?.onSuccess?.(pengguna("ADMIN")),
      isPending: false,
      error: null,
    });

    renderLogin();
    masuk();

    expect(await screen.findByText("Panel admin")).toBeTruthy();
    expect(screen.queryByText("Beranda pengguna")).toBeNull();
  });

  it("mempertahankan halaman admin yang tadi dituju administrator", async () => {
    useLogin.mockReturnValue({
      mutate: (_payload: unknown, opsi?: { onSuccess?: (user: AuthUser) => void }) =>
        opsi?.onSuccess?.(pengguna("ADMIN")),
      isPending: false,
      error: null,
    });

    renderLogin({ from: "/admin/users" });
    masuk();

    expect(await screen.findByText("Kelola pengguna")).toBeTruthy();
  });

  it("mengembalikan pengguna biasa ke halaman yang tadi dituju", async () => {
    useLogin.mockReturnValue({
      mutate: (_payload: unknown, opsi?: { onSuccess?: (user: AuthUser) => void }) =>
        opsi?.onSuccess?.(pengguna("USER")),
      isPending: false,
      error: null,
    });

    renderLogin({ from: "/profile/favorites" });
    masuk();

    expect(await screen.findByText("Favorit saya")).toBeTruthy();
    expect(screen.queryByText("Panel admin")).toBeNull();
  });

  it("mengirim pengguna biasa ke beranda bila tidak ada halaman asal", async () => {
    useLogin.mockReturnValue({
      mutate: (_payload: unknown, opsi?: { onSuccess?: (user: AuthUser) => void }) =>
        opsi?.onSuccess?.(pengguna("USER")),
      isPending: false,
      error: null,
    });

    renderLogin();
    masuk();

    expect(await screen.findByText("Beranda pengguna")).toBeTruthy();
  });
});

describe("LoginPage - sesi aktif", () => {
  it("tidak menampilkan form bila administrator sudah masuk", async () => {
    useLogin.mockReturnValue({ mutate: vi.fn(), isPending: false, error: null });
    useAuth.mockReturnValue({ data: pengguna("ADMIN"), isPending: false });

    renderLogin();

    expect(await screen.findByText("Panel admin")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Masuk" })).toBeNull();
  });

  it("mengembalikan pengguna biasa yang sudah masuk ke beranda", async () => {
    useLogin.mockReturnValue({ mutate: vi.fn(), isPending: false, error: null });
    useAuth.mockReturnValue({ data: pengguna("USER"), isPending: false });

    renderLogin();

    expect(await screen.findByText("Beranda pengguna")).toBeTruthy();
  });
});
