/**
 * Membuat aset logo aplikasi dari berkas desain resmi.
 *
 * Sumber: Desain_Antarmuka/Logo_Playora.png (latar gelap solid #0B0D1A).
 * Keluaran: frontend/src/assets/logo-playora.png (PNG RGBA, latar transparan,
 * dipangkas rapat ke area logo) agar dapat dipasang di sidebar, header admin,
 * maupun halaman autentikasi tanpa kotak gelap yang berbeda dari latar aplikasi.
 *
 * Jalankan dari folder `frontend`:
 *
 *   node scripts/generate-logo.mjs
 *
 * Skrip ini tidak memakai dependensi eksternal (hanya modul bawaan Node).
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const SUMBER = path.resolve(here, "../../Desain_Antarmuka/Logo_Playora.png");
const TUJUAN = path.resolve(here, "../src/assets/logo-playora.png");

/** Latar berkas desain; piksel yang mendekati warna ini dianggap transparan. */
const LATAR = [11, 13, 26];
/** Selisih warna minimum agar piksel mulai dianggap bagian logo. */
const AMBANG = 10;
/** Rentang selisih warna untuk pemulihan tepi anti-alias. */
const LEMBUT = 14;

function bacaPng(berkas) {
  const buf = fs.readFileSync(berkas);
  let pos = 8;
  let lebar = 0;
  let tinggi = 0;
  let kedalaman = 0;
  let tipeWarna = 0;
  const idat = [];

  while (pos < buf.length) {
    const panjang = buf.readUInt32BE(pos);
    const tipe = buf.toString("ascii", pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + panjang);

    if (tipe === "IHDR") {
      lebar = data.readUInt32BE(0);
      tinggi = data.readUInt32BE(4);
      kedalaman = data[8];
      tipeWarna = data[9];
    } else if (tipe === "IDAT") {
      idat.push(data);
    } else if (tipe === "IEND") {
      break;
    }

    pos += 12 + panjang;
  }

  if (kedalaman !== 8) {
    throw new Error(`Kedalaman bit ${kedalaman} belum didukung (harus 8).`);
  }

  const kanal = { 0: 1, 2: 3, 4: 2, 6: 4 }[tipeWarna];
  if (!kanal) {
    throw new Error(`Tipe warna PNG ${tipeWarna} belum didukung.`);
  }

  const bpp = kanal;
  const mentah = zlib.inflateSync(Buffer.concat(idat));
  const lebarBaris = lebar * bpp;
  const piksel = Buffer.alloc(tinggi * lebarBaris);
  let sebelumnya = Buffer.alloc(lebarBaris);

  for (let y = 0; y < tinggi; y++) {
    const filter = mentah[y * (lebarBaris + 1)];
    const baris = mentah.subarray(y * (lebarBaris + 1) + 1, (y + 1) * (lebarBaris + 1));
    const kini = Buffer.alloc(lebarBaris);

    for (let x = 0; x < lebarBaris; x++) {
      const a = x >= bpp ? kini[x - bpp] : 0;
      const b = sebelumnya[x];
      const c = x >= bpp ? sebelumnya[x - bpp] : 0;
      let nilai = baris[x];

      if (filter === 1) nilai += a;
      else if (filter === 2) nilai += b;
      else if (filter === 3) nilai += (a + b) >> 1;
      else if (filter === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        nilai += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }

      kini[x] = nilai & 0xff;
    }

    kini.copy(piksel, y * lebarBaris);
    sebelumnya = kini;
  }

  return { lebar, tinggi, bpp, piksel };
}

function tulisPng(berkas, lebar, tinggi, baris) {
  const tabelCrc = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    tabelCrc[n] = c >>> 0;
  }

  function potongan(tipe, data) {
    const panjang = Buffer.alloc(4);
    panjang.writeUInt32BE(data.length);
    const isi = Buffer.concat([Buffer.from(tipe, "ascii"), data]);
    let crc = 0xffffffff;
    for (const byte of isi) crc = tabelCrc[(crc ^ byte) & 0xff] ^ (crc >>> 8);
    const crcBuf = Buffer.alloc(4);
    crcBuf.writeUInt32BE((crc ^ 0xffffffff) >>> 0);
    return Buffer.concat([panjang, isi, crcBuf]);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(lebar, 0);
  ihdr.writeUInt32BE(tinggi, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;

  fs.writeFileSync(
    berkas,
    Buffer.concat([
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
      potongan("IHDR", ihdr),
      potongan("IDAT", zlib.deflateSync(Buffer.concat(baris), { level: 9 })),
      potongan("IEND", Buffer.alloc(0)),
    ]),
  );
}

const gambar = bacaPng(SUMBER);

function alfa(x, y) {
  const i = (y * gambar.lebar + x) * gambar.bpp;
  const selisih = Math.max(
    Math.abs(gambar.piksel[i] - LATAR[0]),
    Math.abs(gambar.piksel[i + 1] - LATAR[1]),
    Math.abs(gambar.piksel[i + 2] - LATAR[2]),
  );
  if (selisih <= AMBANG) return 0;
  return Math.min(1, (selisih - AMBANG) / LEMBUT);
}

let kiri = gambar.lebar;
let atas = gambar.tinggi;
let kanan = -1;
let bawah = -1;

for (let y = 0; y < gambar.tinggi; y++) {
  for (let x = 0; x < gambar.lebar; x++) {
    if (alfa(x, y) > 0) {
      if (x < kiri) kiri = x;
      if (x > kanan) kanan = x;
      if (y < atas) atas = y;
      if (y > bawah) bawah = y;
    }
  }
}

if (kanan < kiri || bawah < atas) {
  throw new Error("Area logo tidak ditemukan pada berkas sumber.");
}

const lebar = kanan - kiri + 1;
const tinggi = bawah - atas + 1;
const baris = [];

for (let y = 0; y < tinggi; y++) {
  const barisPiksel = Buffer.alloc(1 + lebar * 4);
  barisPiksel[0] = 0;

  for (let x = 0; x < lebar; x++) {
    const sx = kiri + x;
    const sy = atas + y;
    const i = (sy * gambar.lebar + sx) * gambar.bpp;
    const o = 1 + x * 4;
    const a = alfa(sx, sy);
    // Piksel tepi pada berkas desain sudah tercampur latar gelap; warna aslinya
    // dipulihkan (unpremultiply) agar tepi tetap tajam di atas latar aplikasi.
    const pembagi = Math.max(a, 0.3);

    for (let k = 0; k < 3; k++) {
      const warna = LATAR[k] + (gambar.piksel[i + k] - LATAR[k]) / pembagi;
      barisPiksel[o + k] = Math.max(0, Math.min(255, Math.round(warna)));
    }

    barisPiksel[o + 3] = Math.round(a * 255);
  }

  baris.push(barisPiksel);
}

fs.mkdirSync(path.dirname(TUJUAN), { recursive: true });
tulisPng(TUJUAN, lebar, tinggi, baris);

console.log(
  `Logo dibuat dari ${path.relative(process.cwd(), SUMBER)} -> ` +
    `${path.relative(process.cwd(), TUJUAN)} (${lebar}x${tinggi}, RGBA)`,
);
