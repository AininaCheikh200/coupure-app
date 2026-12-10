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
    <section className="mt-8">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h2 className={ui.h2}>
          {open.length} coupure{open.length > 1 ? "s" : ""} en cours
        </h2>
        <p className="text-sm text-ink-3">
          {power} d'électricité · {water} d'eau
        </p>
        {status === "SUBSCRIBED" && (
          <span className={`${ui.badge} bg-mint`}>
            <span className="mr-1.5 size-2 animate-pulse rounded-full bg-success" />
            En direct
          </span>
        )}
      </div>

      {failed && (
        <p className={`${ui.error} mt-4`}>
          Les mises à jour en direct ne marchent pas. Rechargez la page pour voir les
          derniers signalements.
        </p>
      )}

      {open.length === 0 ? (
        <p className="mt-4 text-ink-3">Aucune coupure signalée en ce moment.</p>
      ) : (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {open.map((r) => (
            <li key={r.id} className={`${ui.card} p-4`}>
              <div className="flex items-center justify-between gap-2">
                <span className={`${ui.badge} ${KIND[r.kind].color}`}>
                  {KIND[r.kind].label}
                </span>
                <span className="text-xs text-ink-3" suppressHydrationWarning>
                  {timeAgo(r.created_at)}
                </span>
              </div>
              <h3 className={`${ui.h3} mt-3`}>{r.moughataa}</h3>
              {r.quartier && r.quartier !== "Autre quartier" && (
                <p className="mt-1 text-sm font-semibold text-ink-3">{r.quartier}</p>
              )}
              {r.note && <p className="mt-2 text-sm text-ink-2">{r.note}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
