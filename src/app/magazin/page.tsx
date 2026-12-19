import Store from "./Store"
import "./shop.css"
export const metadata={title:"Magazin Top Edu",description:"Laptopuri pentru studiu, accesorii, produse pentru casă și timp liber.",alternates:{canonical:"https://www.top-edu.ro/magazin"}}
export default function Page(){return <main className="shop-page edu"><nav className="sh-head"><a href="/">← Top Edu</a><a href="/resurse">Ghiduri de cumpărare</a></nav>
 <div className="sh-hero"><h1>Magazin Top Edu</h1><p>Laptopuri pentru studiu, accesorii, produse pentru casă și timp liber.</p></div>
 <Store site="edu"/>
 <div className="sh-foot">Comanda, plata și livrarea se fac la comerciant. Linkurile directe din acest catalog nu sunt afiliate. Ilustrațiile indică tipul produsului. <a href="/">Înapoi la Top Edu</a></div></main>}