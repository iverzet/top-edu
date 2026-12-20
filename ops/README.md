# Operarea celor trei vitrine

GitHub Actions rulează zilnic la 04:23 UTC, pe un runner Linux standard din acest proiect public. Nu necesită acces la laptop. Examinarea manuală se face din Actions → Daily public site checks. La eroare verifică pasul roșu și notificările GitHub. Starea ultimei verificări reușite se află în health.json pe ramura public-data.

- Monitorizarea verifică paginile principale, magazinele, robots.txt și structura sitemapurilor. Compară și identificatorii de rută din catalogul LaCePreț cu Supabase.
- Ramura public-data păstrează exclusiv date publice. Nu include secrete, formulare, adrese de utilizatori sau exporturi din bazele private. Nu folosi această ramură pentru a publica o aplicație.
- PS_AUTH se păstrează exclusiv în mediul profitshare, restricționat la ramura main. Nu afișa secretul în jurnale. Nu acorda acces de scriere unor persoane care nu trebuie să aibă acces la această integrare. Nu rula cod din PR-uri în acest mediu.
- Verificările comerciale acceptă URL-uri identice, un singur magazin și prețuri pozitive cu TVA, din ultimele 24 de ore. Nu raportează comisioane și nu emit linkuri afiliate. Un feed indisponibil nu demonstrează refuzul comerciantului.
- Magazinul folosește catalogul static dacă raportul lipsește sau a expirat. Pentru restaurare compară fișierele cu versiunile Git și validează ID-urile înainte de import. Nu restaura prețuri expirate sau informații de afiliere retrase.
- Nu sunt activate plăți sau servicii AI. Dacă verificarea zilnică este dezactivată, se poate reactiva din Actions.
