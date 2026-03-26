# Open Questions

## Zamknięte decyzje (2026-03-26)

Wszystkie poniższe pytania zostały rozstrzygnięte:

1. **Stack** → Next.js 15 + Prisma 5 + SQLite (lokalnie) + Tailwind 4
2. **Zdjęcia** → Cloudinary; lokalnie w public/uploads do czasu deploymentu
3. **Model danych** → patrz docs/03-data-model.md
4. **AI — kiedy** → Faza 3, po ukończeniu Fazy 2 (pełny model danych)
5. **Stanowiska** → osobny byt z opisowymi polami (bez sztywnych skal)
6. **Filtry** → typ, stanowisko, priorytet, nasłonecznienie (skala)
7. **ID rośliny** → auto-increment w bazie + widoczny kod R001, R002...
8. **Szczegóły rośliny** → osobna strona (nie popup)
9. **AI flow** → przycisk "Analizuj" → formularz z propozycją → zatwierdzenie → zapis
10. **Logowanie** → tak, ale Faza 4 — model danych ma już userId
11. **Nasłonecznienie** → 5-poziomowa skala (patrz docs/03-data-model.md)
12. **Typ rośliny** → stała lista + "Inne"
13. **Deployment** → Vercel + PostgreSQL (Faza 4)
14. **n8n** → globalny (n8n Cloud lub VPS), Faza 3

## Otwarte pytania (do rozstrzygnięcia w przyszłości)

- Format JSON z n8n — do ustalenia przy budowie agenta (Faza 3)
- Dokładny UX przepływu AI — do doprecyzowania w Fazie 3
- Plan podlewania — forma i szczegółowość (Faza 5)
- Powiadomienia — czy i przez jaki kanał (Faza 5)
