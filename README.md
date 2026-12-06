# Pregătire concurs — Ofițer consilier juridic (ANP)

Platformă de învățare ca **site static** (HTML + CSS + JavaScript vanilla, fără backend și fără build), publicată prin GitHub Pages. Interfața este în limba română.

Secțiuni (în ordinea din meniu): **Descrierea postului**, **Bibliografie**, **Interviu**, **Grile probă scrisă**, **Sinteză – întrebări deschise**, **Spețe probă scrisă**, **Simulare probă scrisă**. Banca de pregătire include 210 de subiecte: 120 itemi de grilă (110 cu variante A/B/C și 10 fără distractori în documentul-sursă), 84 întrebări deschise și 6 spețe, din 11 concursuri istorice (2021–2025) și trei seturi suplimentare. Descrierea postului organizează cele patru documente ale concursului din decembrie 2026.

## Rulare locală
```
python -m http.server 8000
```
Apoi deschide `http://localhost:8000/`. (Nu merge prin `file://`: browserul blochează `fetch` și verificarea parolei.)

## Activare GitHub Pages
Settings → Pages → *Build and deployment* → Source: *Deploy from a branch* → Branch: `main`, folder `/ (root)` → Save. Site-ul apare la `https://alin-talfes.github.io/cj/`. Toate căile din aplicație sunt relative, deci funcționează în subfolderul `/cj/`.

## Protecția prin parolă — limite
Parola este o **barieră ușoară, pe client**. În cod se află doar hash-ul SHA-256 (nu parola). Totuși:
- fișierele din `docs/`, `data/` și codul rămân accesibile public prin URL direct pe GitHub Pages;
- o parolă numerică scurtă poate fi aflată prin încercări din hash-ul public;
- `noindex` și `robots.txt` descurajează indexarea, dar nu o garantează.

Dacă documentele trebuie cu adevărat protejate, hostează-le într-un repo privat/serviciu cu autentificare reală. Pentru a schimba parola: calculează SHA-256 al noii parole (ex. `printf %s "parola" | sha256sum`) și înlocuiește constanta `HASH` din `assets/js/auth.js`. Sesiunea se păstrează în `localStorage` (`cj_auth`); butonul „Ieșire” o șterge.

## Structura
```
index.html                 ecranul de parolă + cadrul aplicației
assets/css/baza.css        teme + ecran de parolă (singurul CSS încărcat înainte de login)
assets/css/app.css         restul stilurilor (încărcat după login)
assets/js/stocare.js       localStorage: preferințe, date personale, export/import
assets/js/auth.js          parola (hash SHA-256), token de sesiune, încărcarea restului aplicației
assets/js/util.js          normalizare fără diacritice, blocuri, articole, cuprins, evidențiere
assets/js/surse.js         manifest, conversie DOCX (mammoth.js), cache în memorie
assets/js/cititor.js       cititorul (reutilizat pentru bibliografie ȘI pentru Descrierea postului)
assets/js/cautare.js       căutarea globală (index în memorie)
assets/js/bibliografie.js  lista actelor, progres, „Marcajele mele”
assets/js/postul.js        Descrierea postului (JSON + DOCX)
assets/js/sectiuni.js      banca de subiecte, modulele de pregătire și simulatorul
assets/js/router.js        rute pe hash, ultima secțiune vizitată
assets/js/app.js           antet, meniu hamburger, temă, date personale
vendor/mammoth.browser.min.js   conversie DOCX → HTML (local, fără CDN)
docs/*.docx + docs/manifest.json      actele normative (nemodificate)
docs/postul/ + manifest.json          DOCX opțional pentru Descrierea postului
data/*.json                conținutul secțiunilor și banca de subiecte
tools/generate-manifest.py generatorul de manifest
```

## Adăugarea de documente în Bibliografie
1. Pune fișierul `.docx` în `docs/` (prefixează cu numărul de ordine: `13. Lege nouă.docx`).
2. Rulează `python tools/generate-manifest.py`. Scriptul regenerează `docs/manifest.json` și `docs/postul/manifest.json` din conținutul folderelor și păstrează câmpul `descriere` completat manual.
3. Fă commit și push.

Câmpuri din manifest: `id` (`b01`…), `ordine`, `titlu` (curat, fără extensie și fără numărul de ordine), `fisier` (**numele exact**, fără cale; URL-ul se codifică cu `encodeURIComponent`), `parti` (dedus din nume: „Cap. III, V - S2”, „integral” etc., afișat pe card ca să fie clar ce părți intră în bibliografie) și `descriere` (opțional, se completează manual în JSON).

## Descrierea postului — cum adaugi conținut
Sursele sunt două; dacă există ambele, se afișează **întâi JSON-ul, apoi documentul**. Cât timp nu există niciuna, pagina arată „Informațiile vor fi adăugate în curând”.

**A. `data/descrierea-postului.json`** — listă de blocuri (text simplu; HTML-ul este escapat):

| `tip` | câmpuri |
|---|---|
| `titlu` | `text`, `nivel` (2–4, implicit 2) — apare în cuprins |
| `paragraf` | `text` |
| `lista` | `elemente` (listă de texte), `ordonata` (true/false) |
| `tabel` | `antet` (listă), `randuri` (listă de liste) |
| `atentionare` | `text`, `titlu` (opțional), `nivel` (`info` / `avertisment`) |
| `link` | `text`, `url` (https://, mailto:, cale relativă sau #), `descriere` (opțional) |

Exemplu minimal valid:
```json
{
  "versiune": 1,
  "blocuri": [
    { "tip": "titlu", "text": "Atribuții", "nivel": 2 },
    { "tip": "paragraf", "text": "Textul primului paragraf." },
    { "tip": "lista", "ordonata": false, "elemente": ["Prima atribuție", "A doua atribuție"] },
    { "tip": "atentionare", "nivel": "avertisment", "titlu": "Important", "text": "Verifică anunțul oficial." }
  ]
}
```
Dacă JSON-ul este invalid, pagina afișează un mesaj cu fișierul și eroarea (nu eșuează în tăcere).

**B. DOCX în `docs/postul/`** — pune fișierul acolo, rulează `python tools/generate-manifest.py`, apoi commit. Se convertește cu mammoth.js, ca la bibliografie (la mai multe fișiere, fiecare primește un titlu).

Ambele surse folosesc același cititor: cuprins lateral, dimensiune text, mod luminos/întunecat, căutare în pagină, marcaje, notițe, evidențieri și bifa „Parcurs”. Căutarea globală include secțiunea imediat ce are conținut.

## Banca de subiecte și simulatorul

- `data/grile.json`: 120 itemi de grilă; 110 au variantele de răspuns și cheia din barem, iar 10 provin dintr-o grilă de corectare fără distractori și se exersează ca răspuns scurt.
- `data/sinteza.json`: 74 întrebări deschise, cu răspunsurile reproduse din baremele istorice.
- `data/spete.json`: 4 spețe, cu enunț și reperele/baremul disponibil.
- `data/variante.json`: 13 variante/seturi și identificatorii subiectelor în ordinea sursei.

Secțiunile de categorie au căutare după enunț, articol și concurs și țin baremul ascuns până la deschidere. Ruta `#simulare` permite selectarea unei variante istorice, cronometrare de 180 de minute, salvarea locală a răspunsurilor, predare și afișarea rezultatului. Grilele cu cheie sunt corectate automat. Răspunsurile deschise și spețele sunt autoevaluate de candidat prin compararea cu baremul; aplicația nu pretinde că poate nota automat răspunsuri juridice libere.

Varianta BAGR din 13.07.2023 este disponibilă pentru rezolvare, dar punctajele individuale lipsesc din matricea sursă, astfel că nu se calculează o notă finală pentru aceasta. Durata de 180 de minute este setarea simulatorului; verifică anunțul original pentru durata și condițiile fiecărei probe.

**Limită documentară:** banca principală provine din `matrice_subiecte_concurs_cons_juridic.xlsx`; au fost adăugate și seturile din `Subiecte_si_grila_Of_Consilier_Juridic_1.docx` și `Grila_Of_Consilier_Juridic_2.docx`. Transcrierea și o parte din clasificare au fost extrase automat. Răspunsurile sunt istorice și nu au fost validate automat față de legislația actuală. O întrebare anulată în baremul-sursă este marcată și primește punctajul aferent tuturor candidaților.

## Date personale
Marcajele, notițele, evidențierile, progresul („Parcurs”) și ultima poziție de citire sunt în `localStorage`, pe fiecare dispozitiv. **Antet → Date personale** exportă/importă un fișier JSON. Importul **înlocuiește** datele din browser (cere confirmare).

## Decizii luate (cerințe ambigue)
- Manifestul este în `docs/manifest.json`; `fisier` conține acum doar numele fișierului (nu mai are prefixul `docs/`).
- Titlul din manifest nu mai conține numărul de ordine (acesta e în câmpul `ordine`).
- Rutele sunt `#descrierea-postului`, `#bibliografie[/b01]`, `#interviu`, `#grile`, `#sinteza`, `#spete`, `#simulare` și `#cautare?q=…`. Căutarea e un buton separat în antet.
- Cuprinsul se construiește din titlurile DOCX și din rândurile „Titlul/Capitolul/Secțiunea…”; rândurile din cuprinsul intern al DOCX-urilor (cu număr de pagină) sunt omise. Articolele nu intră în cuprins (sunt prea multe): folosește „Mergi la articolul…”.
- Articolele cu indice se introduc ca `5^1`; numerele cu separator de mii (`1.166`) sau fără (`1166`) sunt acceptate.
- Evidențierile pot acoperi mai multe paragrafe; se leagă de poziția textului, deci dacă schimbi conținutul unui DOCX, evidențierile care nu se mai potrivesc sunt ignorate (nu se pierd din export).
- Căutarea globală cere ca toți termenii să apară în același paragraf; „fraza între ghilimele” trebuie să apară exact (fără diacritice/majuscule).
- Textul actelor este afișat exact cum îl produce conversia DOCX; nu se modifică și nu se adaugă conținut juridic.


## Extinderea bazei de subiecte (decembrie 2026)

Au fost confruntate baza CSV și documentele SITE 1, SITE 2 și baremul ULACPP din 28.03.2025 cu banca existentă. Înregistrările duplicate au fost păstrate o singură dată. SITE 2 adaugă 12 întrebări deschise, cu punctajul maxim preluat din barem (9 puncte în total, plus 1 punct din oficiu). Au fost corectate clasificările ca speță pentru subiectele corespunzătoare din variantele din 13.07.2023 și 28.03.2025. Baremurile istorice nu constituie confirmări ale legislației în vigoare.
