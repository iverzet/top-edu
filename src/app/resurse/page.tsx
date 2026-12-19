import Link from "next/link";
import type { Metadata } from "next";

const title = "Resurse pentru părinți";
const description = "Cum alegi un ghiozdan, un laptop pentru teme și cărți potrivite nivelului de lectură al copilului.";
export const metadata: Metadata = {
  title, description, alternates: { canonical: "/resurse" },
  openGraph: { title, description, url: "/resurse" },
};

export default function Resources() {
  return <main><article className="text-page">
    <Link href="/" className="brand"><span>top</span>edu</Link>
    <p className="kicker">Ghid practic · Pregătirea pentru școală</p>
    <p><Link className="primary-button" href="/magazin">Intră în magazin →</Link></p><h1>{title}</h1>
    <p className="lead">Începeți cu lista primită de la școală. Puneți pe masă lucrurile rămase de anul trecut și alegeți împreună ce mai poate fi folosit.</p>
    <section>
      <h2>Ghiozdanul potrivit pentru o zi obișnuită</h2>
      <p className="lead">Luați la probă cel mai mare caiet, penarul și sticla cu apă. Verificați dacă fermoarul se închide fără să îndoaie colțurile și dacă elevul ajunge singur la buzunarul lateral. Pentru un drum cu autobuzul, încercați și cum se ține de mâner.</p>
      <p>Un compartiment separat ajută când pachetul de prânz merge în același ghiozdan cu manualele. Cântăriți ghiozdanul gol înainte să alegeți un model cu multe accesorii.</p>
    </section>
    <hr />
    <section>
      <h2>Este nevoie de un laptop nou pentru teme?</h2>
      <p className="lead">Faceți o probă de zece minute pe calculatorul pe care îl aveți. Deschideți platforma școlii, editați un document, salvați-l ca PDF și încărcați-l. Dacă totul merge, puteți amâna achiziția.</p>
      <p>Dacă doi copii au cursuri simultan, verificați mai întâi dacă școala poate împrumuta un dispozitiv. La cumpărare, cereți lista aplicațiilor folosite la clasă și verificați dacă sistemul de operare este inclus. Adăugați licența la buget dacă e necesară.</p>
    </section>
    <hr />
    <section>
      <h2>Cărți pe care copilul le va deschide din nou</h2>
      <p className="lead">Împrumutați de la bibliotecă două cărți pe aceeași temă, una ilustrată și una cu capitole scurte. După primele pagini, întrebați ce personaj ar vrea să urmărească mai departe.</p>
      <p>Pentru lectura obligatorie verificați cu profesorul dacă este nevoie de textul integral. Două ediții cu aceeași copertă pot avea traduceri sau adaptări diferite.</p>
    </section>
    <p><small>Recomandările sunt adresate părinților. Ele nu influențează profilurile școlilor sau ordinea rezultatelor din director.</small></p>
    <Link className="primary-button" href="/">Înapoi la școli</Link>
  </article></main>;
}
