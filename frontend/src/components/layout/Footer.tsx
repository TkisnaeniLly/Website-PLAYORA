import { Link } from "react-router-dom";
import { useBahasa } from "@/app/bahasa";

export function Footer() {
  const { t } = useBahasa();

  return (
    <footer className="mt-16 border-t border-line bg-[#0a0c17]/80">
      <div className="playora-container flex flex-col gap-3 py-8 text-sm text-navy-400 sm:flex-row sm:items-center sm:justify-between">
        <p>
          <Link to="/" className="font-bold text-white">
            PLAYORA
          </Link>{" "}
          {t("footer.slogan")}
        </p>
        <p className="text-xs">{t("footer.deskripsi")}</p>
      </div>
    </footer>
  );
}
