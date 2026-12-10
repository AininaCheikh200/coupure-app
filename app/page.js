import { ui } from "@/components/ui";
import { supabase } from "@/lib/supabase";
import Reports from "@/components/Reports";
import ReportPanel from "@/components/ReportPanel";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [reports, places] = await Promise.all([
    supabase
      .from("reports")
      .select("id, kind, moughataa, quartier, note, created_at, resolved_at")
      .order("created_at", { ascending: false })
      .limit(100),
    supabase.from("quartiers").select("moughataa, name").order("moughataa").order("id"),
  ]);
  const { data } = reports;
  const error = reports.error || places.error;

  return (
    <>
      <section aria-labelledby="page-title" className="rounded-2xl border border-edge bg-surface p-5 sm:p-7 lg:px-9">
        <div className="min-w-0">
          <h1 id="page-title" className={ui.h1}>Les coupures à Nouakchott, en direct</h1>
          <p className="mt-2.5 text-sm leading-relaxed text-ink-2 sm:mt-3 sm:text-base">
            Signalez une coupure d'eau ou de courant dans votre quartier. Tout le
            monde la voit tout de suite.
          </p>
          <ReportPanel quartiers={places.data ?? []} />
        </div>
      </section>

      {error ? (
        <p className={`${ui.error} mt-4`}>
          Impossible de charger les coupures : {error.message}
        </p>
      ) : (
        <Reports initial={data} />
      )}
    </>
  );
}
