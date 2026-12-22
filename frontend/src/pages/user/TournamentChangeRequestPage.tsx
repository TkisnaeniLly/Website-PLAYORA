import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { useChangeRequests, useCreateChangeRequest } from "@/hooks/useChangeRequests";
import { extractApiError } from "@/lib/api";
import {
  LABEL_STATUS_PERUBAHAN,
  WARNA_STATUS_PERUBAHAN,
  ringkasPerubahan,
} from "@/lib/change";
import type { ChangeRequestInput } from "@/types/change";

const AWAL = {
  title: "",
  organizerName: "",
  description: "",
  startDate: "",
  endDate: "",
  registrationDeadline: "",
  registrationUrl: "",
  contact: "",
  format: "",
  teamCount: "",
  registrationMethod: "",
  prizePool: "",
  requirements: "",
  message: "",
};

import { useBahasa } from "@/app/bahasa";

export function TournamentChangeRequestPage() {
  const { t } = useBahasa();
  const { id } = useParams<{ id: string }>();
  const riwayat = useChangeRequests(id);
  const ajukan = useCreateChangeRequest(id ?? "");

  const [form, setForm] = useState(AWAL);

  const items = riwayat.data ?? [];
  const menunggu = items.some((item) => item.status === "PENDING");
  const galat = ajukan.error ? extractApiError(ajukan.error) : null;

  function ubah(nama: keyof typeof AWAL, nilai: string) {
    setForm((sebelumnya) => ({ ...sebelumnya, [nama]: nilai }));
  }

  function kirim(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const payload: ChangeRequestInput = { message: form.message.trim() };

    if (form.title.trim()) payload.title = form.title.trim();
    if (form.organizerName.trim()) payload.organizerName = form.organizerName.trim();
    if (form.description.trim()) payload.description = form.description.trim();
    if (form.startDate) payload.startDate = new Date(form.startDate).toISOString();
    if (form.endDate) payload.endDate = new Date(form.endDate).toISOString();
    if (form.registrationDeadline)
      payload.registrationDeadline = new Date(form.registrationDeadline).toISOString();
    if (form.registrationUrl.trim()) payload.registrationUrl = form.registrationUrl.trim();
    if (form.contact.trim()) payload.contact = form.contact.trim();
    if (form.format.trim()) payload.format = form.format.trim();
    if (form.teamCount.trim()) payload.teamCount = Number(form.teamCount);
    if (form.registrationMethod.trim())
      payload.registrationMethod = form.registrationMethod.trim();
    if (form.prizePool.trim()) payload.prizePool = form.prizePool.trim();
    if (form.requirements.trim()) payload.requirements = form.requirements.trim();

    ajukan.mutate(payload, { onSuccess: () => setForm(AWAL) });
  }

  return (
    <section className="playora-container py-6 sm:py-8" data-testid="halaman-perubahan-turnamen">
      <Link to="/tournaments/submissions" className="pl-link">
        {t("perubahan.kembali")}
      </Link>

      <header className="mt-3">
        <span className="pl-eyebrow">{t("perubahan.eyebrow")}</span>
        <h1 className="pl-title mt-3">{t("perubahan.judul")}</h1>
        <p className="mt-2 max-w-2xl text-sm text-navy-400">
          {t("perubahan.deskripsi")}
        </p>
      </header>

      {menunggu ? (
        <p
          data-testid="menunggu-tinjauan"
          className="mt-4 rounded-[var(--radius-control)] border border-warning/40 bg-warning/10 px-4 py-3 text-sm text-warning"
        >
          {t("perubahan.menunggu")}
        </p>
      ) : null}

      <form
        onSubmit={kirim}
        data-testid="form-perubahan"
        className="mt-5 space-y-4 rounded-[var(--radius-card)] border border-line bg-gradient-to-br from-[#171a34] to-[#111528] p-5"
      >
        <h2 className="text-base font-bold text-white">{t("perubahan.info_judul")}</h2>
        <p className="text-xs text-navy-400">
          {t("perubahan.info_deskripsi")}
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1.5">
            <span className="block text-sm font-medium text-navy-200">{t("perubahan.f_judul")}</span>
            <input
              value={form.title}
              onChange={(e) => ubah("title", e.target.value)}
              className="pl-input"
              placeholder={t("perubahan.f_judul_placeholder")}
            />
          </label>

          <label className="space-y-1.5">
            <span className="block text-sm font-medium text-navy-200">{t("perubahan.f_penyelenggara")}</span>
            <input
              value={form.organizerName}
              onChange={(e) => ubah("organizerName", e.target.value)}
              className="pl-input"
              placeholder={t("perubahan.f_penyelenggara_placeholder")}
            />
          </label>

          <label className="space-y-1.5">
            <span className="block text-sm font-medium text-navy-200">{t("perubahan.f_mulai")}</span>
            <input
              type="date"
              value={form.startDate}
              onChange={(e) => ubah("startDate", e.target.value)}
              className="pl-input"
            />
          </label>

          <label className="space-y-1.5">
            <span className="block text-sm font-medium text-navy-200">{t("perubahan.f_selesai")}</span>
            <input
              type="date"
              value={form.endDate}
              onChange={(e) => ubah("endDate", e.target.value)}
              className="pl-input"
            />
          </label>

          <label className="space-y-1.5">
            <span className="block text-sm font-medium text-navy-200">{t("perubahan.f_batas")}</span>
            <input
              type="date"
              value={form.registrationDeadline}
              onChange={(e) => ubah("registrationDeadline", e.target.value)}
              className="pl-input"
            />
          </label>

          <label className="space-y-1.5">
            <span className="block text-sm font-medium text-navy-200">{t("perubahan.f_tim")}</span>
            <input
              type="number"
              min={2}
              max={512}
              value={form.teamCount}
              onChange={(e) => ubah("teamCount", e.target.value)}
              className="pl-input"
              placeholder={t("perubahan.f_tim_placeholder")}
            />
          </label>

          <label className="space-y-1.5">
            <span className="block text-sm font-medium text-navy-200">URL pendaftaran</span>
            <input
              value={form.registrationUrl}
              onChange={(e) => ubah("registrationUrl", e.target.value)}
              className="pl-input"
              placeholder="https://…"
            />
          </label>

          <label className="space-y-1.5">
            <span className="block text-sm font-medium text-navy-200">{t("perubahan.f_kontak")}</span>
            <input
              value={form.contact}
              onChange={(e) => ubah("contact", e.target.value)}
              className="pl-input"
              placeholder={t("perubahan.f_kontak_placeholder")}
            />
          </label>

          <label className="space-y-1.5">
            <span className="block text-sm font-medium text-navy-200">{t("perubahan.f_format")}</span>
            <input
              value={form.format}
              onChange={(e) => ubah("format", e.target.value)}
              className="pl-input"
              placeholder={t("perubahan.f_format_placeholder")}
            />
          </label>

          <label className="space-y-1.5">
            <span className="block text-sm font-medium text-navy-200">{t("perubahan.f_metode")}</span>
            <input
              value={form.registrationMethod}
              onChange={(e) => ubah("registrationMethod", e.target.value)}
              className="pl-input"
              placeholder={t("perubahan.f_metode_placeholder")}
            />
          </label>

          <label className="space-y-1.5">
            <span className="block text-sm font-medium text-navy-200">{t("perubahan.f_hadiah")}</span>
            <input
              value={form.prizePool}
              onChange={(e) => ubah("prizePool", e.target.value)}
              className="pl-input"
              placeholder={t("perubahan.f_hadiah_placeholder")}
            />
          </label>
        </div>

        <label className="block space-y-1.5">
          <span className="block text-sm font-medium text-navy-200">{t("perubahan.f_deskripsi")}</span>
          <textarea
            value={form.description}
            onChange={(e) => ubah("description", e.target.value)}
            rows={3}
            className="pl-input"
            placeholder={t("perubahan.f_deskripsi_placeholder")}
          />
        </label>

        <label className="block space-y-1.5">
          <span className="block text-sm font-medium text-navy-200">{t("perubahan.f_syarat")}</span>
          <textarea
            value={form.requirements}
            onChange={(e) => ubah("requirements", e.target.value)}
            rows={2}
            className="pl-input"
            placeholder={t("perubahan.f_syarat_placeholder")}
          />
        </label>

        <label className="block space-y-1.5">
          <span className="block text-sm font-medium text-navy-200">
            {t("perubahan.alasan")} <span className="text-danger">*</span>
          </span>
          <textarea
            value={form.message}
            onChange={(e) => ubah("message", e.target.value)}
            rows={3}
            required
            minLength={10}
            className="pl-input"
            placeholder={t("perubahan.alasan_placeholder")}
          />
        </label>

        {galat ? (
          <p role="alert" className="text-sm font-medium text-danger">
            {galat.message}
            {galat.details.length > 0 ? ` — ${galat.details[0]?.message}` : ""}
          </p>
        ) : null}

        {ajukan.isSuccess ? (
          <p className="text-sm font-medium text-success">
            {t("perubahan.terkirim")}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={ajukan.isPending || menunggu}
          data-testid="kirim-perubahan"
          className="pl-btn"
        >
          {ajukan.isPending ? t("form.mengirim") : t("perubahan.kirim")}
        </button>
      </form>

      <section className="mt-8">
        <h2 className="pl-section-title">{t("perubahan.riwayat")}</h2>

        <div className="mt-3 space-y-2">
          {riwayat.isPending ? (
            <div data-testid="loading-state" className="h-24 animate-pulse rounded-[var(--radius-card)] bg-[#1d1b36]" />
          ) : riwayat.isError ? (
            <ErrorState
              pesan={riwayat.error ? extractApiError(riwayat.error).message : t("umum.gagal")}
              onRetry={() => void riwayat.refetch()}
            />
          ) : items.length === 0 ? (
            <EmptyState judul={t("perubahan.kosong_judul")} deskripsi={t("perubahan.kosong_deskripsi")} />
          ) : (
            items.map((item) => (
              <article
                key={item.id}
                data-testid="riwayat-perubahan"
                className="rounded-[var(--radius-card)] border border-line bg-[#111528] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-navy-400">
                    {new Date(item.createdAt).toLocaleString("id-ID")}
                  </p>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${WARNA_STATUS_PERUBAHAN[item.status]}`}
                  >
                    {LABEL_STATUS_PERUBAHAN[item.status]}
                  </span>
                </div>

                <p className="mt-2 text-sm text-navy-200">{item.message}</p>

                <ul className="mt-2 space-y-0.5 text-xs text-navy-400">
                  {ringkasPerubahan(item.payload as Record<string, unknown>).map((baris) => (
                    <li key={baris}>• {baris}</li>
                  ))}
                </ul>

                {item.adminNote ? (
                  <p className="mt-2 text-xs text-warning">{t("perubahan.catatan_admin", { catatan: item.adminNote ?? "" })}</p>
                ) : null}
              </article>
            ))
          )}
        </div>
      </section>
    </section>
  );
}
