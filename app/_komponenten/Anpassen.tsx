"use client";
import { useEffect } from "react";
import { FIT_JS } from "../../src/karte.ts";

/** Passt die Schriftgröße der Karte an die Seite an (wie im PDF), sobald die Schriften geladen sind. */
export function Anpassen(): null {
  useEffect(() => {
    let aktiv = true;
    const anpassen = () => {
      if (aktiv) new Function(FIT_JS)();
    };
    anpassen();
    void document.fonts.ready.then(anpassen);
    return () => {
      aktiv = false;
    };
  }, []);
  return null;
}
