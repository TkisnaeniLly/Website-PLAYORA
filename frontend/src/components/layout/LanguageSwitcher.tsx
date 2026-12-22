import { useBahasa } from "@/app/bahasa";
import { LABEL_LOCALE, LOCALES, NAMA_LOCALE } from "@/lib/i18n";

/**
 * Tombol pilih bahasa (ID / EN).
 *
 * Memakai `radiogroup` agar status aktif terbaca pembaca layar, bukan sekadar
 * dua tombol biasa. Pilihan disimpan di localStorage oleh `BahasaProvider`.
 */
export function LanguageSwitcher() {
  const { locale, setLocale, t } = useBahasa();

  return (
    <div
      role="radiogroup"
      aria-label={t("bahasa.pilih")}
      data-testid="pemilih-bahasa"
      className="flex items-center rounded-full border border-line bg-surface-2 p-0.5"
    >
      {LOCALES.map((pilihan) => {
        const aktif = pilihan === locale;
        return (
          <button
            key={pilihan}
            type="button"
            role="radio"
            aria-checked={aktif}
            aria-label={NAMA_LOCALE[pilihan]}
            title={NAMA_LOCALE[pilihan]}
            data-testid={`bahasa-${pilihan}`}
            onClick={() => setLocale(pilihan)}
            className={[
              "rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide transition-colors",
              aktif
                ? "bg-gradient-to-r from-[#7135f5] to-[#8b35f4] text-white"
                : "text-navy-300 hover:text-white",
            ].join(" ")}
          >
            {LABEL_LOCALE[pilihan]}
          </button>
        );
      })}
    </div>
  );
}
