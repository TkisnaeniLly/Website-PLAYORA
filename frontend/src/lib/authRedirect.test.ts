import { describe, expect, it } from "vitest";
import { tujuanSetelahMasuk } from "./authRedirect";

describe("tujuanSetelahMasuk", () => {
  it("mengarahkan administrator langsung ke panel admin", () => {
    expect(tujuanSetelahMasuk({ role: "ADMIN" })).toBe("/admin");
    expect(tujuanSetelahMasuk({ role: "ADMIN" }, "/")).toBe("/admin");
    expect(tujuanSetelahMasuk({ role: "ADMIN" }, "/profile/settings")).toBe("/admin");
  });

  it("mempertahankan halaman admin yang tadi dituju", () => {
    expect(tujuanSetelahMasuk({ role: "ADMIN" }, "/admin/users")).toBe("/admin/users");
  });

  it("mengembalikan pengguna biasa ke halaman asal", () => {
    expect(tujuanSetelahMasuk({ role: "USER" }, "/profile/favorites")).toBe(
      "/profile/favorites",
    );
    expect(tujuanSetelahMasuk({ role: "USER" })).toBe("/");
  });

  it("tidak melempar pengguna biasa ke area admin", () => {
    expect(tujuanSetelahMasuk({ role: "USER" }, "/admin/users")).toBe("/");
  });

  it("mengabaikan tujuan yang bukan jalur internal", () => {
    expect(tujuanSetelahMasuk({ role: "USER" }, "https://contoh.id")).toBe("/");
    expect(tujuanSetelahMasuk({ role: "USER" }, "//contoh.id")).toBe("/");
    expect(tujuanSetelahMasuk({ role: "ADMIN" }, "//contoh.id/admin")).toBe("/admin");
  });
});
