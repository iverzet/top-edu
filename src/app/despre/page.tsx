import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Despre Top Edu",
  description: "Ce este Top Edu și cum ajută părinții și elevii să aleagă informat școala.",
};

export default function AboutPage() {
  return <main id="continut" style={{ maxWidth: 780, margin: "0 auto", padding: "48px 20px", lineHeight: 1.7 }}>
    <h1>Despre Top Edu</h1>
    <p>Top Edu este un proiect independent de transparență în educație. Adunăm într-un singur loc informații publice despre școli din România — profil, rezultate, dotări și sursele oficiale din care provin — ca părinții și elevii să poată compara și alege informat.</p>
    <h2>Cum lucrăm</h2>
    <p>Datele provin din surse publice oficiale, menționate pe fiecare pagină și detaliate în <a href="/metodologie">metodologie</a>. Nu inventăm cifre: unde o informație lipsește sau nu poate fi verificată, spunem asta explicit.</p>
    <h2>Ce nu suntem</h2>
    <p>Top Edu nu este o instituție publică și nu reprezintă Ministerul Educației sau vreo școală. Clasamentele și comparațiile sunt orientative și nu înlocuiesc vizita la școală și discuția directă cu aceasta.</p>
    <h2>Contact</h2>
    <p>Pentru corecții, întrebări sau propuneri, scrie-ne la <a href="mailto:contact@top-edu.ro">contact@top-edu.ro</a> sau vezi pagina de <a href="/contact">contact</a>.</p>
  </main>;
}
