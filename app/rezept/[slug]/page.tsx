import { KARTE_BLATT } from "../../../src/karte.ts";
import { link } from "../../_basis.ts";
import { ladeAlle } from "../../_daten.ts";
import { Anpassen } from "../../_komponenten/Anpassen.tsx";
import { Karte } from "../../_komponenten/Karte.tsx";

export const dynamicParams = false;

export function generateStaticParams(): { slug: string }[] {
  return ladeAlle().map(({ slug }) => ({ slug }));
}

export default async function Kartenseite({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const treffer = ladeAlle().find((x) => x.slug === slug);
  if (!treffer) throw new Error(`Rezept nicht gefunden: ${slug}`);
  return (
    <main style={{ width: 794, margin: "0 auto", padding: "16px 0 48px" }}>
      <style>{KARTE_BLATT}</style>
      <p style={{ margin: "0 0 12px" }}>
        <a href={link("/")} style={{ color: "#B4531C" }}>
          ← Alle Rezepte
        </a>
      </p>
      <div style={{ boxShadow: "0 2px 14px rgba(90,58,34,.25)" }}>
        <Karte rezept={treffer.rezept} />
      </div>
      <Anpassen />
    </main>
  );
}
