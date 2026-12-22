import { Link, useNavigate } from "react-router-dom";
import { TournamentForm } from "@/components/ui/TournamentForm";
import { useCreateSubmission } from "@/hooks/useSubmissions";
import type { SubmissionFormValues } from "@/types/submissions";
import { useBahasa } from "@/app/bahasa";

export function SubmitTournamentPage() {
  const { t } = useBahasa();
  const navigate = useNavigate();
  const kirim = useCreateSubmission();

  function onSubmit(values: SubmissionFormValues) {
    kirim.mutate(values, {
      onSuccess: (hasil) => {
        navigate(`/tournaments/submissions/${hasil.id}`, { replace: true });
      },
    });
  }

  return (
    <section className="playora-container py-6 sm:py-8">
      <div className="mx-auto max-w-3xl">
        <Link
          to="/tournaments/submissions"
          className="text-xs font-semibold uppercase tracking-widest text-navy-600"
        >
          {t("pengajuan.kirim_kembali")}
        </Link>

        <h1 className="mt-3 pl-title">{t("pengajuan.kirim_judul")}</h1>
        <p className="mt-2 text-sm text-muted">{t("pengajuan.kirim_deskripsi")}</p>

        <div className="mt-6">
          <TournamentForm
            labelTombol={t("pengajuan.kirim_tombol")}
            sedangProses={kirim.isPending}
            galat={kirim.error}
            onSubmit={onSubmit}
          />
        </div>
      </div>
    </section>
  );
}
