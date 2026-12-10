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

export default function ReportPanel() {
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
        <SignedIn email={session.user.email} />
      ) : (
        <SignIn />
      )}
    </div>
  );
}

function SignedIn({ email }) {
  return (
    <p className="text-sm text-ink-3">
      Connecté avec {email} ·{" "}
      <button className="font-semibold text-ink underline" onClick={() => supabase.auth.signOut()}>
        Se déconnecter
      </button>
    </p>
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
