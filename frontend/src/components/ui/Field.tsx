import type { InputHTMLAttributes } from "react";
import { useId, useState } from "react";

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  petunjuk?: string;
  galat?: string;
  tampilkanSandi?: boolean;
}

const IKON_MATA = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
    className="h-[18px] w-[18px]"
  >
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const IKON_MATA_TERTUTUP = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
    className="h-[18px] w-[18px]"
  >
    <path d="M9.9 5.2A9.6 9.6 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.1 4.1" />
    <path d="M6.6 6.6A17.5 17.5 0 0 0 2 12s3.6 7 10 7a9.7 9.7 0 0 0 4.4-1" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    <path d="M2 2l20 20" />
  </svg>
);

export function Field({
  label,
  petunjuk,
  galat,
  tampilkanSandi = false,
  id,
  type,
  ...props
}: FieldProps) {
  const idOtomatis = useId();
  const idInput = id ?? idOtomatis;
  const idPetunjuk = `${idInput}-petunjuk`;
  const [sandiTerlihat, setSandiTerlihat] = useState(false);

  const bisaTukarSandi = tampilkanSandi && type === "password";
  const tipeInput = bisaTukarSandi && sandiTerlihat ? "text" : type;

  const input = (
    <input
      id={idInput}
      type={tipeInput}
      aria-invalid={galat ? true : undefined}
      aria-describedby={petunjuk ? idPetunjuk : undefined}
      className={[
        "pl-input",
        bisaTukarSandi ? "pr-11" : "",
        galat ? "border-danger focus:border-danger" : "",
      ].join(" ")}
      {...props}
    />
  );

  return (
    <div className="space-y-1.5">
      <label htmlFor={idInput} className="block text-sm font-medium text-navy-200">
        {label}
      </label>

      {bisaTukarSandi ? (
        <div className="relative">
          {input}
          <button
            type="button"
            aria-label={
              sandiTerlihat ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
            }
            aria-pressed={sandiTerlihat}
            aria-controls={idInput}
            onClick={() => setSandiTerlihat((sebelumnya) => !sebelumnya)}
            className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-[var(--radius-control)] text-navy-400 transition-colors hover:text-navy-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
          >
            {sandiTerlihat ? IKON_MATA_TERTUTUP : IKON_MATA}
          </button>
        </div>
      ) : (
        input
      )}

      {petunjuk && !galat ? (
        <p id={idPetunjuk} className="text-xs text-navy-400">
          {petunjuk}
        </p>
      ) : null}

      {galat ? (
        <p className="text-xs font-medium text-danger" role="alert">
          {galat}
        </p>
      ) : null}
    </div>
  );
}
