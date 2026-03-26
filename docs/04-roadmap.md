# Roadmap

## Faza 1 — MVP (ZROBIONE)

Działająca lokalna aplikacja z podstawowymi funkcjami:

- [x] Inicjalizacja projektu (Next.js, Tailwind, Prisma, SQLite)
- [x] Model danych (Plant, Location, PlantPhoto)
- [x] Dodawanie stanowisk
- [x] Dodawanie roślin z przypisaniem do stanowiska
- [x] Notatki użytkownika
- [x] Upload zdjęć (lokalny, public/uploads)
- [x] Strona szczegółów rośliny

---

## Faza 2 — Pełny model danych i podstawowy UX (NASTĘPNA)

Cel: aplikacja ma pełny model danych i działa poprawnie jako narzędzie codziennego użytku.

### Model danych
- [ ] Migracja Prisma: dodanie wszystkich nowych pól do Plant i Location
  - Plant: `code`, `nameLatin`, `type`, `wateringInfo`, `fertilizingInfo`,
    `sunlightInfo`, `sunlightScale`, `soilInfo`, `careNotes`, `priority`,
    `updatedAt`, `userId`
  - Location: `direction`, `sunlightDescription`, `temperatureDescription`,
    `humidityDescription`, `userId`
  - PlantPhoto: zmiana `filename` → `url` (pod Cloudinary)
- [ ] Automatyczne generowanie kodu R001, R002...
- [ ] Enum: typ rośliny, skala nasłonecznienia, priorytet

### Formularze
- [ ] Aktualizacja formularza dodawania rośliny (nowe pola)
- [ ] Aktualizacja formularza stanowiska (nowe pola)
- [ ] Edycja rośliny (teraz można tylko edytować notatki)
- [ ] Usuwanie rośliny
- [ ] Usuwanie stanowiska

### Listing i filtrowanie
- [ ] Widok kafelków na stronie głównej (ze zdjęciem głównym)
- [ ] Filtr: typ rośliny
- [ ] Filtr: stanowisko
- [ ] Filtr: priorytet opieki (OK / Obserwuj / Pilne)
- [ ] Filtr: skala nasłonecznienia

### Zdjęcia — Cloudinary
- [ ] Konfiguracja konta Cloudinary
- [ ] Zmiana uploadu z lokalnego na Cloudinary
- [ ] Nazewnictwo plików: `{code}-{numer}.jpg`
- [ ] Limit 4 zdjęcia na roślinę + oznaczenie głównego

---

## Faza 3 — Integracja AI przez n8n

Cel: użytkownik może wgrać zdjęcie i otrzymać propozycję danych rośliny od AI.

### Przygotowanie
- [ ] Zaprojektowanie formatu JSON zwracanego przez n8n
  (musi odpowiadać polom z docs/03-data-model.md)
- [ ] Zbudowanie agenta n8n do analizy zdjęć roślin
- [ ] Wystawienie webhooka n8n (lokalnie najpierw, potem globalnie)

### Integracja w aplikacji
- [ ] Endpoint API w Next.js: `POST /api/analyze` — przyjmuje zdjęcie, wysyła do n8n
- [ ] Strona "Analizuj zdjęcie": upload → przycisk "Analizuj" → formularz z propozycją AI
- [ ] Użytkownik może edytować propozycję przed zapisem
- [ ] Zapis zatwierdzonej rośliny do bazy

### Stanowiska i AI (później w tej fazie)
- [ ] Analiza stanowiska przez AI (formularz opisowy → AI strukturyzuje dane)
- [ ] Sugestia przypisania rośliny do stanowiska przez AI

---

## Faza 4 — Deployment i logowanie

Cel: aplikacja działa globalnie, każdy użytkownik ma swój ogród.

### Deployment
- [ ] Migracja bazy danych: SQLite → PostgreSQL (np. Supabase lub Neon — darmowe tier)
- [ ] Deployment aplikacji na Vercel
- [ ] Cloudinary skonfigurowane pod produkcję
- [ ] n8n wystawione globalnie (n8n Cloud lub self-hosted na VPS)

### Logowanie
- [ ] NextAuth z Google i/lub GitHub
- [ ] Dodanie `userId` do zapytań (każdy widzi tylko swoje rośliny)
- [ ] Ochrona tras (przekierowanie niezalogowanych)

---

## Faza 5 — Miłe dodatki (niski priorytet)

- [ ] Plan podlewania (elastyczny, opisowy — nie sztywny harmonogram)
- [ ] Plan przesadzania (pole: ostatnio przesadzona + zalecana częstotliwość)
- [ ] Widok "Do zaopiekowania" — lista roślin z priorytetem WATCH i URGENT
- [ ] Historia zmian rośliny (kiedy przesadzona, kiedy podlana)
- [ ] Powiadomienia (email?) — bardzo późny etap

---

## Zasady priorytetyzacji

Zawsze kończymy jedną fazę zanim zaczynamy następną.
Nie implementujemy Fazy 3 (AI) zanim Faza 2 nie jest gotowa — AI musi mieć gdzie zapisywać dane.
Nie implementujemy logowania zanim aplikacja nie jest gotowa na deployment.
