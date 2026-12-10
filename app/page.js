import { ui } from "@/components/ui";

export default function Home() {
  return (
    <section>
      <h1 className={ui.h1}>Les coupures à Nouakchott, en direct</h1>
      <p className="mt-4 max-w-xl text-lg text-ink-2">
        Signalez une coupure d'eau ou de courant dans votre quartier. Tout le
        monde la voit tout de suite.
      </p>
    </section>
  );
}
