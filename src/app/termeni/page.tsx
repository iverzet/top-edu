import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Termeni și condiții",
  description: "Termenii de utilizare a site-ului Top Edu.",
};

export default function TermsPage() {
  return <main id="continut" style={{ maxWidth: 780, margin: "0 auto", padding: "48px 20px", lineHeight: 1.7 }}>
    <h1>Termeni și condiții</h1>
    <p>Actualizat la 20 decembrie 2026. Prin utilizarea site-ului top-edu.ro accepți termenii de mai jos.</p>
    <h2>Scopul site-ului</h2>
    <p>Top Edu prezintă informații publice despre școli, resurse pentru părinți și elevi și recomandări de produse educaționale. Conținutul are caracter informativ și orientativ.</p>
    <h2>Exactitatea datelor</h2>
    <p>Datele despre școli provin din surse publice oficiale, indicate în <a href="/metodologie">metodologie</a>. Facem eforturi rezonabile ca informațiile să fie corecte și actuale, dar nu garantăm că sunt complete sau fără erori. Deciziile privind înscrierea la o școală trebuie verificate direct cu școala și cu autoritățile competente.</p>
    <h2>Linkuri către alte site-uri</h2>
    <p>Site-ul poate conține linkuri către site-uri terțe, inclusiv magazine. Unele linkuri pot deveni linkuri de afiliere: dacă cumperi prin ele, putem primi un comision, fără cost suplimentar pentru tine. Nu răspundem pentru conținutul, prețurile sau politicile site-urilor terțe.</p>
    <h2>Proprietate intelectuală</h2>
    <p>Textele și structura Top Edu ne aparțin. Datele publice reproduse rămân ale surselor lor. Poți cita conținutul cu menționarea sursei și link către pagina originală.</p>
    <h2>Utilizare acceptabilă</h2>
    <p>Nu folosi site-ul în mod abuziv: fără acces neautorizat, fără extragere masivă automatizată care afectează funcționarea și fără activități ilegale.</p>
    <h2>Confidențialitate</h2>
    <p>Cum tratăm datele și statisticile opționale este descris în pagina de <a href="/confidentialitate">confidențialitate</a>.</p>
    <h2>Modificări</h2>
    <p>Putem actualiza acești termeni; versiunea publicată aici este cea în vigoare. Pentru întrebări: <a href="mailto:contact@top-edu.ro">contact@top-edu.ro</a>.</p>
  </main>;
}
