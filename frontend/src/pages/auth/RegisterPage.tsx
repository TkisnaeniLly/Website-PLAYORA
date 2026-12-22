import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Field } from "@/components/ui/Field";
import { PlayoraLogo } from "@/components/brand/PlayoraLogo";
import { useRegister } from "@/hooks/useAuth";
import { extractApiError } from "@/lib/api";

import { useBahasa } from "@/app/bahasa";

export function RegisterPage() {
  const { t } = useBahasa();
  const navigate = useNavigate();
  const daftar = useRegister();
  const [nama, setNama] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [sandi, setSandi] = useState("");

  const galat = daftar.error ? extractApiError(daftar.error) : null;

  const galatField = (namaField: string): string | undefined =>
    galat?.details.find((d) => d.field === namaField)?.message;

  function kirim(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    daftar.mutate(
      { name: nama, username, email, password: sandi },
      { onSuccess: () => navigate("/", { replace: true }) },
    );
  }

  return (
    <section className="playora-container flex min-h-[70vh] items-center py-10 sm:py-14">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 text-center">
          <PlayoraLogo className="mx-auto h-10 sm:h-11" />
          <h1 className="pl-title mt-4">{t("auth.daftar_judul")}</h1>
          <p className="mt-2 text-sm text-navy-400">{t("auth.daftar_deskripsi")}</p>
        </div>

        <form
          onSubmit={kirim}
          className="mt-6 space-y-5 rounded-[var(--radius-card)] border border-line bg-gradient-to-br from-[#171a34] to-[#111528] p-6 shadow-2xl"
          noValidate
        >
          {galat ? (
            <div
              role="alert"
              data-testid="form-error"
              className="rounded-[var(--radius-control)] border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger"
            >
              {galat.message}
            </div>
          ) : null}

          <Field
            label={t("auth.nama_lengkap")}
            name="name"
            autoComplete="name"
            required
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            galat={galatField("name")}
            placeholder={t("auth.nama_placeholder")}
          />

          <Field
            label={t("auth.username")}
            name="username"
            autoComplete="username"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            galat={galatField("username")}
            petunjuk={t("auth.username_petunjuk")}
            placeholder={t("auth.username_placeholder")}
          />

          <Field
            label={t("auth.email")}
            type="email"
            name="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            galat={galatField("email")}
            placeholder={t("auth.email_placeholder")}
          />

          <Field
            label={t("auth.sandi")}
            type="password"
            name="password"
            autoComplete="new-password"
            required
            value={sandi}
            onChange={(e) => setSandi(e.target.value)}
            galat={galatField("password")}
            petunjuk={t("auth.sandi_petunjuk")}
            placeholder="••••••••"
            tampilkanSandi
          />

          <button
            type="submit"
            disabled={daftar.isPending}
            className="pl-btn w-full"
          >
            {daftar.isPending ? t("auth.memproses") : t("auth.daftar")}
          </button>

          <p className="text-center text-sm text-muted">
            {t("auth.sudah_punya")}{" "}
            <Link to="/login" className="font-semibold text-accent-pink hover:underline">
              {t("auth.masuk_di_sini")}
            </Link>
          </p>
        </form>
      </div>
    </section>
  );
}
