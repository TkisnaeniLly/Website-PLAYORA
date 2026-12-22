import type { AuthUser } from "@/types/api";

/**
 * Menentukan halaman tujuan setelah proses masuk berhasil.
 *
 * Administrator langsung diarahkan ke panel admin agar tidak perlu melewati
 * antarmuka pengguna umum lalu mengklik menu "Panel admin". Pengguna biasa
 * kembali ke halaman yang tadi ingin dibuka (bila ada), dan tidak pernah
 * dilempar ke area admin.
 */
export function tujuanSetelahMasuk(
  pengguna: Pick<AuthUser, "role">,
  dari?: string | null,
): string {
  const tujuanAman =
    dari && dari.startsWith("/") && !dari.startsWith("//") ? dari : null;

  if (pengguna.role === "ADMIN") {
    return tujuanAman?.startsWith("/admin") ? tujuanAman : "/admin";
  }

  if (tujuanAman && !tujuanAman.startsWith("/admin")) {
    return tujuanAman;
  }

  return "/";
}
