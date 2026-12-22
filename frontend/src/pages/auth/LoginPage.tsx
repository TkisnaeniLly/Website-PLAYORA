import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Field } from "@/components/ui/Field";
import { PlayoraLogo } from "@/components/brand/PlayoraLogo";
import { useAuth, useLogin } from "@/hooks/useAuth";
import { extractApiError } from "@/lib/api";
import { tujuanSetelahMasuk } from "@/lib/authRedirect";

interface StateLogin {
  from?: string;
}

import { useBahasa } from "@/app/bahasa";

export function LoginPage() {
  const { t } = useBahasa();
  const navigate = useNavigate();
  const lokasi = useLocation();
  const { data: penggunaAktif } = useAuth();
  const masuk = useLogin();
  const [email, setEmail] = useState("");
  const [sandi, setSandi] = useState("");

  const dari = (lokasi.state as StateLogin | null)?.from ?? null;
  const galat = masuk.error ? extractApiError(masuk.error) : null;

  // Sudah punya sesi aktif: administrator langsung ke panel admin, pengguna
  // biasa kembali ke halaman tujuannya. Form masuk tidak perlu ditampilkan.
  if (penggunaAktif) {
    return <Navigate to={tujuanSetelahMasuk(penggunaAktif, dari)} replace />;
  }

  function kirim(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    masuk.mutate(
      { email, password: sandi },
      {
        onSuccess: (pengguna) =>
          navigate(tujuanSetelahMasuk(pengguna, dari), { replace: true }),
      },
    );
  }

  return (
    <section className="playora-container flex min-h-[70vh] items-center py-10 sm:py-14">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 text-center">
          <PlayoraLogo className="mx-auto h-10 sm:h-11" />
          <h1 className="pl-title mt-4">{t("auth.masuk_judul")}</h1>
          <p className="mt-2 text-sm text-navy-400">{t("auth.masuk_deskripsi")}</p>
        </div>

        <form
          onSubmit={kirim}
          className="space-y-5 rounded-[var(--radius-card)] border border-line bg-gradient-to-br from-[#171a34] to-[#111528] p-6 shadow-2xl"
          noValidate
        >
          {galat ? (
            <div
              role="alert"
              data-testid="form-error"
              className="rounded-[var(--radius-control)] border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger"
            >
              {galat.message}
            </div>
          ) : null}

          <Field
            label={t("auth.email")}
            type="email"
            name="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t("auth.email_placeholder")}
          />

          <Field
            label={t("auth.sandi")}
            type="password"
            name="password"
            autoComplete="current-password"
            required
            value={sandi}
            onChange={(e) => setSandi(e.target.value)}
            placeholder="••••••••"
            tampilkanSandi
          />

          <button type="submit" disabled={masuk.isPending} className="pl-btn w-full">
            {masuk.isPending ? t("auth.memproses") : t("auth.masuk")}
          </button>

          <p className="text-center text-sm text-navy-400">
            {t("auth.belum_punya")}{" "}
            <Link to="/register" className="font-semibold text-accent-pink hover:underline">
              {t("auth.daftar_di_sini")}
            </Link>
          </p>
        </form>
      </div>
    </section>
  );
}
