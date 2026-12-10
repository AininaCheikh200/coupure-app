"use client";

import { useEffect, useState } from "react";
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

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  if (!open) {
    return (
      <button className={`${ui.button} mt-6`} onClick={() => setOpen(true)}>
        Signaler une coupure
      </button>
    );
  }

  return (
    <div className={`${ui.card} mt-6 max-w-md p-5`}>
      {session ? (
        <SignedIn email={session.user.email} quartiers={quartiers} />
      ) : (
        <SignIn />
      )}
    </div>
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
      <h2 className={ui.h3}>Signaler une coupure</h2>
      <p className="mt-2 text-sm text-ink-3">
        Connecté avec {email} ·{" "}
        <button type="button" className="font-semibold text-ink underline" onClick={() => supabase.auth.signOut()}>
          Se déconnecter
        </button>
      </p>

      <fieldset className="mt-4">
        <legend className={ui.label}>Qu'est-ce qui est coupé ?</legend>
        <div className="mt-1 grid grid-cols-2 gap-2">
          {[
            ["electricite", "Électricité", "bg-yellow"],
            ["eau", "Eau", "bg-cyan"],
          ].map(([value, label, color]) => (
            <label
              key={value}
              className={`${ui.buttonBase} cursor-pointer ${
                kind === value
                  ? `${color} border-edge-strong text-[#111]`
                  : "bg-surface text-ink-3 hover:bg-surface-2"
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
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <label className="block">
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
        <label className="block">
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

      <label className="mt-3 block">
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
        <p className="mt-3 text-sm font-semibold text-success">
          Merci, votre signalement est en ligne.
        </p>
      )}

      <button className={`${ui.button} mt-4`} type="submit" disabled={busy}>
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
      <h2 className={ui.h3}>Connectez-vous pour signaler</h2>
      <p className="mt-2 text-sm text-ink-3">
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

      <div className="mt-4 flex flex-wrap gap-2">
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
