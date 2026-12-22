import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BahasaProvider } from "@/app/bahasa";
import { FavoritesPage } from "./FavoritesPage";

// Halaman user sederhana: mengandalkan hook data yang di-mock agar fokus pada
// teks yang dirender. Dipakai untuk membuktikan terjemahan ikut berubah bahasa.
vi.mock("@/hooks/usePersonal", () => ({
  useFavorites: () => ({
    data: { items: [] },
    isPending: false,
    isError: false,
    error: null,
    refetch: vi.fn(),
  }),
}));

function renderFavorit(locale: "id" | "en") {
  window.localStorage.setItem("playora.locale", locale);

  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={client}>
      <BahasaProvider>
        <MemoryRouter>
          <FavoritesPage />
        </MemoryRouter>
      </BahasaProvider>
    </QueryClientProvider>,
  );
}

describe("FavoritesPage i18n", () => {
  it("menampilkan teks Indonesia saat locale id", () => {
    renderFavorit("id");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Favorit saya");
    expect(screen.getByText("Belum ada game favorit")).toBeTruthy();
  });

  it("menampilkan teks Inggris saat locale en", () => {
    renderFavorit("en");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("My favorites");
    expect(screen.getByText("No favorite games yet")).toBeTruthy();
    expect(screen.queryByText("Belum ada game favorit")).toBeNull();
  });
});
