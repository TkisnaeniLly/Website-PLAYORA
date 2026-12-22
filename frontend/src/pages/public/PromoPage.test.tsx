import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { PromoPage } from "./PromoPage";

vi.mock("@/hooks/useHarga", () => ({
  usePromo: () => ({
    isPending: false,
    isError: false,
    data: {
      items: [
        {
          id: "o1",
          price: "52.69",
          normalPrice: "59.99",
          savingsPercent: 12,
          isOnSale: true,
          currency: "USD",
          dealUrl: "https://www.cheapshark.com/redirect?dealID=abc",
          lastChangedAt: null,
          fetchedAt: "2026-12-12T00:00:00.000Z",
          store: { id: "s1", name: "Steam" },
          game: {
            id: "g1",
            title: "Elden Ring",
            slug: "elden-ring",
            coverImageUrl: null,
          },
        },
      ],
      total: 1,
      page: 1,
      limit: 12,
    },
    refetch: vi.fn(),
  }),
  useToko: () => ({ data: [{ id: "s1", name: "Steam" }] }),
}));

function renderPromo() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <PromoPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("PromoPage", () => {
  it("menampilkan judul dan catatan mata uang", () => {
    renderPromo();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Promo & Harga Game");
    expect(screen.getByText(/Harga dalam USD/i)).toBeTruthy();
  });

  it("menampilkan kartu promo dengan toko dan diskon", () => {
    renderPromo();
    expect(screen.getByTestId("kartu-promo")).toBeTruthy();
    expect(screen.getByText("Elden Ring")).toBeTruthy();
    // "Steam" muncul di filter (option) dan di kartu; pastikan kartu memuatnya.
    const kartu = screen.getByTestId("kartu-promo");
    expect(within(kartu).getByText(/di Steam/)).toBeTruthy();
    expect(screen.getByTestId("lencana-diskon")).toHaveTextContent("12%");
  });

  it("menyediakan filter toko, diskon, dan harga", () => {
    renderPromo();
    expect(screen.getByTestId("filter-toko")).toBeTruthy();
    expect(screen.getByTestId("filter-diskon")).toBeTruthy();
    expect(screen.getByTestId("filter-harga")).toBeTruthy();
  });

  it("menautkan tombol ke toko dengan target baru", () => {
    renderPromo();
    const tautan = screen.getByRole("link", { name: /Ke toko/i });
    expect(tautan).toHaveAttribute("href", "https://www.cheapshark.com/redirect?dealID=abc");
    expect(tautan).toHaveAttribute("rel", "noopener noreferrer");
  });
});
