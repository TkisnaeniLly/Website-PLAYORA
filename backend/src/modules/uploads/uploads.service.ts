import {
  simpanDataUrl,
  uploadTerkonfigurasi,
  type HasilUnggah,
} from "../../utils/penyimpananGambar";

export function statusUnggah(): { aktif: boolean } {
  return { aktif: uploadTerkonfigurasi() };
}

export function unggahAvatar(dataUrl: string): Promise<HasilUnggah> {
  return simpanDataUrl(dataUrl, "playora/avatar");
}

export function unggahBerkasAdmin(
  dataUrl: string,
  folder: "playora/cover" | "playora/artikel",
): Promise<HasilUnggah> {
  return simpanDataUrl(dataUrl, folder);
}
