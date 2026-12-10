"use client";

import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { ui } from "@/components/ui";

const AUTH_ERRORS = {
  invalid_credentials: "E-mail ou mot de passe incorrect.",
  user_already_exists: "Un compte existe déjà avec cet e-mail. Cliquez sur « Se connecter ».",
  weak_password: "Le mot de passe doit faire au moins 6 caractères.",
  email_address_invalid: "Cette adresse e-mail n'est pas valide.",
  validation_failed: "Vérifiez l'e-mail et le mot de passe.",
};

function authError(error) {
  return AUTH_ERRORS[error.code] || `Erreur : ${error.message}`;
}

export default function ReportPanel({ quartiers }) {
  const [session, setSession] = useState(null);
  const [open, setOpen] = useState(false);
  const panelRef = useRef(null);

  useEffect(() => {
    if (open) panelRef.current?.focus();
  }, [open]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  if (!open) {
    return (
      <button className={`${ui.button} mt-3.5 sm:mt-4`} onClick={() => setOpen(true)}>
        <span aria-hidden="true" className="relative size-4 rounded-full border border-yellow before:absolute before:inset-x-[3px] before:top-1/2 before:h-px before:-translate-y-1/2 before:bg-yellow after:absolute after:inset-y-[3px] after:left-1/2 after:w-px after:-translate-x-1/2 after:bg-yellow" />
        Signaler une coupure
      </button>
    );
  }

  return (
    <section ref={panelRef} tabIndex={-1} aria-labelledby="report-panel-title" className="mt-4 max-w-lg rounded-xl border border-edge bg-paper p-4 sm:p-5">
      {session ? (
        <SignedIn email={session.user.email} quartiers={quartiers} />
      ) : (
        <SignIn />
      )}
    </section>
  );
}

function reportError(error) {
  if (error.code === "23505")
    return "Vous avez déjà signalé cette coupure ici. Elle est encore en cours.";
  if (error.code === "23503") return "Ce quartier n'existe pas dans cette moughataa.";
  if (error.code === "23514") return "Vérifiez les informations saisies.";
  return `Erreur : ${error.message}`;
}

function SignedIn({ email, quartiers }) {
  const moughataas = [...new Set(quartiers.map((q) => q.moughataa))];
  const [kind, setKind] = useState("electricite");
  const [moughataa, setMoughataa] = useState("");
  const [quartier, setQuartier] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error } = await supabase
      .from("reports")
      .insert({ kind, moughataa, quartier, note: note.trim() || null });
    setBusy(false);
    if (error) return setError(reportError(error));
    setDone(true);
    setNote("");
  }

  return (
    <form onSubmit={submit}>
      <h2 id="report-panel-title" className={ui.h3}>Signaler une coupure</h2>
      <p className="mt-1 text-sm wrap-anywhere text-ink-3">
        Connecté avec {email} ·{" "}
        <button type="button" className="inline-flex min-h-11 items-center font-semibold text-ink underline underline-offset-4" onClick={() => supabase.auth.signOut()}>
          Se déconnecter
        </button>
      </p>

      <fieldset className="mt-3">
        <legend className={ui.label}>Qu'est-ce qui est coupé ?</legend>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {[
            ["electricite", "Électricité", "bg-yellow"],
            ["eau", "Eau", "bg-cyan"],
          ].map(([value, label, color]) => (
            <label
              key={value}
              className={`${ui.buttonBase} cursor-pointer px-2 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus ${
                kind === value
                  ? `${color} border-ink text-ink`
                  : "bg-surface text-ink-2 hover:bg-surface-2"
              }`}
            >
              <input
                type="radio"
                name="kind"
                value={value}
                checked={kind === value}
                onChange={() => setKind(value)}
                className="sr-only"
              />
              <span aria-hidden="true" className={`grid size-4 shrink-0 place-items-center rounded-full border ${kind === value ? "border-ink before:size-2 before:rounded-full before:bg-ink" : "border-ink-3"}`} />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block min-w-0">
          <span className={ui.label}>Moughataa</span>
          <select
            className={`${ui.input} mt-1`}
            required
            value={moughataa}
            onChange={(e) => {
              setMoughataa(e.target.value);
              setQuartier("");
            }}
          >
            <option value="" disabled>Choisissez</option>
            {moughataas.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
        <label className="block min-w-0">
          <span className={ui.label}>Quartier</span>
          <select
            className={`${ui.input} mt-1`}
            required
            disabled={!moughataa}
            value={quartier}
            onChange={(e) => setQuartier(e.target.value)}
          >
            <option value="" disabled>
              {moughataa ? "Choisissez" : "D'abord la moughataa"}
            </option>
            {quartiers
              .filter((q) => q.moughataa === moughataa)
              .map((q) => (
                <option key={q.name}>{q.name}</option>
              ))}
          </select>
        </label>
      </div>

      <label className="mt-4 block">
        <span className={ui.label}>Précision (facultatif, 140 caractères max)</span>
        <input
          className={`${ui.input} mt-1`}
          maxLength={140}
          placeholder="Ex. : plus de courant depuis 10 h, rue du marché"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </label>

      {error && <p className={`${ui.error} mt-3`}>{error}</p>}
      {done && !error && (
        <p className="mt-3 text-sm font-semibold text-success" role="status">
          Merci, votre signalement est en ligne.
        </p>
      )}

      <button className={`${ui.button} mt-4 w-full sm:w-auto`} type="submit" disabled={busy}>
        {busy ? "Envoi…" : "Envoyer le signalement"}
      </button>
    </form>
  );
}

function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(mode) {
    setBusy(true);
    setError("");
    const credentials = { email: email.trim(), password };
    const { error } =
      mode === "signup"
        ? await supabase.auth.signUp(credentials)
        : await supabase.auth.signInWithPassword(credentials);
    if (error) setError(authError(error));
    setBusy(false);
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit("signin");
      }}
    >
      <h2 id="report-panel-title" className={ui.h3}>Connectez-vous pour signaler</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-3">
        Un compte évite les faux signalements. Pas d'e-mail de confirmation.
      </p>

      <label className="mt-4 block">
        <span className={ui.label}>E-mail</span>
        <input
          className={`${ui.input} mt-1`}
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>
      <label className="mt-3 block">
        <span className={ui.label}>Mot de passe (6 caractères minimum)</span>
        <input
          className={`${ui.input} mt-1`}
          type="password"
          required
          minLength={6}
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>

      {error && <p className={`${ui.error} mt-3`}>{error}</p>}

      <div className="mt-4 grid gap-2 min-[380px]:grid-cols-2">
        <button className={ui.button} type="submit" disabled={busy}>
          Se connecter
        </button>
        <button
          className={ui.buttonSecondary}
          type="button"
          disabled={busy}
          onClick={(e) => {
            if (e.currentTarget.form.reportValidity()) submit("signup");
          }}
        >
          Créer un compte
        </button>
      </div>
    </form>
  );
}
