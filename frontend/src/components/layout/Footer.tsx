import { Link } from "react-router-dom";
import { useBahasa } from "@/app/bahasa";
import { PlayoraLogo } from "@/components/brand/PlayoraLogo";

export function Footer() {
  const { t } = useBahasa();

  return (
    <footer className="mt-16 border-t border-line bg-[#0a0c17]/80">
      <div className="playora-container flex flex-col gap-3 py-8 text-sm text-navy-400 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2">
          <Link to="/" aria-label="PLAYORA" className="inline-flex">
            <PlayoraLogo className="h-6" />
          </Link>
          <span>{t("footer.slogan")}</span>
        </p>
        <p className="text-xs">{t("footer.deskripsi")}</p>
      </div>
    </footer>
  );
}
