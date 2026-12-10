"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { ui } from "@/components/ui";

const KIND = {
  electricite: { label: "Électricité", color: "bg-yellow" },
  eau: { label: "Eau", color: "bg-cyan" },
};

const rtf = new Intl.RelativeTimeFormat("fr", { numeric: "auto" });

function timeAgo(date) {
  const minutes = Math.round((new Date(date) - Date.now()) / 60000);
  if (minutes > -1) return "à l'instant";
  if (minutes > -60) return rtf.format(minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (hours > -24) return rtf.format(hours, "hour");
  return rtf.format(Math.round(hours / 24), "day");
}

export default function Reports({ initial }) {
  const [reports, setReports] = useState(initial);
  const [status, setStatus] = useState("");
  const [, tick] = useState(0);

  useEffect(() => {
    const channel = supabase
      .channel("reports")
      .on("postgres_changes", { event: "*", schema: "public", table: "reports" }, (payload) => {
        setReports((list) => {
          if (payload.eventType === "DELETE")
            return list.filter((r) => r.id !== payload.old.id);
          const rest = list.filter((r) => r.id !== payload.new.id);
          return [payload.new, ...rest].sort(
            (a, b) => new Date(b.created_at) - new Date(a.created_at)
          );
        });
      })
      .subscribe((s) => setStatus(s));
    const timer = setInterval(() => tick((n) => n + 1), 30000);
    return () => {
      supabase.removeChannel(channel);
      clearInterval(timer);
    };
  }, []);

  const open = reports.filter((r) => !r.resolved_at);
  const power = open.filter((r) => r.kind === "electricite").length;
  const water = open.length - power;
  const failed = status === "CHANNEL_ERROR" || status === "TIMED_OUT";

  return (
    <section className="mt-4 sm:mt-5" aria-labelledby="active-cuts">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-[1.45fr_1fr_1fr] sm:gap-3">
        <div className="col-span-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 rounded-xl bg-ink px-3.5 py-2.5 text-paper sm:col-span-1 sm:px-4 sm:py-3">
          <h2 id="active-cuts" className={`${ui.h2} flex items-center gap-2.5`}>
            <span className="text-3xl leading-none font-extrabold tracking-[-0.06em] tabular-nums sm:text-4xl">{open.length}</span>{" "}
            <span>coupure{open.length > 1 ? "s" : ""} en cours</span>
          </h2>
          {status === "SUBSCRIBED" && (
            <span className={`${ui.badge} shrink-0 bg-mint`}>
              <span aria-hidden="true" className="size-2 rounded-full bg-success ring-2 ring-success/20" />
              En direct
            </span>
          )}
        </div>
        <p className="flex items-center gap-2.5 rounded-xl border border-edge bg-yellow px-3.5 py-2.5 text-sm font-bold sm:px-4 sm:py-3">
          <span className="text-2xl leading-none font-extrabold tracking-tight tabular-nums sm:text-4xl">{power}</span> d'électricité
        </p>
        <span className="sr-only"> · </span>
        <p className="flex items-center gap-2.5 rounded-xl border border-edge bg-cyan px-3.5 py-2.5 text-sm font-bold sm:px-4 sm:py-3">
          <span className="text-2xl leading-none font-extrabold tracking-tight tabular-nums sm:text-4xl">{water}</span> d'eau
        </p>
      </div>

      {failed && (
        <p className={`${ui.error} mt-4`}>
          Les mises à jour en direct ne marchent pas. Rechargez la page pour voir les
          derniers signalements.
        </p>
      )}

      {open.length === 0 ? (
        <p className="mt-3 rounded-xl border border-dashed border-edge-strong px-4 py-5 text-center text-sm text-ink-2">Aucune coupure signalée en ce moment.</p>
      ) : (
        <ul className="mt-3 grid gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3">
          {open.map((r) => (
            <li key={r.id} className={`${ui.card} relative min-w-0 overflow-hidden py-3 pr-3.5 pl-4.5 sm:p-4 sm:pl-5`}>
              <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-1 ${KIND[r.kind].color}`} />
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                <span className={`${ui.badge} ${KIND[r.kind].color}`}>
                  {KIND[r.kind].label}
                </span>
                <time dateTime={r.created_at} className="text-sm text-ink-3" suppressHydrationWarning>
                  {timeAgo(r.created_at)}
                </time>
              </div>
              <h3 className={`${ui.h3} mt-2.5 wrap-anywhere`}>{r.moughataa}</h3>
              {r.quartier && r.quartier !== "Autre quartier" && (
                <p className="mt-0.5 text-sm font-semibold wrap-anywhere text-ink-3">{r.quartier}</p>
              )}
              {r.note && <p className="mt-2 border-t border-edge pt-2 text-sm leading-relaxed wrap-anywhere text-ink-2">{r.note}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
