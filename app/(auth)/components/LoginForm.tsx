"use client";

import { useId, useState } from "react";

export type LoginValues = { name: string; password: string };

type Props = {
  isSubmitting: boolean;
  error: string;
  onSubmit: (values: LoginValues) => void;
};

type FieldErrors = Partial<Record<keyof LoginValues, string>>;

const REQUIRED_MSG = "Bu alan zorunludur";

const inputClass = (hasError: boolean) =>
  `block w-full h-11 rounded-lg border bg-white px-3 text-sm text-gray-900 placeholder:text-gray-400 transition focus:outline-none focus:ring-2 ${
    hasError
      ? "border-red-400 focus:border-red-500 focus:ring-red-200"
      : "border-gray-300 focus:border-brand-primary-50 focus:ring-brand-primary-50/30"
  }`;

export default function LoginForm({ isSubmitting, error, onSubmit }: Props) {
  const id = useId();
  const [values, setValues] = useState<LoginValues>({ name: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [showPassword, setShowPassword] = useState(false);

  const update = (key: keyof LoginValues) =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value;
      setValues((prev) => ({ ...prev, [key]: value }));
      if (fieldErrors[key]) setFieldErrors((prev) => ({ ...prev, [key]: "" }));
    };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Read from the form too: browser autofill doesn't always fire onChange.
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? values.name).trim();
    const password = String(form.get("password") ?? values.password);

    const errors: FieldErrors = {};
    if (!name) errors.name = REQUIRED_MSG;
    if (!password) errors.password = REQUIRED_MSG;
    setFieldErrors(errors);
    if (errors.name || errors.password) return;

    onSubmit({ name, password });
  };

  const nameId = `${id}-name`;
  const passwordId = `${id}-password`;

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label
          htmlFor={nameId}
          className="mb-1.5 block text-sm font-medium text-gray-700"
        >
          Kullanıcı adı, e-posta veya TC kimlik no
        </label>
        <input
          id={nameId}
          name="name"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          value={values.name}
          onChange={update("name")}
          aria-invalid={Boolean(fieldErrors.name)}
          aria-describedby={fieldErrors.name ? `${nameId}-error` : undefined}
          className={inputClass(Boolean(fieldErrors.name))}
        />
        {fieldErrors.name ? (
          <p id={`${nameId}-error`} className="mt-1 text-xs text-red-600">
            {fieldErrors.name}
          </p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor={passwordId}
          className="mb-1.5 block text-sm font-medium text-gray-700"
        >
          Parola
        </label>
        <div className="relative">
          <input
            id={passwordId}
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            maxLength={40}
            value={values.password}
            onChange={update("password")}
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={
              fieldErrors.password ? `${passwordId}-error` : undefined
            }
            className={`${inputClass(Boolean(fieldErrors.password))} pr-11`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Parolayı gizle" : "Parolayı göster"}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-gray-500 hover:text-gray-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50/40"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {showPassword ? (
                <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.1A9.8 9.8 0 0 1 12 5c5 0 9 4.5 10 7a12.6 12.6 0 0 1-3.2 4.3M6.6 6.6A12.7 12.7 0 0 0 2 12c1 2.5 5 7 10 7a9.9 9.9 0 0 0 4.4-1" />
              ) : (
                <>
                  <path d="M2 12c1-2.5 5-7 10-7s9 4.5 10 7c-1 2.5-5 7-10 7S3 14.5 2 12Z" />
                  <circle cx="12" cy="12" r="3" />
                </>
              )}
            </svg>
          </button>
        </div>
        {fieldErrors.password ? (
          <p id={`${passwordId}-error`} className="mt-1 text-xs text-red-600">
            {fieldErrors.password}
          </p>
        ) : null}
      </div>

      <div aria-live="assertive">
        {error ? (
          <div
            role="alert"
            className="flex gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
          >
            <svg
              viewBox="0 0 24 24"
              className="mt-0.5 h-4 w-4 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v5M12 16h.01" />
            </svg>
            <span>{error}</span>
          </div>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-secondary-300 text-sm font-semibold text-brand-primary-200 shadow-sm transition hover:bg-brand-secondary-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary-300 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-80"
      >
        {isSubmitting ? (
          <>
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 animate-spin"
              fill="none"
              aria-hidden="true"
            >
              <circle
                cx="12"
                cy="12"
                r="9"
                stroke="currentColor"
                strokeOpacity="0.3"
                strokeWidth="3"
              />
              <path
                d="M21 12a9 9 0 0 0-9-9"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
            Giriş yapılıyor…
          </>
        ) : (
          "Giriş Yap"
        )}
      </button>

      <p className="text-center text-xs text-gray-500">
        Parolanızı mı unuttunuz? Kurum yöneticinizle iletişime geçin.
      </p>
    </form>
  );
}
