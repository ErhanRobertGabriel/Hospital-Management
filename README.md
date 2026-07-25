# Hospital Management

Proiect de licență — aplicație web pentru managementul pacienților și resurselor unui spital, cu suport de inteligență artificială.

---

## Despre proiect

Am dezvoltat această aplicație pentru a rezolva o problemă reală din spitale: gestionarea fragmentată a datelor despre pacienți, internări și resurse. Scopul e să centralizeze totul într-un sistem web accesibil mai multor categorii de personal, fiecare cu permisiunile potrivite rolului său.

Pe lângă funcționalitățile clasice de management, aplicația integrează trei module bazate pe inteligență artificială (Llama 3 prin Groq API) care rezolvă probleme concrete din practica medicală zilnică.

---

## Ce am folosit

**Backend:** Python, Django, Django REST Framework, PostgreSQL, JWT, Groq API (Llama 3)
**Frontend:** React, Vite, Axios, Recharts, Framer Motion

---

## Ce face aplicația

**Gestionare pacienți**
- Adăugare, editare și căutare pacienți
- Filtrare după sex și status (internat/neinternat)
- Istoric complet al internărilor pentru fiecare pacient
- Export lista pacienților în CSV
- Modal confirmare la ștergere pacient

**Internări**
- Internare pacient cu alocare pat dintr-o secție
- Validare automată — un pat nu poate fi ocupat de două internări active
- Validare automată — un pacient nu poate fi internat de două ori simultan
- Externare cu eliberare automată a patului
- Editare diagnostic și observații de către personalul medical
- Filtrare după secție și status

**Resurse spitalicești**
- Gestionare secții și paturi (adăugare și ștergere)
- Vizualizare status paturi (liber/ocupat) în timp real
- Tooltip cu numele pacientului la hover pe patul ocupat
- Sortare numerică a paturilor
- Protecție la ștergere — nu se pot șterge paturi ocupate sau secții cu paturi ocupate

**Rapoarte**
- Grad ocupare paturi pe secții (grafic bare)
- Distribuție internări pe secții (grafic circular)
- Număr internări și externări pe perioadă (7, 30, 90 zile)

**Module AI**
- **Triaj Urgențe** — dedicat personalului de urgențe; analizează simptomele descrise în limbaj natural și recomandă secția potrivită, prioritatea de tratament (Urgent/Normal/Poate aștepta) și un diagnostic preliminar
- **Căutare inteligentă** — disponibil registraturii și personalului medical; permite găsirea unui pacient prin descriere vagă în limbaj natural, fără a cunoaște exact numele sau CNP-ul
- **Rezumat medical** — disponibil registraturii și personalului medical; generează automat o sinteză a istoricului medical al unui pacient

**Utilizatori și securitate**
- Autentificare cu JWT
- 4 roluri: Administrator, Registratură, Personal medical, Urgențe
- Fiecare rol vede și poate face doar ce îi este permis
- Verificare permisiuni atât pe frontend cât și pe backend
- Istoric modificări — se înregistrează cine și când a modificat datele

---

## Roluri

| Funcționalitate | Admin | Registratură | Medical | Urgențe |
|---|---|---|---|---|
| Vizualizare pacienți | ✅ | ✅ | ✅ | ✅ |
| Adăugare/ștergere pacienți | ❌ | ✅ | ❌ | ✅ |
| Editare date pacient | ❌ | ✅ | ❌ | ❌ |
| Adăugare internare | ❌ | ✅ | ❌ | ✅ |
| Externare pacient | ❌ | ✅ | ❌ | ❌ |
| Editare diagnostic | ❌ | ❌ | ✅ | ❌ |
| Gestionare secții/paturi | ✅ | ❌ | ❌ | ❌ |
| Rapoarte | ✅ | ✅ | ✅ | ✅ |
| Gestionare utilizatori | ✅ | ❌ | ❌ | ❌ |
| Istoric modificări | ✅ | ❌ | ❌ | ❌ |
| Triaj Urgențe AI | ❌ | ❌ | ❌ | ✅ |
| Căutare inteligentă AI | ❌ | ✅ | ✅ | ❌ |
| Rezumat medical AI | ❌ | ✅ | ✅ | ❌ |
| Export CSV | ❌ | ✅ | ❌ | ❌ |

---

## Cum rulezi proiectul local

**Backend:**
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

Aplicația rulează la `http://localhost:5173`.
API-ul Django rulează la `http://127.0.0.1:8000`.
Panoul de administrare Django: `http://127.0.0.1:8000/admin`.