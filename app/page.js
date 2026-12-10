import { ui } from "@/components/ui";
import { supabase } from "@/lib/supabase";
import Reports from "@/components/Reports";
import ReportPanel from "@/components/ReportPanel";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { data, error } = await supabase
    .from("reports")
    .select("id, kind, moughataa, note, created_at, resolved_at")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <>
      <section>
        <h1 className={ui.h1}>Les coupures à Nouakchott, en direct</h1>
        <p className="mt-4 max-w-xl text-lg text-ink-2">
          Signalez une coupure d'eau ou de courant dans votre quartier. Tout le
          monde la voit tout de suite.
        </p>
        <ReportPanel />
      </section>

      {error ? (
        <p className={`${ui.error} mt-8`}>
          Impossible de charger les coupures : {error.message}
        </p>
      ) : (
        <Reports initial={data} />
      )}
    </>
  );
}
