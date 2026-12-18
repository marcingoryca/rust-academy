# FERRO — akademia Rusta

Dwujęzyczna (PL/EN), w pełni statyczna platforma do nauki Rusta — od wyboru edytora i instalacji toolchainu (`rustup`, `rustc`, `cargo`) przez własność i pożyczanie, struktury, kolekcje, generyki i traity, inteligentne wskaźniki i cykl życia, współbieżność i `async`, aż po makra, `unsafe`, FFI, wydajność i projektowanie idiomatycznego API. Działa z pliku `index.html`, bez budowania, npm i backendu.

> **To platforma wyłącznie tutorialowa.** Nie zawiera kompilatora, sandboxa ani testów w przeglądarce. Kod z lekcji przenosisz do własnego projektu cargo, sprawdzasz przez `cargo check`, uruchamiasz przez `cargo run` i debugujesz we własnym edytorze. Platforma daje teorię, fragmenty kodu, kompendium, ściągawkę, notatki i zapis postępu.

## Jak uruchomić

1. Otwórz `index.html` w przeglądarce (dwuklik lub `file:///.../rust-academy/index.html`).
2. Kliknij **Zacznij za darmo** albo **Zacznij od instalacji**.
3. Przełącz język przyciskiem **PL / EN** w nawigacji — wybór zapisuje się w `localStorage` pod kluczem `rust.lang` (i przechodzi między landingiem a platformą przez `?lang=pl|en`).
4. Postęp, notatki i seria dni zapisują się lokalnie pod kluczem `rust-academy.v1`.

Nie jest potrzebny serwer lokalny. Wszystkie ścieżki są względne, a grafiki to SVG/CSS. Jedyny zewnętrzny element to fonty z Google Fonts — bez internetu przeglądarka użyje fontów systemowych.

## Walidacja treści

Po zmianach w kursach, kompendium lub danych uruchom z katalogu `rust-academy/`:

```bash
node validate.js
```

Skrypt ładuje wszystkie pliki kursów i sprawdza m.in. liczbę kursów i lekcji, kompletność par PL/EN, obecność bloku `lead`, co najmniej jednego nagłówka, przykładu kodu i ćwiczenia z checklistą, spójność modułów ze ścieżkami, wpisy kompendium oraz ikony używane w HTML i JS.

## Co zawiera platforma

- **10 kursów** i **40 lekcji** w dwóch ścieżkach (około 49 godzin materiału):
  - **Rust — fundamenty** — Start: narzędzia i pierwszy program, Składnia i typy, Własność i pożyczanie, Struktury, enumy i wzorce, Kolekcje, iteratory i domknięcia.
  - **Rust — poziom ninja** — Generyki, traity i błędy, Inteligentne wskaźniki i cykl życia, Współbieżność i async, Makra, unsafe i FFI, Poziom ninja: idiomy, wydajność, testy i ekosystem.
- **Kompendium Rusta** — 52 dwujęzyczne wpisy: komendy `cargo` i `rustup`, kody błędów kompilatora (`E0382`, `E0502`, `E0499`, `E0106`, `E0308`, `E0597`, `E0507`, `E0515`, `E0277`, `E0433`), typy i kolekcje (`String`, `&str`, `Vec<T>`, `Option<T>`, `Result<T, E>`, `HashMap`, `BTreeMap`, `Box`, `Rc`, `RefCell`, `Arc`, `Mutex`), iteratory i domknięcia oraz makra i atrybuty (`println!`, `format!`, `vec!`, `assert_eq!`, `#[derive]`, `matches!`, `write!`, `#[cfg]`, `dbg!`). Każdy wpis ma sygnaturę, opis, uwagi/pułapki, parametry i krótki przykład.
- Lekcje z blokami treści: teoria, listy, kroki, fragmenty kodu w Rust, wskazówki, ostrzeżenia, ciekawostki i ćwiczenia do wykonania poza platformą (z checklistą kryteriów).
- **Panel nauki**: postęp, seria dni, XP, poziomy, rekomendacje następnych lekcji, postęp ścieżek.
- **Katalog kursów** z filtrami ścieżki, poziomu i wyszukiwarką.
- **Ściągawka** — codzienna pętla `cargo`, reguły własności i pożyczania, formatowanie `println!`, `Option`/`Result`, rozmiary typów i kody błędów kompilatora.
- **Odznaki** (13) i 8 poziomów: Nowicjusz, Adept, Praktyk, Rzemieślnik, Twórca, Mistrz, Legenda, Ninja.
- **Wyszukiwarka** (`Ctrl+K` lub `/`) po kursach, lekcjach i kompendium.
- **Notatki** do każdej lekcji, zapisywane automatycznie.
- Pełna obsługa klawiatury w wyszukiwarce i nawigacja hash SPA (`#/dashboard`, `#/courses`, `#/path/:id`, `#/course/:id`, `#/lesson/:id`, `#/reference`, `#/cheatsheet`, `#/badges`).

> W platformie **nie ma quizów ani kompilatora w przeglądarce**. Praktyka dzieje się poza nią: w Twoim edytorze, terminalu i projekcie cargo. Kompilator Rusta jest częścią kursu — uczysz się czytać jego komunikaty.

## Struktura projektu

```
rust-academy/
├── index.html                  # landing (PL/EN)
├── platform.html               # aplikacja SPA (PL/EN)
├── README.md
├── CONTENT_GUIDE.md            # przewodnik dla autorów treści (schemat, helpery, tematy kursów)
├── validate.js                 # skrypt sprawdzający spójność treści (node validate.js)
└── assets/
    ├── css/
    │   └── style.css           # design system, landing, platforma, nadpisania marki FERRO
    └── js/
        ├── data.js             # model danych, ścieżki, odznaki, helpery PL/EN
        ├── ref.js              # kompendium Rusta (52 wpisy PL/EN)
        ├── courses-01-start.js
        ├── courses-02-skladnia.js
        ├── courses-03-wlasnosc.js
        ├── courses-04-struktury.js
        ├── courses-05-kolekcje.js
        ├── courses-06-abstrakcja.js
        ├── courses-07-pamiec.js
        ├── courses-08-wspolbieznosc.js
        ├── courses-09-meta.js
        ├── courses-10-ninja.js
        ├── icons.js            # zestaw ikon SVG
        ├── platform.js         # routing, widoki, postęp, wyszukiwarka
        └── landing.js          # renderowanie landingu i przełącznik języka
```

## Mapa kursów

| # | Ścieżka | Kurs | Lekcje | Godziny | Poziom |
| --- | --- | --- | --- | --- | --- |
| 01 | Rust — fundamenty | Start: narzędzia i pierwszy program | 4 | 3 | Podstawy |
| 02 | Rust — fundamenty | Składnia i typy | 4 | 4 | Podstawy |
| 03 | Rust — fundamenty | Własność i pożyczanie | 4 | 5 | Podstawy |
| 04 | Rust — fundamenty | Struktury, enumy i wzorce | 4 | 5 | Podstawy |
| 05 | Rust — fundamenty | Kolekcje, iteratory i domknięcia | 4 | 4 | Średni |
| 06 | Rust — poziom ninja | Generyki, traity i błędy | 4 | 6 | Średni |
| 07 | Rust — poziom ninja | Inteligentne wskaźniki i cykl życia | 4 | 5 | Zaawansowany |
| 08 | Rust — poziom ninja | Współbieżność i async | 4 | 6 | Zaawansowany |
| 09 | Rust — poziom ninja | Makra, unsafe i FFI | 4 | 5 | Zaawansowany |
| 10 | Rust — poziom ninja | Poziom ninja: idiomy, wydajność, testy, ekosystem | 4 | 6 | Ninja |

Łącznie: 10 kursów, 40 lekcji, około 49 godzin materiału, 52 wpisy w kompendium i 2855 XP do zdobycia.

## Dwujęzyczność

Każdy tekst treści jest parą `{ pl, en }`. Pary tworzy helper `b(pl, en)` z `window.WD`; reszta helperów przyjmuje albo gotową parę, albo dwa teksty:

```js
const { b, p, h, lead, list, steps, tip, warn, note, code, exercise, l, c } = window.WD;

lead(b("Wprowadzenie po polsku.", "Introduction in English."));
p(b("Akapit.", "A paragraph."));
code("Rust", b("etykieta", "label"), "fn main() {}");
```

- UI platformy korzysta z `L(pl, en)` i `window.RUST_LANG`.
- Landing używa atrybutów `data-pl` / `data-en` oraz klas `.i18n-pl` / `.i18n-en` (ukrywanych przez `html[data-lang]`).
- Nazwy typów, makr, komend i kod pozostają w języku angielskim; komentarze w kodzie tylko po angielsku.
- Język zapisuje się w `localStorage` (`rust.lang`), a `document.documentElement.lang` jest aktualizowany.
- Zmiana języka nie kasuje postępu — stan jest wspólny dla PL i EN.

## Dodawanie treści

Kursy rejestrują się same przez helpery z `window.WD`:

```js
(function () {
  const { b, p, h, lead, list, steps, tip, warn, note, code, exercise, l, c } = window.WD;

  c({
    id: "nowy-kurs",
    title: b("Nowy kurs", "New course"),
    subtitle: b("Krótki opis.", "A short description."),
    level: "mid",
    hours: 3,
    palette: ["#c2410c", "#f59e0b"],
    motif: "types",
    icon: "code",
    description: b("Opis kursu.", "Course description."),
    outcomes: [
      b("Efekt 1", "Outcome 1"),
      b("Efekt 2", "Outcome 2"),
      b("Efekt 3", "Outcome 3")
    ],
    modules: [
      {
        title: b("Moduł", "Module"),
        lessons: [
          l("x1-01", b("Tytuł lekcji", "Lesson title"), 40, 60,
            b("Streszczenie.", "Summary."), [
              lead(b("Wprowadzenie.", "Introduction.")),
              h(b("Nagłówek", "Heading")),
              p(b("Akapit.", "Paragraph.")),
              code("Rust", b("etykieta", "label"), "fn main() {}"),
              tip(b("Tytuł", "Title"), b("Wskazówka.", "A tip.")),
              exercise(b("Ćwiczenie", "Exercise"), b("Zadanie.", "The task."),
                b("Kryterium 1", "Criterion 1"),
                b("Kryterium 2", "Criterion 2"),
                b("Kryterium 3", "Criterion 3"))
            ])
        ]
      }
    ],
    project: {
      title: b("Projekt kursu", "Course project"),
      text: b("Opis projektu.", "Project description."),
      checklist: [b("Kryterium", "Criterion")]
    }
  });
})();
```

Po dodaniu pliku dopisz `<script>` w `index.html` i `platform.html`. Identyfikator kursu musi znajdować się na liście `courses` wybranej ścieżki w `data.js`. Pełny schemat bloków i tematy kursów znajdziesz w `CONTENT_GUIDE.md`.

## Dodawanie wpisu do kompendium

Wpisy w `ref.js` mają stały kształt:

```js
{
  id: "cargo-check",
  cat: "cargo",
  sig: "cargo check",
  ret: "diagnostyka",
  desc: b("Opis po polsku.", "Description in English."),
  params: [],
  note: b("Uwaga.", "Note."),
  example: "cargo check\ncargo check --tests"
}
```

Kategoria musi istnieć w `RUST_REF_CATS`. Przykład jest zwykłym stringiem JS — bez pary językowej. Pola `desc` i `note` są wstrzykiwane jako HTML, więc znaki `<`, `>` i `&` w tekstach należy escapować (`&lt;`, `&gt;`, `&amp;`), a `sig` może zawierać zwykłe znaki (jest escapowane w widoku).

## Zasady treści

- Każde twierdzenie o języku musi być zgodne z aktualnym stabilnym Rustem (edycja 2024, Rust 1.75+); API i zachowania wersjonowane (np. `unsafe extern`) są oznaczone.
- Kod w lekcjach jest kompletny na tyle, by dało się go wkleić do projektu cargo i uruchomić.
- Ćwiczenia opisują zadanie i kryteria, ale nie są sprawdzane w platformie.
- Zero quizów i zero „testów” w UI — nauka opiera się na czytaniu, pisaniu kodu i powrocie do kompilatora oraz kompendium.
- Kod i nazwy po angielsku; komentarze w kodzie po angielsku; opis lekcji zawsze w obu językach.

## Skróty

| Skrót | Działanie |
| --- | --- |
| `Ctrl+K` / `Cmd+K` | otwórz wyszukiwarkę |
| `/` | otwórz wyszukiwarkę (poza polami tekstowymi) |
| `↑` / `↓` | wybór wyniku |
| `Enter` | otwórz wynik |
| `Esc` | zamknij wyszukiwarkę lub menu |

## Ograniczenia

- Postęp jest lokalny dla przeglądarki i urządzenia; brak kont i synchronizacji.
- Platforma nie kompiluje ani nie uruchamia kodu — robi to Twój lokalny toolchain (`rustc`, `cargo`).
- Wersja demonstracyjna: brak certyfikatów PDF.
