import logoPlayora from "@/assets/logo-playora.png";

/**
 * Logo resmi PLAYORA (pojok kiri atas).
 *
 * Aset `logo-playora.png` dihasilkan langsung dari berkas desain
 * `Desain_Antarmuka/Logo_Playora.png` melalui `scripts/generate-logo.mjs`
 * (latar dibuat transparan dan area dipangkas rapat).
 *
 * `width`/`height` diisi ukuran intrinsik aset agar browser tahu rasio logo
 * sebelum gambar selesai dimuat, sehingga tidak ada pergeseran tata letak.
 * Ukuran tampilan diatur lewat `className` (contoh: `h-9`).
 */
export function PlayoraLogo({ className = "h-9" }: { className?: string }) {
  return (
    <img
      src={logoPlayora}
      alt="PLAYORA"
      width={376}
      height={82}
      decoding="async"
      className={`w-auto shrink-0 object-contain ${className}`}
    />
  );
}
