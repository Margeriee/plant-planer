# Model danych

## Plant (Roślina)

| Pole | Typ | Opis | Wymagane |
|---|---|---|---|
| `id` | Int | Klucz bazy danych (auto-increment, niewidoczny dla użytkownika) | tak |
| `code` | String | Kod czytelny dla użytkownika: R001, R002... (unikalny) | tak |
| `name` | String | Nazwa zwyczajowa, np. "Fikus przy oknie" | tak |
| `nameLatin` | String? | Nazwa łacińska, np. "Ficus benjamina" | nie |
| `type` | Enum | Typ rośliny (patrz niżej) | tak |
| `wateringInfo` | String? | Opis potrzeb wodnych (opisowo, nie harmonogram) | nie |
| `fertilizingInfo` | String? | Opis nawożenia (czy lubi, ile, kiedy) | nie |
| `sunlightInfo` | String? | Opis nasłonecznienia (pełny, swobodny opis) | nie |
| `sunlightScale` | Enum | Skala nasłonecznienia do filtrowania (patrz niżej) | nie |
| `soilInfo` | String? | Opis ziemi i podłoża | nie |
| `careNotes` | String? | Ogólne wskazówki, najczęstsze błędy w pielęgnacji | nie |
| `userNotes` | String? | Notatki użytkownika (plany, obserwacje, historia) | nie |
| `priority` | Enum | Status opieki: OK / WATCH / URGENT (domyślnie OK) | tak |
| `locationId` | Int? | FK do stanowiska (opcjonalne) | nie |
| `userId` | Int? | FK do użytkownika (przygotowane pod przyszłe logowanie) | nie |
| `createdAt` | DateTime | Data dodania | auto |
| `updatedAt` | DateTime | Data ostatniej zmiany | auto |

### Enum: typ rośliny

| Wartość w bazie | Wyświetlana nazwa |
|---|---|
| `SUCCULENT` | Sukulenty |
| `CACTUS` | Kaktusy |
| `TROPICAL` | Tropikalne |
| `HERB` | Zioła |
| `FERN` | Paprocie |
| `ORCHID` | Storczyki |
| `OTHER` | Inne |

### Enum: skala nasłonecznienia

| Wartość w bazie | Wyświetlana nazwa | Opis |
|---|---|---|
| `FULL_SUN` | Pełne słońce | Bezpośrednie, intensywne, 6h+ dziennie |
| `GENTLE_SUN` | Łagodne słońce | Poranne lub wieczorne, wschodnie/zachodnie |
| `BRIGHT_INDIRECT` | Jasne rozproszone | Dużo światła, bez bezpośrednich promieni |
| `PARTIAL_SHADE` | Półcień | Kilka metrów od okna, ograniczone światło |
| `SHADE` | Cień | Mało światła, głębiej w pomieszczeniu |

### Enum: priorytet opieki

| Wartość w bazie | Wyświetlana nazwa | Znaczenie |
|---|---|---|
| `OK` | OK | Roślina w dobrej kondycji |
| `WATCH` | Obserwuj | Coś wymaga uwagi, ale nie pilne |
| `URGENT` | Pilne | Wymaga natychmiastowego działania |

---

## Location (Stanowisko)

| Pole | Typ | Opis | Wymagane |
|---|---|---|---|
| `id` | Int | Klucz bazy danych | tak |
| `name` | String | Nazwa miejsca, np. "Parapet w gabinecie" | tak |
| `direction` | String? | Kierunek świata: wschodnie, zachodnie, północne, południowe | nie |
| `sunlightDescription` | String? | Opis nasłonecznienia (ile h, rano/wieczorem, bezpośrednie/rozproszone) | nie |
| `temperatureDescription` | String? | Opis temperatury (okno szczelne, kamienny parapet, przeciągi) | nie |
| `humidityDescription` | String? | Opis wilgotności | nie |
| `userId` | Int? | FK do użytkownika (przyszłe logowanie) | nie |
| `createdAt` | DateTime | Data dodania | auto |

---

## PlantPhoto (Zdjęcie rośliny)

| Pole | Typ | Opis | Wymagane |
|---|---|---|---|
| `id` | Int | Klucz bazy danych | tak |
| `url` | String | URL zdjęcia w Cloudinary | tak |
| `filename` | String | Nazwa pliku: `{code}-{numer}.jpg` np. R001-1.jpg | tak |
| `isMain` | Boolean | Czy to główne zdjęcie (wyświetlane na listingu) | tak |
| `plantId` | Int | FK do rośliny | tak |
| `createdAt` | DateTime | Data dodania | auto |

Limit: do 4 zdjęć na roślinę.

---

## Zasady generowania kodu rośliny (R001, R002...)

- Kod jest generowany automatycznie przy tworzeniu rośliny.
- Format: litera `R` + numer z wiodącymi zerami do 3 cyfr: `R001`, `R002`... `R999`.
- Jeśli masz 3 storczyki, to po prostu `R023`, `R024`, `R025` — osobne rośliny, osobne kody.
- Kod się nie zmienia nawet jeśli roślina zostanie usunięta (numery mogą mieć luki, to jest ok).
- Kod jest unikalny i nie jest recyclowany.

---

## Przyszłe tabele (nie implementujemy teraz)

### User (Użytkownik)
Gdy dodamy logowanie: `id`, `email`, `name`, `image`, `createdAt`.
Relacja: jeden użytkownik → wiele roślin i stanowisk.
