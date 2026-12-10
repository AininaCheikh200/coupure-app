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

export default function Reports({ reports }) {
  const open = reports.filter((r) => !r.resolved_at);
  const power = open.filter((r) => r.kind === "electricite").length;
  const water = open.length - power;

  return (
    <section className="mt-8">
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h2 className={ui.h2}>
          {open.length} coupure{open.length > 1 ? "s" : ""} en cours
        </h2>
        <p className="text-sm text-ink-3">
          {power} d'électricité · {water} d'eau
        </p>
      </div>

      {open.length === 0 ? (
        <p className="mt-4 text-ink-3">
          Aucune coupure signalée en ce moment.
        </p>
      ) : (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {open.map((r) => (
            <li key={r.id} className={`${ui.card} p-4`}>
              <div className="flex items-center justify-between gap-2">
                <span className={`${ui.badge} ${KIND[r.kind].color}`}>
                  {KIND[r.kind].label}
                </span>
                <span className="text-xs text-ink-3">{timeAgo(r.created_at)}</span>
              </div>
              <h3 className={`${ui.h3} mt-3`}>{r.moughataa}</h3>
              {r.note && <p className="mt-2 text-sm text-ink-2">{r.note}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
