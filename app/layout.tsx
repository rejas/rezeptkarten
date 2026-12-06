import type { ReactNode } from "react";
import { SCHRIFTEN_LINK } from "../src/karte.ts";

export const metadata = { title: "Rezeptkarten" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="de">
      <head>
        <link rel="stylesheet" href={SCHRIFTEN_LINK} />
      </head>
      <body style={{ margin: 0, background: "#FBF6EE", color: "#2B1B10", fontFamily: "'Fira Sans', system-ui, sans-serif" }}>
        {children}
      </body>
    </html>
  );
}
