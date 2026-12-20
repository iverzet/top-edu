import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact",
  description: "Cum ne poți scrie pentru corecții, întrebări sau propuneri despre Top Edu.",
};

export default function ContactPage() {
  return <main id="continut" style={{ maxWidth: 780, margin: "0 auto", padding: "48px 20px", lineHeight: 1.7 }}>
    <h1>Contact</h1>
    <p>Scrie-ne la <a href="mailto:contact@top-edu.ro">contact@top-edu.ro</a>.</p>
    <h2>Pentru ce ne poți scrie</h2>
    <ul>
      <li>Corecții la datele unei școli — te rugăm să incluzi linkul paginii și sursa oficială a corecției.</li>
      <li>Întrebări despre metodologie și sursele folosite.</li>
      <li>Propuneri de resurse pentru părinți și elevi.</li>
      <li>Probleme tehnice pe site.</li>
    </ul>
    <p>Răspundem de obicei în câteva zile lucrătoare. Nu trimite date personale sensibile prin e-mail; pentru școli folosim doar date publice, conform <a href="/metodologie">metodologiei</a>.</p>
  </main>;
}
