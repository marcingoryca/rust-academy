# FERRO — guide for writing course files (rust-academy)

You are writing course content for **FERRO**, a bilingual (Polish + English) Rust learning platform.
The platform has NO compiler, NO playground, NO in-browser tests. Lessons are pure theory + code snippets +
exercises that the learner performs OUTSIDE the platform (own terminal, own IDE, cargo).

## Technical contract (must follow exactly)

Each course lives in its own file: `rust-academy/assets/js/courses-NN-<id>.js`.
The file is plain browser JavaScript (ES5-safe syntax is preferred: `const`, arrow functions and template
literals are fine). It registers ONE course via the global helpers.

```js
/* FERRO — kurs 04: Struktury, enumy i dopasowanie / Structs, enums and pattern matching */
(function () {
  const { b, p, h, lead, list, steps, tip, warn, note, quote, code, exercise, l, c } = window.WD;

  c({
    id: "struktury",
    title: b("Struktury, enumy i dopasowanie", "Structs, enums and pattern matching"),
    subtitle: b("Krótki opis (1 zdanie).", "Short description (1 sentence)."),
    level: "basics",                   // basics | mid | advanced | ninja
    hours: 5,
    palette: ["#9a3412", "#f97316"],
    motif: "structs",
    icon: "cube",
    description: b("Akapit 2–3 zdania.", "Paragraph 2–3 sentences."),
    outcomes: [
      b("Efekt 1.", "Outcome 1."),
      b("Efekt 2.", "Outcome 2."),
      b("Efekt 3.", "Outcome 3.")
    ],
    modules: [
      {
        title: b("Tytuł modułu 1", "Module 1 title"),
        lessons: [
          l("s4-01", b("Tytuł lekcji", "Lesson title"), 65, 70,
            b("Streszczenie 1 zdanie.", "One-sentence summary."), [
              lead(b("Wprowadzenie.", "Introduction.")),
              h(b("Nagłówek", "Heading")),
              p(b("Akapit z <code>inline</code> kodem i <strong>wyróżnieniem</strong>.", "Paragraph with <code>inline</code> code and <strong>emphasis</strong>.")),
              list(
                b("Punkt 1.", "Item 1."),
                b("Punkt 2.", "Item 2.")
              ),
              code("Rust", b("etykieta", "label"), `fn main() {
    println!("Hello, Rust!");
}`),
              tip(b("Wskazówka", "Tip"), b("Treść wskazówki.", "Tip body.")),
              warn(b("Częsty błąd.", "Common mistake.")),
              exercise(b("Tytuł ćwiczenia", "Exercise title"), b(
                "Zadanie do wykonania w własnym terminalu / IDE.",
                "Task to do in your own terminal / IDE."
              ),
                b("Kryterium 1", "Criterion 1"),
                b("Kryterium 2", "Criterion 2"),
                b("Kryterium 3", "Criterion 3"))
            ]),

          l("s4-02", ...)
        ]
      },
      {
        title: b("Tytuł modułu 2", "Module 2 title"),
        lessons: [ l("s4-03", ...), l("s4-04", ...) ]
      }
    ],
    project: {
      title: b("Projekt kursu", "Course project"),
      text: b("Opis projektu do wykonania poza platformą.", "Project description to build outside the platform."),
      checklist: [
        b("Kryterium 1", "Criterion 1"),
        b("Kryterium 2", "Criterion 2"),
        b("Kryterium 3", "Criterion 3"),
        b("Kryterium 4", "Criterion 4")
      ]
    }
  });
})();
```

### Helpers (all text fields MUST be `b(pl, en)` pairs unless stated otherwise)

- `b(pl, en)` → text pair.
- `p(text)` → paragraph (text may contain `<code>`, `<strong>`, `<em>`).
- `h(text)` → subheading.
- `lead(text)` → larger intro paragraph (use as the FIRST block).
- `list(...items)` → bullet list, each item is a `b(...)` pair (may contain inline HTML).
- `steps(...items)` → numbered list, each item is a `b(...)` pair.
- `tip(title, text)` → tip callout (both are `b(...)`).
- `warn(text)` → warning callout (title is automatically "Częsty błąd"/"Common mistake").
- `note(title, text)` → neutral info callout.
- `code(lang, label, text)` → code block. `lang` should be `"Rust"` (or `"TOML"`, `"Bash"`, `"Text"` for Cargo/console output);
  `label` is a `b(...)` pair; `text` is a raw string (template literal allowed).
- `exercise(title, text, ...checklist)` → exercise box; title/text are `b(...)`, checklist items are `b(...)`.
- `l(id, title, minutes, xp, summary, blocks)` → lesson. `title` and `summary` are `b(...)`. `minutes` is a number (45–90),
  `xp` is a number (50–80). `blocks` is an array of blocks.
- `c(course)` → registers the course (always call once at the end).

### Hard rules

1. Every user-visible string must have BOTH Polish and English. Polish is the primary version; English must be a
   complete, natural translation (not a summary).
2. Exactly **4 lessons** per course, split into **2 modules** (2 lessons each), in the given order.
   Lesson ids are given below — use them EXACTLY.
3. Each lesson: **6–9 blocks**, starting with `lead(...)`, containing at least one `h(...)`, at least one `code(...)`
   block (1–3 code blocks total, each 4–25 lines, Rust code must be correct and compile on stable Rust 1.75+),
   at least one `tip`, `warn` or `note`, and ending with `exercise(...)` with 3 checklist items.
   Include `list(...)` or `steps(...)` where it helps.
4. Code must be real, idiomatic Rust. Avoid unstable features. Do not use backticks or `${` inside
   code template literals. Use `format!("{name}")` style or positional `{}` — both fine.
   Code comments inside Rust samples: Polish comments in the Polish version are NOT possible per-language
   (code is shared), so write code comments in **English** only, or avoid comments.
5. Inline HTML allowed in text: `<code>...</code>`, `<strong>...</strong>`, `<em>...</em>`.
   Escape `<` as `&lt;` when it is not an HTML tag (e.g. write generics as `<code>Vec&lt;T&gt;</code>` inside
   text strings; inside `code()` blocks write plain `Vec<T>`).
6. Exercises and the course project are done OUTSIDE the platform (own terminal/IDE). Never claim the platform
   runs, compiles or tests code. Encourage using `cargo`, `rustc`, `rust-analyzer`, `clippy`, `rustfmt` locally.
7. Do not copy text from other courses; each lesson covers its own topic in depth. Tone: direct, practical,
   no fluff, expert but beginner-friendly. Polish technical terminology + English API names (e.g. "pożyczanie
   (`borrowing`)", "własność (`ownership`)").
8. File must be valid JavaScript. Test it with Node before finishing, e.g.:
   `node -e "global.window=global; require('./assets/js/data.js'); require('./assets/js/courses-NN-....js'); console.log(window.RUST_DATA.courses.map(c=>[c.id,c.lessonOrder.length]))"`
   (run from `rust-academy/`). `window.WD` is exported by data.js.
9. Do NOT edit any file other than your assigned course file(s).
10. Do not wrap the file in markdown fences. Write the file directly with the write tool.

## Assigned courses

### 01 — `courses-01-start.js` (written by lead, not by you)

### 02 — `courses-02-skladnia.js`
- id: `skladnia`; title: `Składnia, typy i funkcje` / `Syntax, types and functions`
- subtitle: `Zmienne, mutowalność, typy skalarne i złożone, funkcje oraz przepływ sterowania.` / `Variables, mutability, scalar and compound types, functions and control flow.`
- level: `basics`; hours: 4; palette: `["#ea580c", "#facc15"]`; motif: `types`; icon: `code`
- Lesson ids and topics:
  - `s2-01` — Zmienne, mutowalność, stałe i przesłanianie (`let`, `mut`, `const`, `static`, shadowing, `println!`, `format!`, nazewnictwo snake_case, niezainicjalizowane zmienne).
  - `s2-02` — Typy skalarne i złożone (integers i overflow, floats, bool, char, tuple, array, type annotations, `as`, destrukturyzacja krotki, indeksowanie tablic).
  - `s2-03` — Funkcje i wyrażenia (definicja, parametry, zwracanie, `return` vs wyrażenie końcowe, instrukcje vs wyrażenia, funkcje zagnieżdżone, `->`, unit `()`).
  - `s2-04` — Przepływ sterowania (`if`/`else` jako wyrażenie, `loop` + wartości z `break`, etykiety pętli, `while`, `for` + `..`/`..=`, `match` wstępnie, `continue`).

### 03 — `courses-03-wlasnosc.js` (written by lead, not by you)

### 04 — `courses-04-struktury.js`
- id: `struktury`; title: `Struktury, enumy i dopasowanie` / `Structs, enums and pattern matching`
- subtitle: `Własne typy danych, metody, enumy z danymi, Option oraz wyrażenie match.` / `Custom data types, methods, enums with data, Option and the match expression.`
- level: `basics`; hours: 5; palette: `["#9a3412", "#f97316"]`; motif: `structs`; icon: `cube`
- Lesson ids and topics:
  - `s4-01` — Struktury i metody (`struct`, field init shorthand, `..other`, tuple structs, unit structs, bloki `impl`, `self`/`&self`/`&mut self`, funkcje stowarzyszone `new`, `Debug` + `{:?}` i `{:#?}`).
  - `s4-02` — Enumy i `Option` (`enum` z wariantami niosącymi dane, `Option<T>`, `Some`/`None`, `match` na enumach, `if let`, `while let`, `let ... else`, `Option::map`/`unwrap_or`/`?` wstępnie).
  - `s4-03` — `match` i wzorce (wzorce literalne, zakresy, destrukturyzacja struktur/enumów/krotek, `|`, `_`, `@`, guardy `if`, wiązanie `ref`/`&`, wyczerpywalność).
  - `s4-04` — Metody i trait `From`/`Display` w praktyce: modelowanie stanu gry (np. enum `Shape` z polami, metody `area`, implementacja `Display`, `From<&str>`, `TryFrom`) — uczy projektowania typów zamiast stringów i booleanów.

### 05 — `courses-05-kolekcje.js`
- id: `kolekcje`; title: `Kolekcje, iteratory i domknięcia` / `Collections, iterators and closures`
- subtitle: `Vec, String, HashMap, iteratory, adaptory i domknięcia w codziennej pracy.` / `Vec, String, HashMap, iterators, adapters and closures in everyday work.`
- level: `mid`; hours: 4; palette: `["#c2410c", "#0d9488"]`; motif: `collections`; icon: `grid`
- Lesson ids and topics:
  - `s5-01` — `Vec<T>` (tworzenie, `push`/`pop`, indeksowanie vs `get`, iteracja `&`/`&mut`, `Vec::with_capacity`, dlaczego `Vec<String>` i unsafe, `retain`, `sort`, `drain`).
  - `s5-02` — String i tekst (`String` vs `&str`, UTF-8, `push_str`, `format!`, konkatenacja `+` i `format!`, indeksowanie niedozwolone, `chars()`, `bytes()`, `graphemes` wspomnieć, `trim`, `split`, `replace`, `parse`).
  - `s5-03` — `HashMap` i `BTreeMap` (tworzenie, `insert`, `entry().or_insert`, `get`, iteracja, `HashMap` bez kolejności vs `BTreeMap` posortowana, hashing, praktyczny przykład liczenia słów).
  - `s5-04` — Iteratory i domknięcia (`iter`/`iter_mut`/`into_iter`, adaptery `map`/`filter`/`zip`/`enumerate`/`chain`/`take`/`skip`, konsumentory `collect`/`sum`/`fold`/`count`/`find`/`any`/`all`, leniwość, domknięcia `|x| ...`, przechwytywanie `Fn`/`FnMut`/`FnOnce`, `move`).

### 06 — `courses-06-abstrakcja.js`
- id: `abstrakcja`; title: `Generyki, traity i błędy` / `Generics, traits and errors`
- subtitle: `Parametry typów, wspólne zachowania, Result, operator ? i własne typy błędów.` / `Type parameters, shared behaviour, Result, the ? operator and custom error types.`
- level: `mid`; hours: 6; palette: `["#7c2d12", "#f59e0b"]`; motif: `traits`; icon: `flask`
- Lesson ids and topics:
  - `s6-01` — Generyki (funkcje generyczne, struktury/enumy generyczne, monomorfizacja, many generics, domyślne parametry typów, `const` generics wstępnie, kiedy generyk a konkretny typ).
  - `s6-02` — Traity (definiowanie `trait`, `impl Trait for Type`, metody domyślne, boundy `T: Trait`, `where`, trait bounds na wielu typach, `impl Trait` w argumentach/zwracaniu, `dyn Trait` + `Box<dyn Trait>` — object safety, `#[derive]`).
  - `s6-03` — `Result` i obsługa błędów (`Result<T, E>`, `match` na `Ok`/`Err`, `unwrap`/`expect` i kiedy są OK, `?`, `map_err`, `ok_or`, `main() -> Result<(), Box<dyn Error>>`, propagacja vs obsługa na miejscu).
  - `s6-04` — Własne typy błędów (enum błędów, `Display`, `std::error::Error`, `From` + `?` konwersje, `source`, `thiserror` w Cargo, kiedy biblioteka a kiedy aplikacja, `anyhow` wspomnieć, `#[non_exhaustive]`).

### 07 — `courses-07-pamiec.js`
- id: `pamiec`; title: `Inteligentne wskaźniki i cykl życia` / `Smart pointers and lifetimes`
- subtitle: `Box, Rc, RefCell, Deref, Drop oraz lifetimes w praktyce.` / `Box, Rc, RefCell, Deref, Drop and lifetimes in practice.`
- level: `advanced`; hours: 5; palette: `["#431407", "#f97316"]`; motif: `pointers`; icon: `target`
- Lesson ids and topics:
  - `s7-01` — `Box<T>` i rekurencja (heap, `Box<T>` na stosie, lista rekurencyjna z `Box`, enum rekurencyjny, `Box<dyn Trait>`, `Box<str>`/`Box<[T]>`, koszt).
  - `s7-02` — `Rc<T>` i `RefCell<T>` (współdzielona własność, `Rc::clone`, `strong_count`/`weak_count`, `Weak` i `Rc::downgrade`, `RefCell` i wnętrzna mutowalność, `borrow`/`borrow_mut` i panika, `Rc<RefCell<T>>`, `Cell<T>`, `OnceCell`/`LazyLock` wspomnieć).
  - `s7-03` — `Deref`, `Drop`, `DerefMut`, `AsRef`/`Borrow` (coercije deref, przeciążanie `Deref` dla własnego typu, RAII i `Drop`, kolejność dropowania, `mem::drop`, `ManuallyDrop` wspomnieć).
  - `s7-04` — Cykl życia (`'a` w funkcjach i strukturach, reguły elizji, `'static`, wiele lifetimes, lifetime bounds `T: 'a`, kiedy lifetime nie jest potrzebny, typowe błędy i jak je czytać).

### 08 — `courses-08-wspolbieznosc.js`
- id: `wspolbieznosc`; title: `Współbieżność i async` / `Concurrency and async`
- subtitle: `Wątki, Send/Sync, kanały, Mutex, Arc, async/await i Tokio.` / `Threads, Send/Sync, channels, Mutex, Arc, async/await and Tokio.`
- level: `advanced`; hours: 6; palette: `["#0f766e", "#f59e0b"]`; motif: `threads`; icon: `zap`
- Lesson ids and topics:
  - `s8-01` — Wątki i `Send`/`Sync` (`thread::spawn`, `join`, `move` domknięcia, `move` + własność, `Send`/`Sync` jako markery, `Arc<T>` i współdzielenie między wątkami, `thread::scope`).
  - `s8-02` — Kanały i stan współdzielony (`mpsc::channel`, `Sender`/`Receiver`, many producers, `Arc<Mutex<T>>`, `lock()` i `MutexGuard`, `RwLock`, zakleszczenia, `AtomicUsize` wstępnie).
  - `s8-03` — `async`/`await` (`Future`, `async fn`, `.await`, dlaczego async nie ma wbudowanego runtime'u, `tokio` — `#[tokio::main]`, `tokio::spawn`, `tokio::join!`, `time::sleep`, `blocking` w pracy async, `Send` boundy).
  - `s8-04` — Wybór narzędzia i praktyka (threads vs async, CPU-bound vs I/O-bound, `rayon` do danych równoległych, kanały tokio, `select!`, anulowanie, `spawn_blocking`, typowe pułapki: blokowanie runtime'u, `std::sync::Mutex` w async, `impl Future + Send`).

### 09 — `courses-09-meta.js`
- id: `meta`; title: `Makra, unsafe i FFI` / `Macros, unsafe and FFI`
- subtitle: `macro_rules!, makra proceduralne, unsafe z głową oraz łączenie Rusta z C.` / `macro_rules!, procedural macros, responsible unsafe and linking Rust with C.`
- level: `advanced`; hours: 5; palette: `["#1e293b", "#f97316"]`; motif: `metal`; icon: `wand`
- Lesson ids and topics:
  - `s9-01` — Makra deklaratywne (`macro_rules!`, `macro_rules!` z `$x:expr`, `$($x:expr),*`, powtórzenia, `vec!`-podobne makro, higiena makr, kiedy makro a funkcja/generyk, `stringify!`, `concat!`, `dbg!`).
  - `s9-02` — Makra proceduralne i derive (rodzaje: derive, attribute, function-like; `proc-macro` crate, `syn`/`quote`, `#[derive(Debug)]` od środka, `serde::{Serialize, Deserialize}`, `#[cfg]` i `#[allow]`, kiedy pisać własne makro a kiedy użyć gotowego).
  - `s9-03` — `unsafe` (co pozwala unsafe: deref surowych wskaźników, wywołanie unsafe fn, dostęp do mut static, implementacja unsafe trait, unie; kontrakt safety, `unsafe` bez UB, `MaybeUninit` wspomnieć, `#[repr(C)]`, zasady: minimalna strefa, dokumentuj `# Safety`, `Miri`).
  - `s9-04` — FFI i interoperacyjność (eksport funkcji `#[no_mangle] pub extern "C"`, `extern "C" { ... }`, `std::ffi::{CStr, CString}`, `bindgen`/`cbindgen`, `build.rs` + `cc` crate, `#[repr(C)]` struktury, zarządzanie pamięcią na granicy C/Rust, `Result` a kody błędów).

### 10 — `courses-10-ninja.js`
- id: `ninja`; title: `Rust Ninja: architektura i wydajność` / `Rust Ninja: architecture and performance`
- subtitle: `Idiomy, projektowanie API, wydajność, testy, profilowanie i ekosystem.` / `Idioms, API design, performance, testing, profiling and the ecosystem.`
- level: `ninja`; hours: 6; palette: `["#7c2d12", "#111827"]`; motif: `ninja`; icon: `trophy`
- Lesson ids and topics:
  - `s10-01` — Idiomy i projektowanie typów (newtype, typy stanu jako enumy/phantom, „make illegal states unrepresentable”, API jako kontrakty, własność w API, `From`/`TryFrom`, `Default`, `Deref` tylko tam gdzie pasuje, moduły i `pub(crate)`, widoczność, dokumentacja `///` z przykładami).
  - `s10-02` — Wydajność (zero-cost abstractions, iteratory vs pętle, alokacje: `Vec::with_capacity`, `String` rezerwacje, `Cow<'_, str>`, `&str` vs `String`, inlining `#[inline]`, `criterion` benchmark, `perf`/`cargo flamegraph`, profile release, `opt-level`, LTO, `cargo bench`, kiedy optymalizować).
  - `s10-03` — Testowanie i jakość kodu (testy jednostkowe `#[cfg(test)]`, `#[test]`, testy integracyjne w `tests/`, testy dokumentacyjne, `assert_eq!`/`matches!`, `proptest`/`quickcheck`, `cargo test`, `cargo clippy -- -D warnings`, `cargo fmt --check`, CI, fuzzing `cargo fuzz` wstępnie, testowanie błędów).
  - `s10-04` — Ekosystem i dalsza droga (crates.io i semver, feature flags `#[cfg(feature = "...")]`, workspace, `no_std` i embedded, WASM `wasm-bindgen`, CLI `clap`, web `axum`, bazy `sqlx`/`diesel`, serializacja `serde`, async runtime, książki i źródła: The Rust Programming Language, Rust by Example, Rustonomicon, Standard Library docs, jak czytać źródła i śledzić wydania, plan dalszej nauki).

Also useful: a cheat-sheet of commands is integrated in the platform already.

When done, validate every assigned file with Node (the command from rule 8), and report the file names + lesson ids + counts.
