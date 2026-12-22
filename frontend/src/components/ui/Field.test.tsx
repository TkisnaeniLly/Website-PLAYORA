import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Field } from "./Field";

const LABEL_TAMPILKAN = /tampilkan kata sandi/i;
const LABEL_SEMBUNYIKAN = /sembunyikan kata sandi/i;

function tombolTampilkan() {
  return screen.queryByRole("button", { name: LABEL_TAMPILKAN });
}

describe("Field — tombol tampilkan kata sandi", () => {
  it("tidak menampilkan tombol bila prop tidak diberikan", () => {
    render(<Field label="Kata sandi" type="password" name="password" />);

    expect(tombolTampilkan()).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("tidak menampilkan tombol untuk tipe selain password", () => {
    render(
      <Field label="Email" type="text" name="email" tampilkanSandi />,
    );

    expect(screen.queryByRole("button")).toBeNull();
  });

  it("menampilkan tombol saat tampilkanSandi aktif pada input password", () => {
    render(
      <Field label="Kata sandi" type="password" name="password" tampilkanSandi />,
    );

    expect(tombolTampilkan()).toBeInTheDocument();
  });

  it("mengubah tipe input password menjadi text dan kembali", async () => {
    const pengguna = userEvent.setup();
    render(
      <Field label="Kata sandi" type="password" name="password" tampilkanSandi />,
    );

    const input = screen.getByLabelText("Kata sandi");
    expect(input).toHaveAttribute("type", "password");

    await pengguna.click(screen.getByRole("button", { name: LABEL_TAMPILKAN }));
    expect(input).toHaveAttribute("type", "text");

    await pengguna.click(
      screen.getByRole("button", { name: LABEL_SEMBUNYIKAN }),
    );
    expect(input).toHaveAttribute("type", "password");
  });

  it("memperbarui label aksesibel dan aria-pressed saat ditukar", async () => {
    const pengguna = userEvent.setup();
    render(
      <Field label="Kata sandi" type="password" name="password" tampilkanSandi />,
    );

    const tombol = screen.getByRole("button", { name: LABEL_TAMPILKAN });
    expect(tombol).toHaveAttribute("aria-pressed", "false");

    await pengguna.click(tombol);

    const tombolTersembunyi = screen.getByRole("button", {
      name: LABEL_SEMBUNYIKAN,
    });
    expect(tombolTersembunyi).toHaveAttribute("aria-pressed", "true");
  });

  it("mempertahankan nilai yang sudah diketik saat ditukar", async () => {
    const pengguna = userEvent.setup();
    render(
      <Field
        label="Kata sandi"
        type="password"
        name="password"
        defaultValue="rahasia123"
        tampilkanSandi
      />,
    );

    const input = screen.getByLabelText("Kata sandi");
    await pengguna.click(screen.getByRole("button", { name: LABEL_TAMPILKAN }));

    expect(input).toHaveValue("rahasia123");
    expect(input).toHaveAttribute("type", "text");
  });

  it("tetap menampilkan petunjuk dan aria-describedby saat tombol aktif", async () => {
    const pengguna = userEvent.setup();
    render(
      <Field
        label="Kata sandi"
        type="password"
        name="password"
        petunjuk="Minimal 8 karakter."
        tampilkanSandi
      />,
    );

    const input = screen.getByLabelText("Kata sandi");
    const idPetunjuk = input.getAttribute("aria-describedby");
    expect(idPetunjuk).toBeTruthy();
    expect(document.getElementById(idPetunjuk as string)).toHaveTextContent(
      "Minimal 8 karakter.",
    );

    await pengguna.click(screen.getByRole("button", { name: LABEL_TAMPILKAN }));
    expect(screen.getByText("Minimal 8 karakter.")).toBeInTheDocument();
  });

  it("tetap menampilkan galat sebagai alert saat tombol aktif", async () => {
    const pengguna = userEvent.setup();
    render(
      <Field
        label="Kata sandi"
        type="password"
        name="password"
        galat="Kata sandi wajib diisi."
        tampilkanSandi
      />,
    );

    const input = screen.getByLabelText("Kata sandi");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Kata sandi wajib diisi.",
    );

    await pengguna.click(screen.getByRole("button", { name: LABEL_TAMPILKAN }));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Kata sandi wajib diisi.",
    );
  });

  it("tidak mengirim formulir saat tombol diklik", async () => {
    const pengguna = userEvent.setup();
    const kirim = vi.fn((event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
    });

    render(
      <form onSubmit={kirim}>
        <Field
          label="Kata sandi"
          type="password"
          name="password"
          tampilkanSandi
        />
      </form>,
    );

    const tombol = screen.getByRole("button", { name: LABEL_TAMPILKAN });
    expect(tombol).toHaveAttribute("type", "button");

    await pengguna.click(tombol);
    expect(kirim).not.toHaveBeenCalled();
  });
});
