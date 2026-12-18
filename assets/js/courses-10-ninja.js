/* FERRO — kurs 10: Rust Ninja: architektura i wydajność / Rust Ninja: architecture and performance */
(function () {
  const { b, p, h, lead, list, steps, tip, warn, note, code, exercise, l, c } = window.WD;

  c({
    id: "ninja",
    title: b("Rust Ninja: architektura i wydajność", "Rust Ninja: architecture and performance"),
    subtitle: b(
      "Idiomy, projektowanie API, wydajność, testy, profilowanie i ekosystem.",
      "Idioms, API design, performance, testing, profiling and the ecosystem."
    ),
    level: "ninja",
    hours: 6,
    palette: ["#7c2d12", "#111827"],
    motif: "ninja",
    icon: "trophy",
    description: b(
      "Ostatni kurs to już nie nauka składni, lecz rzemiosło: projektowanie typów, które utrudniają błędy, świadome decyzje o wydajności, testy warte zaufania i sprawne poruszanie się po ekosystemie. Każda lekcja kończy się praktyką we własnym repozytorium — z <code>cargo clippy</code>, <code>cargo test</code>, <code>cargo bench</code> i <code>cargo doc</code> pod ręką.",
      "This final course is no longer about syntax but about craft: designing types that make mistakes hard, deliberate performance decisions, tests you can trust and confident navigation of the ecosystem. Every lesson ends with practice in your own repository — with <code>cargo clippy</code>, <code>cargo test</code>, <code>cargo bench</code> and <code>cargo doc</code> at hand."
    ),
    outcomes: [
      b(
        "Projektujesz API w duchu „niemożliwe stany nie istnieją” i wiesz, kiedy użyć newtype'a, enuma, a kiedy typu stanu.",
        "You design APIs in the spirit of “make illegal states unrepresentable” and know when to use a newtype, an enum or a state type."
      ),
      b(
        "Mierzysz wydajność benchmarkami criterion i profilem release, zamiast zgadywać.",
        "You measure performance with criterion benchmarks and release profiling instead of guessing."
      ),
      b(
        "Piszesz testy jednostkowe, integracyjne i dokumentacyjne oraz pilnujesz jakości przez clippy, rustfmt i CI.",
        "You write unit, integration and doc tests and keep quality high with clippy, rustfmt and CI."
      ),
      b(
        "Świadomie wybierasz biblioteki i feature flagi, organizujesz workspace i wiesz, gdzie szukać dalej.",
        "You choose libraries and feature flags deliberately, organise workspaces and know where to look next."
      )
    ],
    modules: [
      {
        title: b("Projektowanie i wydajność", "Design and performance"),
        lessons: [
          l("s10-01", b("Idiomy i projektowanie typów", "Idioms and type-driven design"), 75, 75,
            b(
              "Newtype, typy stanu, „niemożliwe stany nie istnieją”, świadome API i widoczność modułów.",
              "Newtypes, state types, “make illegal states unrepresentable”, deliberate APIs and module visibility."
            ), [
              lead(b(
                "Dobrze zaprojektowany typ sprawia, że błędne użycie po prostu się nie kompiluje. W tym kursie projektowanie API traktujemy jak inżynierię: newtype'y nadają sens prymitywom, enumy eliminują niemożliwe kombinacje, a moduły i widoczność decydują, co użytkownik biblioteki może zepsuć.",
                "A well-designed type makes misuse fail to compile. In this course we treat API design as engineering: newtypes give meaning to primitives, enums eliminate impossible combinations, and modules plus visibility decide what a library user can break."
              )),
              h(b("Newtype: typ zamiast komentarza", "Newtype: a type instead of a comment")),
              p(b(
                "Newtype to struktura z jednym polem, która nadaje prymitywowi znaczenie: <code>struct Meters(f64)</code> i <code>struct Seconds(f64)</code> to dwa różne typy, więc pomyłka w kolejności argumentów przestaje być możliwa. Jeśli pole jest prywatne, konstrukcja przechodzi tylko przez wybrane funkcje — niezmiennik (np. „port z zakresu 1–65535”) jest pilnowany w jednym miejscu i nie da się go obejść z zewnątrz. Konwersje dziel na <code>From</code> (nigdy nie zawodzi) i <code>TryFrom</code> (waliduje dane), a cechy implementuj tylko wtedy, gdy mają sens: dodawanie <code>Meters</code> do <code>Seconds</code> nie powinno się kompilować.",
                "A newtype is a single-field struct that gives a primitive meaning: <code>struct Meters(f64)</code> and <code>struct Seconds(f64)</code> are two different types, so swapping arguments by mistake is no longer possible. If the field is private, construction goes only through chosen functions — the invariant (e.g. “a port in the range 1–65535”) is enforced in one place and cannot be bypassed from outside. Split conversions into <code>From</code> (never fails) and <code>TryFrom</code> (validates data), and implement traits only where they make sense: adding <code>Meters</code> to <code>Seconds</code> should not compile."
              )),
              code("Rust", b("newtype z prywatnym polem i niezmiennikiem", "a newtype with a private field and an invariant"), `mod net {
    #[derive(Debug, Clone, Copy, PartialEq, Eq)]
    pub struct Port(u16);

    impl Port {
        pub fn new(value: u16) -> Option<Self> {
            (value >= 1).then_some(Self(value))
        }

        pub fn get(self) -> u16 {
            self.0
        }
    }
}

fn main() {
    let api = net::Port::new(8080).expect("valid port");
    // net::Port(0) does not compile here: the field is private outside mod net.
    assert!(net::Port::new(0).is_none());
    println!("api port = {}", api.get());
}`),
              h(b("Niemożliwe stany i typy stanu", "Illegal states and state types")),
              p(b(
                "Zasada „make illegal states unrepresentable” mówi, że zamiast dokumentować zakazane kombinacje, trzeba tak dobrać typy, żeby w ogóle nie miały reprezentacji. Struktura <code>Job { status: Status, pid: Option&lt;u32&gt;, exit_code: Option&lt;i32&gt; }</code> pozwala utworzyć zadanie, które jednocześnie jest zakończone i ma PID; enum <code>JobState { Queued, Running { pid: NonZeroU32 }, Finished { exit_code: i32 } }</code> dopuszcza tylko trzy poprawne warianty i wymusza obsługę każdego z nich w <code>match</code>. Gdy przejścia mają być sprawdzane w czasie kompilacji, użyj typów stanu: <code>struct Request&lt;S&gt; { /* pola */, state: PhantomData&lt;S&gt; }</code> z markerami <code>Draft</code>, <code>Sent</code>, <code>Paid</code> — <code>PhantomData&lt;S&gt;</code> nie zajmuje pamięci, a <code>impl Request&lt;Draft&gt;</code> i <code>impl Request&lt;Sent&gt;</code> istnieją tylko dla właściwego stanu.",
                "The “make illegal states unrepresentable” principle says that instead of documenting forbidden combinations, you should choose types so they have no representation at all. A struct <code>Job { status: Status, pid: Option&lt;u32&gt;, exit_code: Option&lt;i32&gt; }</code> lets you create a job that is both finished and has a PID; the enum <code>JobState { Queued, Running { pid: NonZeroU32 }, Finished { exit_code: i32 } }</code> allows only three valid variants and forces a <code>match</code> to handle each one. When transitions should be checked at compile time, use state types: <code>struct Request&lt;S&gt; { /* fields */, state: PhantomData&lt;S&gt; }</code> with markers <code>Draft</code>, <code>Sent</code>, <code>Paid</code> — <code>PhantomData&lt;S&gt;</code> takes no memory, and <code>impl Request&lt;Draft&gt;</code> or <code>impl Request&lt;Sent&gt;</code> exist only for the right state."
              )),
              list(
                b(
                  "<strong>Własność w API.</strong> Funkcje przyjmują to, co najsłabsze, czego potrzebują: <code>&amp;str</code> zamiast <code>String</code>, <code>&amp;[T]</code> zamiast <code>Vec&lt;T&gt;</code>, <code>&amp;Path</code> lub <code>impl AsRef&lt;Path&gt;</code> zamiast <code>&amp;PathBuf</code>. Zwracaj typy własne, żeby wywołujący zdecydował, czy je kopiować.",
                  "<strong>Ownership in APIs.</strong> Functions take the weakest thing they need: <code>&amp;str</code> instead of <code>String</code>, <code>&amp;[T]</code> instead of <code>Vec&lt;T&gt;</code>, <code>&amp;Path</code> or <code>impl AsRef&lt;Path&gt;</code> instead of <code>&amp;PathBuf</code>. Return owned types so the caller decides whether to copy them."
                ),
                b(
                  "<strong>Widoczność.</strong> Domyślnie wszystko jest prywatne; <code>pub(crate)</code> otwiera funkcję tylko dla Twojego crate'a, a <code>pub</code> to zobowiązanie na zawsze (semver!). Pola struktur zostawiaj prywatne i modyfikuj je przez metody, żeby niezmienniki przetrwały.",
                  "<strong>Visibility.</strong> Everything is private by default; <code>pub(crate)</code> opens a function only to your crate, and <code>pub</code> is a commitment forever (semver!). Keep struct fields private and change them through methods so invariants survive."
                ),
                b(
                  "<strong>Konwersje i domyślności.</strong> Zamiast własnych konstruktorów w rodzaju <code>from_str</code> implementuj <code>From</code> i <code>TryFrom</code>; do konwersji z tekstu służy <code>FromStr</code>, a gdy istnieje sensowna wartość początkowa — <code>Default</code> (albo <code>#[derive(Default)]</code>).",
                  "<strong>Conversions and defaults.</strong> Instead of custom <code>from_str</code>-style constructors implement <code>From</code> and <code>TryFrom</code>; use <code>FromStr</code> for parsing text, and <code>Default</code> (or <code>#[derive(Default)]</code>) when there is a sensible initial value."
                ),
                b(
                  "<strong><code>Deref</code> tylko tam, gdzie pasuje.</strong> Przeciążaj <code>Deref</code> dla inteligentnych wskaźników i wrapperów (<code>Box</code>, <code>Arc</code>, <code>String</code> → <code>str</code>), a nie po to, by udawać dziedziczenie. Newtype nie powinien „udawać” <code>String</code> przez <code>Deref</code> — od tego są jawne metody.",
                  "<strong><code>Deref</code> only where it fits.</strong> Implement <code>Deref</code> for smart pointers and wrappers (<code>Box</code>, <code>Arc</code>, <code>String</code> → <code>str</code>), and not to imitate inheritance. A newtype should not “pretend” to be a <code>String</code> via <code>Deref</code> — that is what explicit methods are for."
                ),
                b(
                  "<strong>Dokumentacja jako część API.</strong> Komentarz <code>///</code> z sekcjami <code># Examples</code>, <code># Errors</code> i <code># Panics</code> opisuje kontrakt. Przykłady w <code># Examples</code> są kompilowane i uruchamiane przez <code>cargo test --doc</code>, więc nie mogą się zdezaktualizować. <code>#[must_use]</code> pilnuje, by nikt nie zignorował wyniku, a <code>#[non_exhaustive]</code> rezerwuje prawo do dodania wariantów lub pól bez łamania semver.",
                  "<strong>Documentation as part of the API.</strong> A <code>///</code> comment with <code># Examples</code>, <code># Errors</code> and <code># Panics</code> sections describes the contract. Examples in <code># Examples</code> are compiled and run by <code>cargo test --doc</code>, so they cannot go stale. <code>#[must_use]</code> stops callers from ignoring a result, and <code>#[non_exhaustive]</code> reserves the right to add variants or fields without breaking semver."
                )
              ),
              warn(b(
                "Trzy klasyczne błędy projektowe: publiczne pola struktur (każda zmiana niezmiennika staje się breaking change), <code>Deref</code> do współdzielenia metod zamiast kompozycji oraz przyjmowanie <code>&amp;String</code> i <code>&amp;Vec&lt;T&gt;</code> w parametrach. Do tego dochodzi <code>clone()</code> wstawiane tylko po to, żeby uciszyć borrow checker — zwykle oznacza, że funkcja powinna przyjąć referencję albo zwrócić wartość, zamiast kopiować dane.",
                "Three classic design mistakes: public struct fields (every invariant change becomes a breaking change), <code>Deref</code> used to share methods instead of composition, and taking <code>&amp;String</code> or <code>&amp;Vec&lt;T&gt;</code> as parameters. Add to that <code>clone()</code> inserted just to silence the borrow checker — it usually means the function should take a reference or return a value instead of copying data."
              )),
              exercise(b("API koszyka jako kontrakt", "A shopping-cart API as a contract"), b(
                "Stwórz bibliotekę (<code>cargo new --lib shop</code>) z typami <code>Sku</code> (newtype na <code>String</code>, walidowany w <code>TryFrom&lt;&amp;str&gt;</code>), <code>Quantity</code> (newtype na <code>NonZeroU16</code>) i <code>Money</code> (newtype na <code>i64</code> w groszach). Zamówienie oprzyj na enumie stanu albo typie stanu z <code>PhantomData</code>: <code>Draft</code> nie może mieć daty opłacenia, a <code>Paid</code> musi ją mieć. Dodaj komentarze <code>///</code> z przykładami do publicznych elementów.",
                "Create a library (<code>cargo new --lib shop</code>) with <code>Sku</code> (a newtype over <code>String</code>, validated in <code>TryFrom&lt;&amp;str&gt;</code>), <code>Quantity</code> (a newtype over <code>NonZeroU16</code>) and <code>Money</code> (a newtype over <code>i64</code> in cents). Build the order on a state enum or a state type with <code>PhantomData</code>: <code>Draft</code> cannot have a paid date, and <code>Paid</code> must have one. Add <code>///</code> comments with examples to the public items."
              ),
                b(
                  "<code>Quantity</code> nie może być zerowa, a dodanie <code>Money</code> do <code>Quantity</code> nie kompiluje się.",
                  "<code>Quantity</code> cannot be zero, and adding <code>Money</code> to <code>Quantity</code> does not compile."
                ),
                b(
                  "Stan zamówienia jest enumem albo typem stanu z <code>PhantomData</code>; niemożliwa kombinacja (np. szkic z datą opłacenia) nie ma reprezentacji w typach.",
                  "The order state is an enum or a state type with <code>PhantomData</code>; an impossible combination (e.g. a draft with a paid date) has no representation in the types."
                ),
                b(
                  "Publiczne API nie eksponuje pól struktur, używa <code>From</code>/<code>TryFrom</code> i <code>Default</code> tam, gdzie to ma sens, a <code>cargo test --doc</code> oraz <code>cargo doc --no-deps</code> przechodzą.",
                  "The public API does not expose struct fields, uses <code>From</code>/<code>TryFrom</code> and <code>Default</code> where it makes sense, and <code>cargo test --doc</code> plus <code>cargo doc --no-deps</code> pass."
                ))
            ]),
          l("s10-02", b("Wydajność bez zgadywania", "Performance without guessing"), 80, 80,
            b(
              "Zero-cost abstractions, alokacje, Cow, benchmarki criterion i profilowanie zamiast przeczucia.",
              "Zero-cost abstractions, allocations, Cow, criterion benchmarks and profiling instead of gut feeling."
            ), [
              lead(b(
                "Wydajność w Rust to eksperyment, nie religia: stawiasz hipotezę, mierzysz, zmieniasz jedną rzecz i mierzysz ponownie. Kompilator z reguły zamienia iteratory, domknięcia i generyki na kod tak dobry jak ręczna pętla, więc największe zyski zwykle przychodzą z algorytmu, mniejszej liczby alokacji i lepszego wykorzystania pamięci podręcznej — nie z drobnych sztuczek.",
                "Performance in Rust is an experiment, not a religion: you form a hypothesis, measure, change one thing and measure again. The compiler usually turns iterators, closures and generics into code as good as a hand-written loop, so the biggest wins usually come from algorithms, fewer allocations and better cache use — not from micro-tricks."
              )),
              p(b(
                "Iteratory, domknięcia i generyki to <em>zero-cost abstractions</em>: <code>values.iter().filter(...).map(...).sum()</code> kompiluje się do pętli z tym samym kodem maszynowym co ręczny <code>for</code>, bo monomorfizacja zachodzi przed optymalizacją. Sprawdzanie granic zwykle znika, gdy kompilator widzi, że indeks mieści się w długości. <code>#[inline]</code> ma znaczenie głównie dla małych funkcji wywoływanych między crate'ami (generyki są monomorfizowane i mogą być inlinowane bez niego); nie oznaczaj <code>#[inline(always)]</code> hurtowo, bo utrudnia to debugowanie i zwiększa rozmiar kodu.",
                "Iterators, closures and generics are <em>zero-cost abstractions</em>: <code>values.iter().filter(...).map(...).sum()</code> compiles to a loop with the same machine code as a hand-written <code>for</code>, because monomorphization happens before optimisation. Bounds checks usually disappear when the compiler can see the index is within the length. <code>#[inline]</code> matters mainly for small functions called across crates (generics are monomorphized and can be inlined without it); do not sprinkle <code>#[inline(always)]</code> everywhere, as it hurts debugging and grows code size."
              )),
              code("Rust", b("Cow i rezerwacja pamięci", "Cow and reserving capacity"), `use std::borrow::Cow;

fn normalize(input: &str) -> Cow<'_, str> {
    let trimmed = input.trim();
    if trimmed.bytes().all(|b| !b.is_ascii_uppercase()) {
        Cow::Borrowed(trimmed)
    } else {
        Cow::Owned(trimmed.to_ascii_lowercase())
    }
}

fn squares(n: usize) -> Vec<u64> {
    let mut out = Vec::with_capacity(n);
    out.extend((0..n as u64).map(|x| x * x));
    out
}

fn main() {
    let borrowed: Cow<'_, str> = normalize("  rust  ");
    let owned = normalize("RUST");
    println!("{borrowed:?} {owned:?} {}", squares(5).len());
}`),
              h(b("Alokacje i profile", "Allocations and profiles")),
              list(
                b(
                  "<strong>Rezerwuj z góry.</strong> <code>Vec::with_capacity(n)</code>, <code>String::with_capacity(n)</code> i <code>reserve</code> eliminują wielokrotne realokacje przy wstawianiu znanej liczby elementów. <code>extend</code> z iteratorem, który zna swój <code>size_hint</code> (np. <code>map</code> na zakresie), często rezerwuje pamięć sam.",
                  "<strong>Reserve up front.</strong> <code>Vec::with_capacity(n)</code>, <code>String::with_capacity(n)</code> and <code>reserve</code> remove repeated reallocations when the number of elements is known. <code>extend</code> with an iterator that knows its <code>size_hint</code> (e.g. <code>map</code> over a range) often reserves memory itself."
                ),
                b(
                  "<strong><code>&amp;str</code> vs <code>String</code>.</strong> Funkcje tylko czytające przyjmują <code>&amp;str</code>, a zwracają <code>String</code> jedynie wtedy, gdy naprawdę tworzą nowy tekst. W strukturach trzymaj <code>String</code> albo <code>Box&lt;str&gt;</code>, gdy dane są własne, i <code>Arc&lt;str&gt;</code>, gdy wiele miejsc współdzieli ten sam niezmienny tekst.",
                  "<strong><code>&amp;str</code> vs <code>String</code>.</strong> Functions that only read take <code>&amp;str</code> and return <code>String</code> only when they really create new text. In structs keep <code>String</code> or <code>Box&lt;str&gt;</code> when data is owned, and <code>Arc&lt;str&gt;</code> when many places share the same immutable text."
                ),
                b(
                  "<strong><code>Cow&lt;'_, str&gt;</code>.</strong> Gdy wynik bywa pożyczką, a bywa nowym tekstem (normalizacja, przycinanie, podmiana fragmentu), <code>Cow</code> pozwala uniknąć alokacji na ścieżce bez zmian i zwrócić własny bufor tylko wtedy, gdy jest potrzebny.",
                  "<strong><code>Cow&lt;'_, str&gt;</code>.</strong> When the result is sometimes a borrow and sometimes new text (normalisation, trimming, replacing a fragment), <code>Cow</code> avoids an allocation on the unchanged path and returns an owned buffer only when needed."
                ),
                b(
                  "<strong>Gorąca pętla.</strong> W pętli wykonującej się miliony razy nie buduj stringów przez <code>format!</code>, nie zbieraj danych do <code>Vec</code> bez potrzeby i nie używaj <code>HashMap</code> tam, gdzie wystarczy tablica. <code>format!</code> do <code>String</code> to zawsze alokacja; zapis do istniejącego <code>String</code> przez <code>write!</code> (trait <code>std::fmt::Write</code>) pozwala tę alokację ograniczyć.",
                  "<strong>Hot loops.</strong> In a loop running millions of times, do not build strings with <code>format!</code>, do not collect into a <code>Vec</code> without need, and do not use a <code>HashMap</code> where an array suffices. <code>format!</code> into <code>String</code> always allocates; writing into an existing <code>String</code> with <code>write!</code> (the <code>std::fmt::Write</code> trait) lets you avoid that allocation."
                ),
                b(
                  "<strong>I/O.</strong> Używaj <code>BufReader</code> i <code>BufWriter</code> (albo <code>read_to_string</code>), bo każde niebuforowane wywołanie to syscall. Dla plików i gniazd wąskim gardłem zwykle jest I/O, a nie pętla w Rust.",
                  "<strong>I/O.</strong> Use <code>BufReader</code> and <code>BufWriter</code> (or <code>read_to_string</code>), because every unbuffered call is a syscall. For files and sockets the bottleneck is usually I/O, not the Rust loop."
                )
              ),
              code("TOML", b("profil release pod pomiary", "a release profile for measurements"), `[profile.release]
opt-level = 3
lto = "thin"
codegen-units = 1
debug = 1`),
              steps(
                b(
                  "<strong>Napisz benchmark.</strong> Dodaj <code>criterion</code> do <code>[dev-dependencies]</code> (<code>cargo add criterion --dev</code>), utwórz plik w <code>benches/</code> z funkcją <code>fn bench(c: &amp;mut criterion::Criterion)</code> i wpis <code>[[bench]]</code> z <code>harness = false</code> w <code>Cargo.toml</code>.",
                  "<strong>Write a benchmark.</strong> Add <code>criterion</code> to <code>[dev-dependencies]</code> (<code>cargo add criterion --dev</code>), create a file in <code>benches/</code> with <code>fn bench(c: &amp;mut criterion::Criterion)</code> and a <code>[[bench]]</code> entry with <code>harness = false</code> in <code>Cargo.toml</code>."
                ),
                b(
                  "<strong>Mierz na realistycznych danych.</strong> Criterion sam dba o rozgrzewkę, liczbę próbek i raport statystyczny. Używaj danych podobnych do produkcyjnych — benchmark na trzech elementach nie powie nic o miliardzie.",
                  "<strong>Measure on realistic data.</strong> Criterion handles warm-up, sample count and a statistical report. Use data similar to production — a benchmark on three elements says nothing about a billion."
                ),
                b(
                  "<strong>Uruchom <code>cargo bench</code></strong> (profil <code>bench</code> dziedziczy po <code>release</code>). Criterion porówna nowy wynik z poprzednim zapisanym w <code>target/criterion</code> i pokaże, czy zmiana jest istotna statystycznie.",
                  "<strong>Run <code>cargo bench</code></strong> (the <code>bench</code> profile inherits from <code>release</code>). Criterion compares the new result with the previous one stored in <code>target/criterion</code> and shows whether the change is statistically significant."
                ),
                b(
                  "<strong>Sprofiliuj, zanim zgadniesz.</strong> Na Linuksie <code>perf record -g</code> oraz <code>cargo flamegraph</code> (narzędzie <code>cargo-flamegraph</code>) pokazują, w których funkcjach naprawdę spędzasz czas; na macOS i Windows służą do tego Instruments i Visual Studio. Z <code>debug = 1</code> w profilu release wykres ma czytelne nazwy funkcji.",
                  "<strong>Profile before guessing.</strong> On Linux <code>perf record -g</code> and <code>cargo flamegraph</code> (the <code>cargo-flamegraph</code> tool) show which functions actually consume time; on macOS and Windows use Instruments and Visual Studio. With <code>debug = 1</code> in the release profile the graph has readable function names."
                ),
                b(
                  "<strong>Zmieniaj po jednej rzeczy.</strong> Po każdej zmianie uruchom benchmark ponownie i zapisz wynik. Optymalizacja, której nie widać w pomiarze, to tylko bardziej skomplikowany kod.",
                  "<strong>Change one thing at a time.</strong> After each change re-run the benchmark and record the result. An optimisation you cannot see in a measurement is just more complicated code."
                )
              ),
              warn(b(
                "Największa pułapka to mierzenie wersji debug — <code>cargo run</code> bez <code>--release</code> potrafi być wielokrotnie wolniejsze i zupełnie inaczej rozkłada koszty. Drugi grzech to optymalizacja bez profilu: strojenie pętli, której nikt nie wykonuje, albo <code>#[inline(always)]</code> na wszystkim. I trzeci: „przyspieszanie” kodu, który nadal robi <code>O(n²)</code> porównań albo kopiuje dane w każdym obiegu pętli — najpierw algorytm i alokacje, potem detale.",
                "The biggest trap is measuring a debug build — <code>cargo run</code> without <code>--release</code> can be many times slower and distributes costs completely differently. The second sin is optimising without a profile: tuning a loop nobody executes, or putting <code>#[inline(always)]</code> on everything. And the third: “speeding up” code that still does <code>O(n²)</code> comparisons or copies data on every iteration — algorithm and allocations first, details later."
              )),
              exercise(b("Benchmark i profil", "Benchmark and profile"), b(
                "W nowym projekcie (<code>cargo new bench_lab</code>) napisz dwie wersje funkcji liczącej słowa w tekście: naiwną (dzielącą tekst przez <code>split_whitespace</code> i budującą <code>HashMap&lt;String, usize&gt;</code> bez rezerwacji) oraz zoptymalizowaną (z <code>with_capacity</code>, wpisami <code>entry</code> lub <code>Cow</code>). Dodaj benchmark criterion w <code>benches/</code> dla dużego tekstu i porównaj czasy przez <code>cargo bench</code>. Zmierz, która alokacja znika, i zapisz wynik przed zmianą oraz po niej.",
                "In a new project (<code>cargo new bench_lab</code>) write two versions of a function that counts words in a text: a naive one (splitting with <code>split_whitespace</code> and building a <code>HashMap&lt;String, usize&gt;</code> without capacity) and an optimised one (with <code>with_capacity</code>, <code>entry</code> or <code>Cow</code>). Add a criterion benchmark in <code>benches/</code> for a large text and compare times with <code>cargo bench</code>. Measure which allocation disappears and record the result before and after the change."
              ),
                b(
                  "Dwie implementacje tej samej funkcji są porównane w benchmarku criterion uruchamianym przez <code>cargo bench</code>.",
                  "The two implementations of the same function are compared in a criterion benchmark run with <code>cargo bench</code>."
                ),
                b(
                  "Benchmark używa dużego, realistycznego wejścia i nie alokuje wejścia w mierzonym fragmencie.",
                  "The benchmark uses a large, realistic input and does not allocate the input inside the measured section."
                ),
                b(
                  "Optymalizacja jest uzasadniona wynikiem benchmarku i profilem (np. <code>perf</code> lub <code>cargo flamegraph</code>), a <code>cargo clippy -- -D warnings</code> przechodzi.",
                  "The optimisation is backed by a benchmark result and a profile (e.g. <code>perf</code> or <code>cargo flamegraph</code>), and <code>cargo clippy -- -D warnings</code> passes."
                ))
            ]),
        ]
      },
      {
        title: b("Jakość i ekosystem", "Quality and ecosystem"),
        lessons: [
          l("s10-03", b("Testowanie i jakość kodu", "Testing and code quality"), 75, 75,
            b(
              "Testy jednostkowe, integracyjne i dokumentacyjne, property testing, clippy, rustfmt i CI, które naprawdę chronią kod.",
              "Unit, integration and doc tests, property testing, clippy, rustfmt and CI that actually protect your code."
            ), [
              lead(b(
                "Testy to wykonywalna specyfikacja: opisują, co kod ma robić, i chronią Cię przed regresjami przy każdej kolejnej zmianie. Rust daje wygodną infrastrukturę w standardowym toolchainie — <code>cargo test</code> uruchamia testy jednostkowe, integracyjne i dokumentacyjne, a <code>clippy</code> i <code>rustfmt</code> pilnują reszty jakości.",
                "Tests are an executable specification: they describe what the code should do and protect you from regressions with every later change. Rust provides convenient infrastructure in the standard toolchain — <code>cargo test</code> runs unit, integration and doc tests, while <code>clippy</code> and <code>rustfmt</code> guard the rest of code quality."
              )),
              h(b("Trzy poziomy testów w Cargo", "Three levels of tests in Cargo")),
              list(
                b(
                  "<strong>Testy jednostkowe</strong> mieszkają w tym samym pliku co kod, w module <code>#[cfg(test)] mod tests</code>. Dzięki <code>use super::*;</code> widzą prywatne funkcje i strukturę, więc testują pojedyncze jednostki oraz przypadki brzegowe. Moduł znika z kompilacji binarnej, bo <code>cfg(test)</code> jest aktywne tylko przy <code>cargo test</code>.",
                  "<strong>Unit tests</strong> live in the same file as the code, inside <code>#[cfg(test)] mod tests</code>. With <code>use super::*;</code> they see private functions and structure, so they test single units and edge cases. The module disappears from the binary because <code>cfg(test)</code> is only active under <code>cargo test</code>."
                ),
                b(
                  "<strong>Testy integracyjne</strong> leżą w katalogu <code>tests/</code> (każdy plik to osobny crate) i korzystają wyłącznie z publicznego API biblioteki. To testy z perspektywy użytkownika: sprawdzają kontrakty, a nie implementację.",
                  "<strong>Integration tests</strong> live in the <code>tests/</code> directory (each file is a separate crate) and use only the library's public API. They test from the user's perspective: they check contracts, not implementation."
                ),
                b(
                  "<strong>Testy dokumentacyjne</strong> to przykłady w komentarzach <code>///</code>, które <code>cargo test --doc</code> (dla crate'ów bibliotecznych uruchamiane też przez <code>cargo test</code>) kompiluje jako osobny program i wykonuje. Dzięki temu dokumentacja nie może się rozjechać z kodem, a błędny przykład jest zwykłym błędem testu.",
                  "<strong>Doc tests</strong> are examples in <code>///</code> comments that <code>cargo test --doc</code> (also run by <code>cargo test</code> for library crates) compiles as a separate program and executes. This keeps documentation from drifting away from the code, and a broken example is just a failing test."
                ),
                b(
                  "<strong>Testowanie błędów</strong> jest równie ważne jak ścieżka sukcesu: porównuj <code>Result</code> przez <code>assert_eq!</code>, dopasowuj warianty przez <code>matches!</code> i sprawdzaj, że błąd niesie właściwe dane, a nie tylko „jakiś błąd”.",
                  "<strong>Testing errors</strong> is as important as the happy path: compare <code>Result</code> with <code>assert_eq!</code>, match variants with <code>matches!</code> and check that the error carries the right data, not just “some error”."
                )
              ),
              code("Rust", b("parse_port z testami jednostkowymi", "parse_port with unit tests"), `#[derive(Debug, PartialEq, Eq)]
pub enum PortError { Empty, NotANumber, OutOfRange }
pub fn parse_port(input: &str) -> Result<u16, PortError> {
    let trimmed = input.trim();
    if trimmed.is_empty() {
        return Err(PortError::Empty);
    }
    let value: u16 = trimmed.parse().map_err(|_| PortError::NotANumber)?;
    if value == 0 { Err(PortError::OutOfRange) } else { Ok(value) }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn parses_a_valid_port() {
        assert_eq!(parse_port(" 8080 "), Ok(8080));
    }
    #[test]
    fn rejects_bad_input() {
        assert_eq!(parse_port("0"), Err(PortError::OutOfRange));
        assert!(matches!(parse_port("abc"), Err(PortError::NotANumber)));
    }
}`),
              h(b("Property testing, jakość i CI", "Property testing, quality and CI")),
              list(
                b(
                  "<strong>Property testing.</strong> <code>proptest</code> (lub <code>quickcheck</code>) generuje losowe dane i sprawdza własności, np. „dla każdego <code>n</code> z zakresu 1–65535 funkcja <code>parse_port(&amp;n.to_string())</code> zwraca <code>Ok(n)</code>”. Gdy test znajdzie kontrprzykład, zapisuje go i pozwala odtworzyć błąd.",
                  "<strong>Property testing.</strong> <code>proptest</code> (or <code>quickcheck</code>) generates random data and checks properties, e.g. “for every <code>n</code> in 1–65535, <code>parse_port(&amp;n.to_string())</code> returns <code>Ok(n)</code>”. When a test finds a counterexample, it saves it and lets you reproduce the failure."
                ),
                b(
                  "<strong>Clippy.</strong> <code>cargo clippy --all-targets --all-features -- -D warnings</code> traktuje ostrzeżenia lintera jak błędy. Pokazuje idiomatyczne uproszczenia, wykrywa typowe pułapki (<code>clone</code> na <code>Copy</code>, niepotrzebne <code>collect</code>, zapomniane <code>?</code>) i w CI pilnuje, żeby dług nie rósł.",
                  "<strong>Clippy.</strong> <code>cargo clippy --all-targets --all-features -- -D warnings</code> treats linter warnings as errors. It suggests idiomatic simplifications, catches common pitfalls (<code>clone</code> on <code>Copy</code>, needless <code>collect</code>, a forgotten <code>?</code>) and stops the debt from growing in CI."
                ),
                b(
                  "<strong>Formatowanie.</strong> <code>cargo fmt --all -- --check</code> w CI kończy spory o formatowanie: kod albo jest zgodny z <code>rustfmt</code>, albo pipeline się czerwieni. Lokalnie wystarczy <code>cargo fmt</code> i <code>rustfmt.toml</code> z kilkoma opcjami, jeśli zespół tego potrzebuje.",
                  "<strong>Formatting.</strong> <code>cargo fmt --all -- --check</code> in CI ends formatting arguments: code is either consistent with <code>rustfmt</code> or the pipeline goes red. Locally <code>cargo fmt</code> is enough, plus a <code>rustfmt.toml</code> with a few options if the team needs it."
                ),
                b(
                  "<strong>Fuzzing.</strong> <code>cargo fuzz</code> (wymaga toolchainu nightly i <code>cargo install cargo-fuzz</code>) karmi parser losowymi bajtami w poszukiwaniu panik i UB. Sprawdzaj nim kod przyjmujący niezaufane dane: parsery, dekodery, protokoły. W zwykłym CI wystarczy krótki przebieg, dłuższe kampanie uruchamiaj nocami albo na serwerze.",
                  "<strong>Fuzzing.</strong> <code>cargo fuzz</code> (requires the nightly toolchain and <code>cargo install cargo-fuzz</code>) feeds a parser random bytes looking for panics and UB. Use it for code that accepts untrusted input: parsers, decoders, protocols. A short run is enough in regular CI; run longer campaigns overnight or on a server."
                ),
                b(
                  "<strong>CI.</strong> Jeden workflow na każdy push: format, clippy, testy w wersji debug i release oraz testy dokumentacyjne. Macierz wersji Rusta (stable i najnowszy nightly, jeśli używasz <code>cargo fuzz</code> lub Miri) łapie zmiany w kompilatorze, zanim zrobią to użytkownicy.",
                  "<strong>CI.</strong> One workflow per push: format, clippy, tests in debug and release, and doc tests. A Rust version matrix (stable plus the latest nightly if you use <code>cargo fuzz</code> or Miri) catches compiler changes before your users do."
                )
              ),
              code("Bash", b("kolejność kroków w CI", "the order of steps in CI"), `cargo fmt --all -- --check
cargo clippy --all-targets --all-features -- -D warnings
cargo test --all-features
cargo test --release --all-features
cargo test --doc --all-features
cargo doc --no-deps --all-features`),
              warn(b(
                "Test, który niczego nie sprawdza, jest gorszy niż brak testu, bo daje fałszywe poczucie bezpieczeństwa. Unikaj testów zależnych od czasu, kolejności uruchamiania i prawdziwej sieci; nie używaj <code>#[should_panic]</code> bez <code>expected</code>, bo przechodzi przy każdej panice; nie wyciszaj <code>#[allow(clippy::...)]</code> w całym crate, tylko punktowo z komentarzem. I pamiętaj: <code>assert!(result.is_ok())</code> bez sprawdzenia wartości zwykle przegapia połowę błędów.",
                "A test that asserts nothing is worse than no test, because it gives a false sense of safety. Avoid tests that depend on time, execution order or the real network; do not use <code>#[should_panic]</code> without <code>expected</code>, because it passes on any panic; do not silence <code>#[allow(clippy::...)]</code> crate-wide, only pointwise with a comment. And remember: <code>assert!(result.is_ok())</code> without checking the value usually misses half the bugs."
              )),
              exercise(b("Zestaw testów i pipeline CI", "A test suite and a CI pipeline"), b(
                "Do biblioteki <code>shop</code> z poprzedniej lekcji (albo do nowego crate'a <code>cargo new --lib textstat</code>) dopisz: testy jednostkowe w <code>#[cfg(test)]</code>, plik <code>tests/api.rs</code> testujący publiczne API, testy dokumentacyjne <code>///</code> z <code># Examples</code> oraz test property na <code>proptest</code>. Dodaj plik <code>.github/workflows/ci.yml</code> (albo skrypt CI dowolnego dostawcy) z krokiem formatowania, clippy i <code>cargo test --all-features</code>.",
                "Add to the <code>shop</code> library from the previous lesson (or to a new <code>cargo new --lib textstat</code> crate): unit tests inside <code>#[cfg(test)]</code>, a <code>tests/api.rs</code> file testing the public API, <code>///</code> doc tests with <code># Examples</code>, and a property test with <code>proptest</code>. Add a <code>.github/workflows/ci.yml</code> file (or any CI provider's script) with a formatting step, clippy and <code>cargo test --all-features</code>."
              ),
                b(
                  "Testy jednostkowe, integracyjne i dokumentacyjne uruchamiają się jednym <code>cargo test --all-features</code> i pokrywają zarówno sukces, jak i błędy.",
                  "Unit, integration and doc tests all run with a single <code>cargo test --all-features</code> and cover both success and error paths."
                ),
                b(
                  "Test property na <code>proptest</code> sprawdza własność, która zachodzi dla setek losowych danych (np. round-trip <code>Display</code> i <code>FromStr</code>).",
                  "The <code>proptest</code> property test checks a property that holds for hundreds of random inputs (e.g. a <code>Display</code>/<code>FromStr</code> round trip)."
                ),
                b(
                  "Pipeline CI uruchamia <code>cargo fmt --all -- --check</code>, <code>cargo clippy --all-targets --all-features -- -D warnings</code> i <code>cargo test --all-features</code>.",
                  "The CI pipeline runs <code>cargo fmt --all -- --check</code>, <code>cargo clippy --all-targets --all-features -- -D warnings</code> and <code>cargo test --all-features</code>."
                ))
            ]),
          l("s10-04", b("Ekosystem i dalsza droga", "The ecosystem and the road ahead"), 70, 70,
            b(
              "crates.io, semver, feature flags, workspace, no_std, WASM, CLI, web, bazy danych i plan dalszej nauki.",
              "crates.io, semver, feature flags, workspaces, no_std, WASM, CLIs, web, databases and a plan for further study."
            ), [
              lead(b(
                "Język to połowa historii; drugą połową jest ekosystem: crates.io, Cargo z feature flagami i workspace'ami oraz biblioteki, które stały się standardem w swoich dziedzinach. Ta lekcja jest mapą, a nie kursem każdej biblioteki — ma dać Ci orientację i plan na kolejne miesiące.",
                "The language is half the story; the other half is the ecosystem: crates.io, Cargo with feature flags and workspaces, and the libraries that have become standard in their domains. This lesson is a map, not a course on every library — it should give you orientation and a plan for the coming months."
              )),
              p(b(
                "Wersje crate'ów w crates.io podlegają semver (<code>MAJOR.MINOR.PATCH</code>). Zapis <code>\"1.4\"</code> w <code>Cargo.toml</code> oznacza <code>&gt;=1.4.0, &lt;2.0.0</code>, a <code>cargo update</code> podnosi wersję tylko w tych granicach. Wersje <code>0.x</code> są traktowane specjalnie: <code>0.2.1</code> i <code>0.3.0</code> mogą być niekompatybilne, a <code>\"0.2\"</code> pozwala tylko na <code>0.2.y</code>. <code>Cargo.lock</code> przypina dokładne wersje — commituj go w aplikacjach i binarkach; w bibliotekach to decyzja zespołu, choć coraz więcej zespołów też trzyma go w repozytorium. Przydają się <code>cargo add</code>, <code>cargo tree</code> (skąd ta zależność?) oraz <code>cargo audit</code> lub <code>cargo deny</code> w CI. <strong>Feature flags</strong> to warunkowa kompilacja (<code>#[cfg(feature = \"json\")]</code>, zależności <code>optional = true</code> i składnia <code>dep:nazwa</code>): cechy powinny być addytywne, czyli włączenie dodatkowej flagi nie może psuć kodu. Workspace daje jedno <code>workspace = true</code> dla wspólnych zależności i jeden <code>Cargo.lock</code> dla wielu crate'ów.",
                "Crate versions on crates.io follow semver (<code>MAJOR.MINOR.PATCH</code>). The requirement <code>\"1.4\"</code> in <code>Cargo.toml</code> means <code>&gt;=1.4.0, &lt;2.0.0</code>, and <code>cargo update</code> only moves within those bounds. Versions <code>0.x</code> are treated specially: <code>0.2.1</code> and <code>0.3.0</code> may be incompatible, and <code>\"0.2\"</code> only allows <code>0.2.y</code>. <code>Cargo.lock</code> pins exact versions — commit it in applications and binaries; in libraries it is a team decision, though more and more teams keep it in the repository too. <code>cargo add</code>, <code>cargo tree</code> (where does this dependency come from?) and <code>cargo audit</code> or <code>cargo deny</code> in CI are useful as well. <strong>Feature flags</strong> are conditional compilation (<code>#[cfg(feature = \"json\")]</code>, <code>optional = true</code> dependencies and the <code>dep:name</code> syntax): features should be additive, meaning enabling an extra flag must not break code. A workspace gives you one <code>workspace = true</code> for shared dependencies and one <code>Cargo.lock</code> for many crates."
              )),
              code("TOML", b("workspace i feature flagi", "workspace and feature flags"), `# Workspace root Cargo.toml
[workspace]
members = ["engine", "cli"]
resolver = "2"

[workspace.dependencies]
serde = { version = "1", features = ["derive"] }
serde_json = "1"

# engine/Cargo.toml
[package]
name = "engine"
version = "0.2.0"
edition = "2021"

[features]
default = ["std"]
std = []
json = ["dep:serde", "dep:serde_json"]

[dependencies]
serde = { workspace = true, optional = true }
serde_json = { workspace = true, optional = true }`),
              h(b("Gdzie Rusta używać", "Where Rust fits")),
              list(
                b(
                  "<strong>CLI.</strong> <code>clap</code> z funkcją <code>derive</code> zamienia strukturę w parser argumentów z pomocą i walidacją; do interfejsów terminalowych służy <code>ratatui</code>, do kolorowego wyjścia <code>owo-colors</code> lub <code>anstream</code>.",
                  "<strong>CLI.</strong> <code>clap</code> with the <code>derive</code> feature turns a struct into an argument parser with help and validation; <code>ratatui</code> is for terminal UIs, <code>owo-colors</code> or <code>anstream</code> for coloured output."
                ),
                b(
                  "<strong>Web i HTTP.</strong> <code>axum</code> (oparty o <code>tokio</code> i <code>tower</code>) to obecnie najpopularniejszy wybór do API; <code>actix-web</code> i <code>rocket</code> to dojrzałe alternatywy. Wszystkie działają asynchronicznie i dobrze komponują się z <code>serde</code>.",
                  "<strong>Web and HTTP.</strong> <code>axum</code> (built on <code>tokio</code> and <code>tower</code>) is currently the most popular choice for APIs; <code>actix-web</code> and <code>rocket</code> are mature alternatives. All are asynchronous and compose well with <code>serde</code>."
                ),
                b(
                  "<strong>Bazy danych.</strong> <code>sqlx</code> to asynchroniczny klient z makrami sprawdzającymi zapytania SQL w czasie kompilacji (albo podczas <code>cargo test</code>); <code>diesel</code> to dojrzały ORM z własnym DSL zapytań i narzędziami do schematu. Wybór zależy od tego, czy wolisz pełny SQL, czy typowany builder.",
                  "<strong>Databases.</strong> <code>sqlx</code> is an asynchronous client with macros that check SQL queries at compile time (or during <code>cargo test</code>); <code>diesel</code> is a mature ORM with its own query DSL and schema tooling. The choice depends on whether you prefer full SQL or a typed builder."
                ),
                b(
                  "<strong>Serializacja.</strong> <code>serde</code> z <code>#[derive(Serialize, Deserialize)]</code> plus formaty: <code>serde_json</code>, <code>toml</code>, <code>bincode</code> lub <code>postcard</code>. To najczęściej pobierany crate w ekosystemie i de facto standard wymiany danych.",
                  "<strong>Serialization.</strong> <code>serde</code> with <code>#[derive(Serialize, Deserialize)]</code> plus formats: <code>serde_json</code>, <code>toml</code>, <code>bincode</code> or <code>postcard</code>. It is the most downloaded crate in the ecosystem and the de facto standard for data exchange."
                ),
                b(
                  "<strong>Async.</strong> <code>tokio</code> jest domyślnym runtime'em (serwer, timery, kanały, I/O, <code>spawn_blocking</code>); <code>smol</code> bywa lżejszy, ale biblioteki pisze się głównie pod <code>tokio</code>. Do równoległego przetwarzania danych na CPU służy <code>rayon</code>.",
                  "<strong>Async.</strong> <code>tokio</code> is the default runtime (server, timers, channels, I/O, <code>spawn_blocking</code>); <code>smol</code> can be lighter, but libraries are mostly written for <code>tokio</code>. For CPU-bound data parallelism use <code>rayon</code>."
                ),
                b(
                  "<strong><code>no_std</code> i embedded.</strong> Bez standardowej biblioteki (z <code>core</code>, opcjonalnie <code>alloc</code>) pisze się firmware na mikrokontrolery: <code>embedded-hal</code> definiuje wspólne traity dla sterowników, a <code>cortex-m</code>/<code>cortex-m-rt</code>, <code>esp-hal</code> i <code>rp-hal</code> obsługują konkretne rodziny układów. To także świat, w którym <code>unsafe</code> i <code>#[repr(C)]</code> są codziennością.",
                  "<strong><code>no_std</code> and embedded.</strong> Without the standard library (only <code>core</code>, optionally <code>alloc</code>) you write firmware for microcontrollers: <code>embedded-hal</code> defines shared traits for drivers, while <code>cortex-m</code>/<code>cortex-m-rt</code>, <code>esp-hal</code> and <code>rp-hal</code> support specific chip families. It is also a world where <code>unsafe</code> and <code>#[repr(C)]</code> are everyday tools."
                ),
                b(
                  "<strong>WASM.</strong> <code>wasm-bindgen</code> i <code>wasm-pack</code> kompilują Rusta do WebAssembly i generują klej dla JavaScriptu; <code>leptos</code>, <code>yew</code> lub <code>dioxus</code> pozwalają pisać frontend w Ruście. Rust w WASM używa się też po stronie serwera (wtyczki, edge computing).",
                  "<strong>WASM.</strong> <code>wasm-bindgen</code> and <code>wasm-pack</code> compile Rust to WebAssembly and generate JavaScript glue; <code>leptos</code>, <code>yew</code> or <code>dioxus</code> let you write frontends in Rust. Rust in WASM is also used server-side (plugins, edge computing)."
                )
              ),
              h(b("Źródła i plan dalszej nauki", "Sources and a plan for further study")),
              list(
                b(
                  "<strong>The Rust Programming Language</strong> („książka”, <code>doc.rust-lang.org/book</code>) — najlepszy podręcznik od podstaw; wróć do rozdziałów o własności, traitach i inteligentnych wskaźnikach, teraz czytają się inaczej.",
                  "<strong>The Rust Programming Language</strong> (the “book”, <code>doc.rust-lang.org/book</code>) — the best textbook from scratch; revisit the chapters on ownership, traits and smart pointers, they read differently now."
                ),
                b(
                  "<strong>Rust by Example</strong> (<code>doc.rust-lang.org/rust-by-example</code>) — przykłady dla każdego tematu, dobre do szybkiego przypomnienia składni, oraz <strong>Rustonomicon</strong> (<code>doc.rust-lang.org/nomicon</code>) — obowiązkowa lektura, jeśli piszesz <code>unsafe</code> na serio.",
                  "<strong>Rust by Example</strong> (<code>doc.rust-lang.org/rust-by-example</code>) — examples for every topic, good for a quick syntax refresher, and the <strong>Rustonomicon</strong> (<code>doc.rust-lang.org/nomicon</code>) — required reading if you write <code>unsafe</code> in earnest."
                ),
                b(
                  "<strong>Dokumentacja standardowej biblioteki</strong> (<code>doc.rust-lang.org/std</code>) i <strong>Rust Reference</strong> (<code>doc.rust-lang.org/reference</code>) — pierwsze miejsce, gdy zastanawiasz się, jak działa metoda albo co gwarantuje język. Dokumentację zależności otwierasz przez <code>cargo doc --open</code>.",
                  "<strong>The standard library docs</strong> (<code>doc.rust-lang.org/std</code>) and the <strong>Rust Reference</strong> (<code>doc.rust-lang.org/reference</code>) — the first stop when you wonder how a method works or what the language guarantees. Open your dependencies' docs with <code>cargo doc --open</code>."
                ),
                b(
                  "<strong>Wydania i społeczność.</strong> Rust wydaje nową wersję co sześć tygodni — śledź wpisy na <code>blog.rust-lang.org</code> i przegląd <em>This Week in Rust</em>. Gdy trafisz na niezrozumiały błąd kompilatora, <code>rustc --explain KOD</code> i <code>cargo clippy</code> zwykle wystarczą.",
                  "<strong>Releases and community.</strong> Rust ships a new version every six weeks — follow the posts on <code>blog.rust-lang.org</code> and the <em>This Week in Rust</em> digest. When a compiler error puzzles you, <code>rustc --explain CODE</code> and <code>cargo clippy</code> usually suffice."
                ),
                b(
                  "<strong>Czytaj źródła.</strong> W <code>docs.rs</code> każda pozycja ma link „source”; czytanie implementacji <code>Option</code>, <code>Vec</code> albo małego crate'a uczy więcej niż dziesięć artykułów. Zaczynaj od małych, dobrze udokumentowanych bibliotek i zaglądaj do ich testów.",
                  "<strong>Read the source.</strong> On <code>docs.rs</code> every item has a “source” link; reading the implementation of <code>Option</code>, <code>Vec</code> or a small crate teaches more than ten articles. Start with small, well-documented libraries and look at their tests."
                ),
                b(
                  "<strong>Praktyka.</strong> Zbuduj trzy projekty rosnącej skali: narzędzie CLI, usługę HTTP z bazą danych i coś ze swojej dziedziny (embedded, WASM, gamedev, narzędzia deweloperskie). Potem znajdź projekt open source z etykietą „good first issue” i wyślij pierwszy pull request.",
                  "<strong>Practice.</strong> Build three projects of growing scale: a CLI tool, an HTTP service with a database and something from your own domain (embedded, WASM, gamedev, developer tooling). Then find an open-source project with a “good first issue” label and send your first pull request."
                )
              ),
              tip(b("Plan na najbliższy miesiąc", "A plan for the next month"), b(
                "Wybierz jedną dziedzinę i jeden projekt, który rozwiąże Twój realny problem — to trzyma motywację lepiej niż kolejny tutorial. Zanim dodasz zależność, sprawdź jej ostatnie wydanie, liczbę pobrań, otwarte issues i to, czy działa z Twoją wersją Rusta. Domykaj pętle: każdą nową rzecz w projekcie (feature flagę, eksport C, benchmark) obejmij testem albo pomiarem, a po dwóch tygodniach wróć do notatek i zaplanuj następny krok.",
                "Pick one domain and one project that solves a real problem of yours — that keeps motivation better than another tutorial. Before adding a dependency, check its latest release, download count, open issues and whether it works with your Rust version. Close the loops: cover every new thing in the project (a feature flag, a C export, a benchmark) with a test or a measurement, and after two weeks return to your notes and plan the next step."
              )),
              exercise(b("Workspace z feature flagą i CLI", "A workspace with a feature flag and a CLI"), b(
                "Zbuduj workspace z crate'em bibliotecznym <code>engine</code> i binarnym <code>cli</code> (z <code>clap</code> w trybie <code>derive</code>). Biblioteka ma opcjonalne zależności <code>serde</code> i <code>serde_json</code> pod feature'em <code>json</code> (domyślnie wyłączonym) oraz funkcję <code>encode</code> dostępną w obu konfiguracjach. W <code>README.md</code> opisz politykę wersjonowania, feature flagi i źródła, z których będziesz dalej korzystać.",
                "Build a workspace with a library crate <code>engine</code> and a binary crate <code>cli</code> (using <code>clap</code> in <code>derive</code> mode). The library should have optional <code>serde</code> and <code>serde_json</code> dependencies behind a <code>json</code> feature (off by default) and an <code>encode</code> function available in both configurations. In <code>README.md</code> describe the versioning policy, the feature flags and the sources you will keep using."
              ),
                b(
                  "Workspace ma dwa crate'y, <code>cli</code> zależy od <code>engine</code> przez <code>path</code>, a <code>cargo run -p cli</code> wypisuje argumenty sparsowane przez <code>clap</code>.",
                  "The workspace has two crates, <code>cli</code> depends on <code>engine</code> via <code>path</code>, and <code>cargo run -p cli</code> prints arguments parsed by <code>clap</code>."
                ),
                b(
                  "Feature <code>json</code> jest domyślnie wyłączony; <code>cargo test --workspace</code> i <code>cargo test --workspace --all-features</code> oba przechodzą.",
                  "The <code>json</code> feature is off by default; <code>cargo test --workspace</code> and <code>cargo test --workspace --all-features</code> both pass."
                ),
                b(
                  "<code>README.md</code> opisuje semver, listę feature flag z przykładami uruchomienia oraz źródła (książka, <code>docs.rs</code>, Rust by Example) i plan następnego projektu.",
                  "<code>README.md</code> describes semver, the list of feature flags with run examples, the sources (the book, <code>docs.rs</code>, Rust by Example) and the plan for the next project."
                ))
            ])
        ]
      },
    ],
    project: {
      title: b("Twoje narzędzie w duchu ninja", "Your ninja-grade tool"),
      text: b(
        "Zbuduj od zera małe, ale kompletne narzędzie: workspace z biblioteką i CLI (<code>clap</code>), które parsuje ustalony format tekstowy (np. logi albo pliki konfiguracyjne). Publiczne API ma mieć newtype'y i enum stanu zamiast booleanów, feature flagę zmieniającą format wyjścia, benchmark criterion w <code>benches/</code>, testy jednostkowe, integracyjne i dokumentacyjne oraz workflow CI. To projekt do własnego repozytorium — platforma nie kompiluje kodu, wszystko uruchamiasz przez <code>cargo</code> u siebie.",
        "Build a small but complete tool from scratch: a workspace with a library and a CLI (<code>clap</code>) that parses a defined text format (e.g. logs or configuration files). The public API should have newtypes and a state enum instead of booleans, a feature flag that changes the output format, a criterion benchmark in <code>benches/</code>, unit, integration and doc tests, and a CI workflow. This is a project for your own repository — the platform does not compile code, you run everything with <code>cargo</code> locally."
      ),
      checklist: [
        b(
          "Workspace zawiera bibliotekę i CLI, a publiczne API używa newtype'ów, enumów stanu i <code>TryFrom</code> zamiast surowych typów i booleanów.",
          "The workspace contains a library and a CLI, and the public API uses newtypes, state enums and <code>TryFrom</code> instead of raw types and booleans."
        ),
        b(
          "Feature flaga zmienia format wyjścia (np. <code>json</code>), jest opisana w <code>README.md</code>, a <code>cargo test --all-features</code> i <code>cargo test --no-default-features</code> przechodzą.",
          "A feature flag changes the output format (e.g. <code>json</code>), is documented in <code>README.md</code>, and both <code>cargo test --all-features</code> and <code>cargo test --no-default-features</code> pass."
        ),
        b(
          "<code>cargo fmt --check</code>, <code>cargo clippy --all-targets --all-features -- -D warnings</code>, <code>cargo test --doc</code> i <code>cargo doc --no-deps</code> przechodzą lokalnie oraz w CI.",
          "<code>cargo fmt --check</code>, <code>cargo clippy --all-targets --all-features -- -D warnings</code>, <code>cargo test --doc</code> and <code>cargo doc --no-deps</code> pass locally and in CI."
        ),
        b(
          "Benchmark criterion porównuje co najmniej dwie wersje gorącej ścieżki, a w <code>README.md</code> jest wynik przed i po wraz z uzasadnieniem.",
          "A criterion benchmark compares at least two versions of the hot path, and <code>README.md</code> records the before/after result with a justification."
        )
      ]
    }
  });
})();
