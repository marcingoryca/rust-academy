/* FERRO — kurs 09: Makra, unsafe i FFI / Macros, unsafe and FFI */
(function () {
  const { b, p, h, lead, list, steps, tip, warn, note, code, exercise, l, c } = window.WD;

  c({
    id: "meta",
    title: b("Makra, unsafe i FFI", "Macros, unsafe and FFI"),
    subtitle: b(
      "macro_rules!, makra proceduralne, unsafe z głową oraz łączenie Rusta z C.",
      "macro_rules!, procedural macros, responsible unsafe and linking Rust with C."
    ),
    level: "advanced",
    hours: 5,
    palette: ["#1e293b", "#f97316"],
    motif: "metal",
    icon: "wand",
    description: b(
      "Kurs sięga po narzędzia, których w codziennym Rust używa się rzadziej, ale bez których nie zrozumiesz ani ekosystemu, ani kodu blisko systemu. Poznasz makra deklaratywne i proceduralne, nauczysz się używać <code>unsafe</code> w wąskim, udokumentowanym zakresie i połączysz Rusta z kodem w C. Wszystko ćwiczysz we własnym terminalu — z <code>cargo expand</code>, Miri i <code>clippy</code> pod ręką.",
      "This course reaches for the tools you use less often in everyday Rust, yet without them you will understand neither the ecosystem nor systems-level code. You will learn declarative and procedural macros, use <code>unsafe</code> within a narrow, documented scope, and connect Rust with C code. Everything is practised in your own terminal — with <code>cargo expand</code>, Miri and <code>clippy</code> at hand."
    ),
    outcomes: [
      b(
        "Piszesz makra <code>macro_rules!</code> z powtórzeniami i rozumiesz, na czym polega ich higiena.",
        "You write <code>macro_rules!</code> macros with repetitions and understand how their hygiene works."
      ),
      b(
        "Tworzysz makro proceduralne typu derive z <code>syn</code> i <code>quote</code> oraz wiesz, kiedy sięgnąć po gotową bibliotekę.",
        "You build a derive procedural macro with <code>syn</code> and <code>quote</code> and know when to reach for an existing library."
      ),
      b(
        "Używasz <code>unsafe</code> świadomie: znasz kontrakt safety, izolujesz ryzyko i weryfikujesz kod Miri.",
        "You use <code>unsafe</code> deliberately: you know the safety contract, isolate risk and verify code with Miri."
      ),
      b(
        "Eksportujesz funkcje Rusta do C i wywołujesz kod C przez <code>extern \"C\"</code> z poprawnym zarządzaniem pamięcią.",
        "You export Rust functions to C and call C code through <code>extern \"C\"</code> with correct memory management."
      )
    ],
    modules: [
      {
        title: b("Makra: od macro_rules! do derive", "Macros: from macro_rules! to derive"),
        lessons: [
          l("s9-01", b("Makra deklaratywne: macro_rules!", "Declarative macros: macro_rules!"), 70, 70,
            b(
              "Od prostego macro_rules! przez powtórzenia $($x:expr),* po higienę i świadomy wybór między makrem a funkcją.",
              "From a simple macro_rules! through $($x:expr),* repetitions to hygiene and a deliberate choice between a macro and a function."
            ), [
              lead(b(
                "Makro deklaratywne to funkcja, która zamiast wartości zwraca kod: kompilator dopasowuje tokeny do wzorca i wstawia rozwinięcie w miejsce wywołania. <code>macro_rules!</code> jest częścią samego języka od pierwszych wersji Rusta i wystarcza w większości sytuacji, w których zwykła funkcja nie potrafi wyrazić intencji.",
                "A declarative macro is a function that returns code instead of a value: the compiler matches tokens against a pattern and pastes the expansion in place of the call. <code>macro_rules!</code> has been part of the language from the earliest Rust versions and is enough for most situations a plain function cannot express."
              )),
              p(b(
                "Definicja składa się z ramion podobnych do <code>match</code>: po lewej stronie wzorca stoją tokeny i metazmienne (<code>$x:expr</code>), po prawej — rozwinięcie. Kompilator sprawdza ramiona po kolei i wybiera pierwsze pasujące, więc kolejność ma znaczenie: wariant szczegółowy musi stać przed ogólnym. Fragmenty dopasowuje się do <strong>tokenów</strong>, nie do typów — dzięki temu makro może przyjąć dowolną liczbę argumentów albo wygenerować całe elementy: funkcje, struktury czy implementacje traitów.",
                "A definition consists of arms similar to <code>match</code>: the left side of a pattern holds tokens and metavariables (<code>$x:expr</code>), the right side holds the expansion. The compiler checks the arms in order and picks the first match, so order matters: the specific arm must come before the general one. Fragments are matched against <strong>tokens</strong>, not types — which is why a macro can accept any number of arguments or generate whole items: functions, structs or trait implementations."
              )),
              code("Rust", b("makro w stylu vec!", "a vec!-style macro"), `macro_rules! my_vec {
    () => { Vec::new() };
    ($($x:expr),+ $(,)?) => {{
        let mut values = Vec::new();
        $( values.push($x); )+
        values
    }};
}

fn main() {
    let empty: Vec<i32> = my_vec![];
    let numbers = my_vec![1, 2, 3,];
    let names = my_vec![String::from("Ania"), String::from("Ola")];
    println!("{empty:?} {numbers:?} {names:?}");
}`),
              h(b("Specyfikatory, powtórzenia i higiena", "Specifiers, repetitions and hygiene")),
              list(
                b(
                  "<strong>Specyfikatory fragmentów.</strong> <code>expr</code> (wyrażenie), <code>ident</code> (nazwa), <code>ty</code> (typ), <code>pat</code> (wzorzec), <code>path</code> (ścieżka), <code>item</code> (element, np. funkcja lub struktura), <code>block</code>, <code>literal</code>, <code>vis</code> (widoczność), <code>lifetime</code> oraz <code>tt</code> (pojedyncze drzewo tokenów).",
                  "<strong>Fragment specifiers.</strong> <code>expr</code> (expression), <code>ident</code> (name), <code>ty</code> (type), <code>pat</code> (pattern), <code>path</code> (path), <code>item</code> (an item such as a function or struct), <code>block</code>, <code>literal</code>, <code>vis</code> (visibility), <code>lifetime</code> and <code>tt</code> (a single token tree)."
                ),
                b(
                  "<strong>Powtórzenia.</strong> Zapis <code>$( ... )*</code> oznacza zero lub więcej powtórzeń, <code>+</code> — jedno lub więcej, a <code>?</code> — zero lub jedno. Po nawiasie może stać separator: <code>$($x:expr),*</code> dopasuje listę wyrażeń rozdzielonych przecinkami, a <code>$(,)?</code> — opcjonalny przecinek na końcu.",
                  "<strong>Repetitions.</strong> <code>$( ... )*</code> means zero or more repetitions, <code>+</code> means one or more, and <code>?</code> means zero or one. A separator may follow the closing parenthesis: <code>$($x:expr),*</code> matches a comma-separated list of expressions, and <code>$(,)?</code> an optional trailing comma."
                ),
                b(
                  "<strong>Ograniczenie następników.</strong> Po fragmencie <code>expr</code> lub <code>pat</code> mogą wystąpić tylko <code>=&gt;</code>, <code>,</code> albo <code>;</code>. Jeśli potrzebujesz innego tokenu, użyj <code>tt</code> albo zmień kolejność wzorca.",
                  "<strong>Follow-set restriction.</strong> After an <code>expr</code> or <code>pat</code> fragment only <code>=&gt;</code>, <code>,</code> or <code>;</code> may follow. If you need a different token, use <code>tt</code> or reorder the pattern."
                ),
                b(
                  "<strong>Higiena.</strong> Lokalne zmienne wprowadzone wewnątrz rozwinięcia mają osobny kontekst składniowy i nie kolidują ze zmiennymi o tych samych nazwach w miejscu wywołania. To nie jest pełna higiena: identyfikatory przekazane do makra oraz nazwy elementów (funkcji, struktur) są widoczne na zewnątrz i mogą się zderzyć.",
                  "<strong>Hygiene.</strong> Local variables introduced inside the expansion live in a separate syntax context and do not clash with same-named variables at the call site. This is not full hygiene: identifiers passed into the macro and item names (functions, structs) are visible outside and can collide."
                )
              ),
              code("Rust", b("higiena, stringify! i dbg!", "hygiene, stringify! and dbg!"), `macro_rules! report {
    ($name:ident) => {{
        let x = 100;
        println!("{} = {} (local x = {})", stringify!($name), $name, x);
    }};
}

fn main() {
    let x = 7;
    report!(x);
    println!("outer x = {x}");
    println!("{}", concat!("FER", "RO"));
    let total = dbg!(2 + 3) * 10;
    println!("total = {total}");
}`),
              tip(b("Najpierw funkcja, potem makro", "Function first, macro later"), b(
                "Generyczna funkcja, trait albo implementacja <code>From</code> rozwiążą większość problemów lepiej niż makro: dają czytelne komunikaty błędów, działają z <code>rust-analyzer</code> i podlegają sprawdzaniu typów. Makro wybierz wtedy, gdy liczba argumentów jest zmienna, gdy chcesz przyjąć własną składnię (np. pary <code>klucz =&gt; wartość</code>) albo gdy musisz wygenerować elementy, a nie wartość. Rozwinięcie własnego makra podejrzysz przez <code>cargo install cargo-expand</code> i <code>cargo expand</code>.",
                "A generic function, a trait or a <code>From</code> implementation will solve most problems better than a macro: they give clear error messages, work with <code>rust-analyzer</code> and are type-checked. Choose a macro when the number of arguments varies, when you want to accept custom syntax (e.g. <code>key =&gt; value</code> pairs) or when you must generate items rather than a value. You can inspect your macro's expansion with <code>cargo install cargo-expand</code> and <code>cargo expand</code>."
              )),
              warn(b(
                "Makro nie jest funkcją. Jeśli w rozwinięciu użyjesz <code>$x</code> dwa razy, wyrażenie z argumentu zostanie obliczone dwukrotnie — a gdy ma efekty uboczne (np. <code>next_id()</code>), wynik może Cię zaskoczyć. Przypisz argument do zmiennej w rozwinięciu (<code>let v = $x;</code>) albo poproś o <code>ident</code>. Pamiętaj też, że makra nie mają pełnej higieny dla elementów: wygenerowana funkcja o nazwie <code>helper</code> może zderzyć się z Twoją.",
                "A macro is not a function. If the expansion uses <code>$x</code> twice, the caller's expression is evaluated twice — and if it has side effects (e.g. <code>next_id()</code>), the result may surprise you. Bind the argument to a variable inside the expansion (<code>let v = $x;</code>) or ask for an <code>ident</code>. Also remember that macros are not fully hygienic for items: a generated function named <code>helper</code> can collide with yours."
              )),
              exercise(b("Makro map!", "A map! macro"), b(
                "W nowym binarnym projekcie (<code>cargo new macro_map</code>) napisz makro <code>map!</code>, które buduje <code>HashMap&lt;String, i32&gt;</code> z par <code>klucz =&gt; wartość</code>. Klucze mają być konwertowane do <code>String</code> wewnątrz makra (np. przez <code>.into()</code>). Makro ma obsługiwać pustą mapę, wiele par i opcjonalny przecinek na końcu. Sprawdź rozwinięcie przez <code>cargo expand</code>.",
                "In a new binary project (<code>cargo new macro_map</code>) write a <code>map!</code> macro that builds a <code>HashMap&lt;String, i32&gt;</code> from <code>key =&gt; value</code> pairs. Keys should be converted to <code>String</code> inside the macro (e.g. via <code>.into()</code>). The macro must handle an empty map, several pairs and an optional trailing comma. Inspect the expansion with <code>cargo expand</code>."
              ),
                b(
                  "Makro ma osobne ramię dla pustej mapy i ramię z powtórzeniem <code>$( ... ),*</code> lub <code>$( ... ),+</code> oraz opcjonalnym końcowym przecinkiem.",
                  "The macro has a separate arm for an empty map and an arm with a <code>$( ... ),*</code> or <code>$( ... ),+</code> repetition and an optional trailing comma."
                ),
                b(
                  "<code>map![]</code> zwraca pustą mapę, a <code>map![\"a\" =&gt; 1, \"b\" =&gt; 2,]</code> mapę z dwiema pozycjami — oba wywołania się kompilują.",
                  "<code>map![]</code> returns an empty map and <code>map![\"a\" =&gt; 1, \"b\" =&gt; 2,]</code> a map with two entries — both calls compile."
                ),
                b(
                  "Projekt przechodzi <code>cargo clippy -- -D warnings</code>, a wygenerowany kod oglądasz przez <code>cargo expand</code>.",
                  "The project passes <code>cargo clippy -- -D warnings</code> and you review the generated code with <code>cargo expand</code>."
                ))
            ]),

          l("s9-02", b("Makra proceduralne i derive", "Procedural macros and derive"), 75, 75,
            b(
              "Trzy rodzaje makr proceduralnych, crate proc-macro z syn i quote oraz to, co naprawdę robi #[derive(Debug)].",
              "The three kinds of procedural macros, a proc-macro crate with syn and quote, and what #[derive(Debug)] really does."
            ), [
              lead(b(
                "Makro proceduralne to zwykła funkcja w Rust, którą kompilator uruchamia w trakcie kompilacji: na wejściu dostaje strumień tokenów, na wyjściu zwraca nowy. W przeciwieństwie do <code>macro_rules!</code> pracuje na prawdziwym kodzie — z typami, pętlami i <code>match</code> — więc potrafi analizować składnię i generować złożone implementacje.",
                "A procedural macro is an ordinary Rust function that the compiler runs during compilation: it receives a stream of tokens and returns a new one. Unlike <code>macro_rules!</code> it works on real code — with types, loops and <code>match</code> — so it can analyse syntax and generate complex implementations."
              )),
              p(b(
                "Każde makro proceduralne musi mieszkać w osobnym crate'cie z <code>proc-macro = true</code> w sekcji <code>[lib]</code> — dzięki temu kompilator wie, że wolno mu wykonać kod z tego crate'a. Taki crate może eksportować wyłącznie makra proceduralne, więc logikę pomocniczą trzyma się w zwykłej bibliotece obok. Makra proceduralne nie są higieniczne: wygenerowane identyfikatory trafiają w przestrzeń nazw wywołującego, a ich rozwinięcie zależy od wersji kompilatora i kolejności, w jakiej makra są wykonywane.",
                "Every procedural macro must live in a separate crate with <code>proc-macro = true</code> in the <code>[lib]</code> section — that is how the compiler knows it may execute code from that crate. Such a crate may export only procedural macros, so helper logic lives in a regular library next to it. Procedural macros are not hygienic: generated identifiers land in the caller's namespace, and their expansion depends on the compiler version and on the order in which macros run."
              )),
              list(
                b(
                  "<strong>Derive (<code>#[proc_macro_derive]</code>).</strong> Dokłada implementację do struktury lub enuma oznaczonych atrybutem, np. <code>#[derive(Debug, Clone, Serialize)]</code>. Nie może zmienić oryginalnego typu — tylko dodać nowe elementy.",
                  "<strong>Derive (<code>#[proc_macro_derive]</code>).</strong> Appends an implementation to a struct or enum marked with the attribute, e.g. <code>#[derive(Debug, Clone, Serialize)]</code>. It cannot change the original type — only add new items."
                ),
                b(
                  "<strong>Atrybutowe (<code>#[proc_macro_attribute]</code>).</strong> Zamieniają oznaczony element na inny zestaw elementów: <code>#[tokio::main]</code> opakowuje funkcję <code>main</code> w runtime, a <code>#[axum::debug_handler]</code> sprawdza handler. Zdecydowana większość atrybutów w języku — <code>#[cfg]</code>, <code>#[allow]</code>, <code>#[inline]</code>, <code>#[test]</code> — to atrybuty wbudowane, nie makra proceduralne.",
                  "<strong>Attribute (<code>#[proc_macro_attribute]</code>).</strong> Replace the annotated item with another set of items: <code>#[tokio::main]</code> wraps a <code>main</code> function in a runtime, and <code>#[axum::debug_handler]</code> checks a handler. The vast majority of attributes in the language — <code>#[cfg]</code>, <code>#[allow]</code>, <code>#[inline]</code>, <code>#[test]</code> — are built-in attributes, not procedural macros."
                ),
                b(
                  "<strong>Funkcyjne (<code>#[proc_macro]</code>).</strong> Wyglądają jak wywołanie funkcji z własną składnią, np. <code>sqlx::query!</code> albo <code>quote!</code>. To najbardziej elastyczna forma, ale też najtrudniejsza w utrzymaniu, bo wymaga własnego parsera składni.",
                  "<strong>Function-like (<code>#[proc_macro]</code>).</strong> Look like a function call with custom syntax, e.g. <code>sqlx::query!</code> or <code>quote!</code>. It is the most flexible form, but also the hardest to maintain because it needs its own syntax parser."
                )
              ),
              h(b("syn i quote: własny derive krok po kroku", "syn and quote: a custom derive step by step")),
              code("TOML", b("Cargo.toml crate'a z makrami", "Cargo.toml of the macro crate"), `[package]
name = "hello-derive"
version = "0.1.0"
edition = "2021"

[lib]
proc-macro = true

[dependencies]
proc-macro2 = "1"
quote = "1"
syn = { version = "2", features = ["full"] }`),
              code("Rust", b("derive Hello z syn i quote", "a Hello derive with syn and quote"), `use proc_macro::TokenStream;
use quote::quote;
use syn::{parse_macro_input, DeriveInput};

#[proc_macro_derive(Hello)]
pub fn hello(input: TokenStream) -> TokenStream {
    let input = parse_macro_input!(input as DeriveInput);
    let name = input.ident;
    let generated = quote! {
        impl Hello for #name {
            fn hello(&self) -> String {
                format!("Hello from {}", stringify!(#name))
            }
        }
    };
    generated.into()
}`),
              p(b(
                "W wywołującym crate'cie piszesz po prostu <code>#[derive(Hello)]</code> i musisz mieć w zasięgu trait <code>Hello</code> — derive generuje tylko <code>impl</code>, sam trait należy zdefiniować w projekcie (albo w bibliotece, od której zależy crate z makrem). Tak działa większość ekosystemu: <code>#[derive(Debug)]</code> jest wbudowane, ale <code>#[derive(Serialize, Deserialize)]</code> z <code>serde</code> to makra proceduralne, a <code>#[serde(rename_all = \"camelCase\")]</code> to atrybut pomocniczy, którego <code>serde_derive</code> szuka w tokenach wejściowych. Makro widzi tylko składnię, nie typy — nie wie, czy pole implementuje <code>Display</code>, dlatego <code>serde</code> dokłada odpowiednie boundy do generowanej implementacji.",
                "In the consuming crate you simply write <code>#[derive(Hello)]</code> and you must have the <code>Hello</code> trait in scope — the derive only generates an <code>impl</code>; the trait itself belongs to your project (or to a library the macro crate's consumer depends on). Most of the ecosystem works this way: <code>#[derive(Debug)]</code> is built in, but <code>#[derive(Serialize, Deserialize)]</code> from <code>serde</code> are procedural macros, and <code>#[serde(rename_all = \"camelCase\")]</code> is a helper attribute that <code>serde_derive</code> looks for in the input tokens. A macro sees only syntax, not types — it does not know whether a field implements <code>Display</code>, which is why <code>serde</code> adds the right bounds to the generated impl."
              )),
              warn(b(
                "Makro proceduralne wykonuje kod w czasie kompilacji, więc każde <code>cargo build</code> uruchamia kod ze wszystkich crate'ów makr w Twoim grafie zależności — dodawaj je świadomie. Częsty błąd to budowanie całego <code>TokenStream</code> ze spanem <code>Span::call_site()</code>: komunikaty błędów wskazują wtedy złe miejsce, a wygenerowane nazwy mogą kolidować. Zwracaj błędy przez <code>syn::Error::to_compile_error()</code>, żeby trafiały w konkretny token, i nie pisz własnego derive'u tam, gdzie wystarczy <code>thiserror</code>, <code>strum</code> czy <code>derive_more</code>.",
                "A procedural macro runs code at compile time, so every <code>cargo build</code> executes code from all macro crates in your dependency graph — add them deliberately. A common mistake is building the whole <code>TokenStream</code> with <code>Span::call_site()</code>: error messages then point to the wrong place and generated names can collide. Return errors via <code>syn::Error::to_compile_error()</code> so they point at a specific token, and do not write your own derive where <code>thiserror</code>, <code>strum</code> or <code>derive_more</code> will do."
              )),
              exercise(b("Własny derive z drugim makrem", "A custom derive plus a second macro"), b(
                "W nowym workspace utwórz crate <code>hello-derive</code> (<code>proc-macro = true</code>) oraz binarny crate <code>app</code>, który z niego korzysta. Zaimplementuj derive <code>Hello</code> z lekcji, a potem dodaj drugi derive <code>Summary</code>: niech generuje metodę <code>fn summary(&amp;self) -&gt; String</code> zwracającą nazwę typu oraz nazwy pól struktury (pola odczytasz z <code>input.data</code>).",
                "In a new workspace create a <code>hello-derive</code> crate (<code>proc-macro = true</code>) and a binary crate <code>app</code> that uses it. Implement the <code>Hello</code> derive from the lesson, then add a second derive <code>Summary</code>: it should generate <code>fn summary(&amp;self) -&gt; String</code> returning the type name and the names of the struct's fields (read them from <code>input.data</code>)."
              ),
                b(
                  "Crate <code>hello-derive</code> ma <code>proc-macro = true</code> i kompiluje się z <code>syn</code> 2 oraz <code>quote</code> 1.",
                  "The <code>hello-derive</code> crate has <code>proc-macro = true</code> and compiles with <code>syn</code> 2 and <code>quote</code> 1."
                ),
                b(
                  "<code>#[derive(Hello)]</code> generuje <code>impl Hello</code> z metodą <code>hello()</code>, a trait <code>Hello</code> jest zdefiniowany w crate'cie <code>app</code>.",
                  "<code>#[derive(Hello)]</code> generates <code>impl Hello</code> with a <code>hello()</code> method, and the <code>Hello</code> trait is defined in the <code>app</code> crate."
                ),
                b(
                  "<code>#[derive(Summary)]</code> działa na strukturze z nazwanymi polami, a <code>cargo expand</code> w crate'cie <code>app</code> pokazuje wygenerowane implementacje.",
                  "<code>#[derive(Summary)]</code> works on a struct with named fields, and <code>cargo expand</code> in the <code>app</code> crate shows the generated implementations."
                ))
            ])
        ]
      },
      {
        title: b("Unsafe i granica C", "Unsafe and the C boundary"),
        lessons: [
          l("s9-03", b("Unsafe i kontrakt bezpieczeństwa", "Unsafe and the safety contract"), 80, 80,
            b(
              "Co dokładnie pozwala unsafe, gdzie kończy się ono a zaczyna UB i jak pisać małe, udokumentowane bloki z pomocą Miri.",
              "What unsafe actually permits, where it ends and UB begins, and how to write small, documented blocks backed by Miri."
            ), [
              lead(b(
                "<code>unsafe</code> nie wyłącza pożyczania ani sprawdzania typów — dokłada tylko garść dodatkowych operacji i przenosi odpowiedzialność za ich poprawność na Ciebie. To kontrakt, nie tryb działania: reszta kodu pozostaje bezpieczna, a kompilator nadal zakłada, że nigdzie w programie nie ma zachowania niezdefiniowanego.",
                "<code>unsafe</code> does not switch off borrowing or type checking — it merely adds a handful of extra operations and shifts responsibility for their correctness onto you. It is a contract, not a mode: the rest of the code stays safe, and the compiler still assumes there is no undefined behaviour anywhere in the program."
              )),
              list(
                b(
                  "<strong>Dereferencja surowych wskaźników</strong> <code>*const T</code> i <code>*mut T</code>. Same wskaźniki można kopiować i przekazywać także poza <code>unsafe</code>; dopiero odczyt lub zapis pod adresem wymaga bloku <code>unsafe</code>.",
                  "<strong>Dereferencing raw pointers</strong> <code>*const T</code> and <code>*mut T</code>. The pointers themselves can be copied and passed around even outside <code>unsafe</code>; only reading or writing through the address requires an <code>unsafe</code> block."
                ),
                b(
                  "<strong>Wywołanie funkcji <code>unsafe fn</code></strong> (oraz metod oznaczonych jako <code>unsafe</code>), np. <code>slice::from_raw_parts</code>. W wydaniu 2021 ciało <code>unsafe fn</code> jest niejawnym blokiem <code>unsafe</code>; w wydaniu 2024 lint <code>unsafe_op_in_unsafe_fn</code> ostrzega, więc operacje unsafe zapisuje się w jawnym bloku.",
                  "<strong>Calling an <code>unsafe fn</code></strong> (and methods marked <code>unsafe</code>), e.g. <code>slice::from_raw_parts</code>. In edition 2021 the body of an <code>unsafe fn</code> is an implicit <code>unsafe</code> block; in edition 2024 the <code>unsafe_op_in_unsafe_fn</code> lint warns, so unsafe operations are written in an explicit block."
                ),
                b(
                  "<strong>Dostęp do <code>static mut</code></strong> — odczyt i zapis zmiennej statycznej, którą można modyfikować. W praktyce unikaj <code>static mut</code> na rzecz <code>AtomicUsize</code>, <code>Mutex</code> w <code>OnceLock</code>/<code>LazyLock</code> albo wskaźników przekazywanych jawnie.",
                  "<strong>Accessing <code>static mut</code></strong> — reading and writing a mutable static. In practice avoid <code>static mut</code> in favour of <code>AtomicUsize</code>, <code>Mutex</code> in a <code>OnceLock</code>/<code>LazyLock</code>, or pointers passed explicitly."
                ),
                b(
                  "<strong>Implementacja <code>unsafe trait</code></strong>, np. <code>Send</code> lub <code>Sync</code>, gdy gwarantujesz, że Twój typ spełnia kontrakt traita (np. bezpiecznie dzieli się między wątkami).",
                  "<strong>Implementing an <code>unsafe trait</code></strong>, e.g. <code>Send</code> or <code>Sync</code>, when you guarantee your type upholds the trait's contract (e.g. it is safe to share between threads)."
                ),
                b(
                  "<strong>Dostęp do pól <code>union</code></strong> — unie są rzadkie i wymagają <code>unsafe</code> przy każdym odczycie, bo kompilator nie wie, który wariant jest aktualnie poprawny.",
                  "<strong>Accessing fields of a <code>union</code></strong> — unions are rare and require <code>unsafe</code> on every read, because the compiler does not know which variant is currently valid."
                ),
                b(
                  "<strong>Wydanie 2024.</strong> Bloki <code>extern \"C\" { ... }</code> trzeba zapisać jako <code>unsafe extern \"C\" { ... }</code>, a atrybuty <code>#[no_mangle]</code>, <code>#[export_name]</code> i <code>#[link_section]</code> — jako <code>#[unsafe(no_mangle)]</code>, <code>#[unsafe(export_name = ...)]</code> i <code>#[unsafe(link_section = ...)]</code>. Kompilator nie zgadnie za Ciebie, czy funkcja z C jest bezpieczna do wywołania.",
                  "<strong>Edition 2024.</strong> <code>extern \"C\" { ... }</code> blocks must be written as <code>unsafe extern \"C\" { ... }</code>, and the attributes <code>#[no_mangle]</code>, <code>#[export_name]</code> and <code>#[link_section]</code> as <code>#[unsafe(no_mangle)]</code>, <code>#[unsafe(export_name = ...)]</code> and <code>#[unsafe(link_section = ...)]</code>. The compiler will not guess for you whether a C function is safe to call."
                )
              ),
              p(b(
                "Zachowanie niezdefiniowane (UB) to nie to samo co błąd w czasie działania: kompilator zakłada, że do niego nie dochodzi, więc może usuwać sprawdzenia i przekształcać kod w nieprzewidywalny sposób. Do UB należy m.in. odczyt zwolnionej lub niezainicjalizowanej pamięci, wyścig danych, dostęp przez wskaźnik zerowy lub niezalignowany, wyprodukowanie <code>bool</code> innego niż 0/1, referencji <code>&amp;T</code> wskazującej na <code>null</code> albo <code>str</code> z niepoprawnym UTF-8. Gdy potrzebujesz niezainicjalizowanej pamięci, użyj <code>MaybeUninit&lt;T&gt;</code> zamiast <code>mem::zeroed()</code> czy przestarzałego <code>mem::uninitialized()</code>.",
                "Undefined behaviour (UB) is not the same as a runtime error: the compiler assumes it never happens, so it may remove checks and transform code in unpredictable ways. UB includes reading freed or uninitialised memory, data races, access through a null or misaligned pointer, producing a <code>bool</code> other than 0/1, a <code>&amp;T</code> reference that is <code>null</code>, or a <code>str</code> with invalid UTF-8. When you need uninitialised memory, use <code>MaybeUninit&lt;T&gt;</code> instead of <code>mem::zeroed()</code> or the deprecated <code>mem::uninitialized()</code>."
              )),
              h(b("Zasady bezpiecznego unsafe", "Rules for safe unsafe")),
              steps(
                b(
                  "<strong>Zawęź strefę.</strong> Blok <code>unsafe</code> ma obejmować pojedynczą operację, nie całą funkcję. Wszystko, co da się sprawdzić bezpiecznym kodem (zerowy wskaźnik, długość, zakres), sprawdź przed blokiem.",
                  "<strong>Narrow the zone.</strong> An <code>unsafe</code> block should cover a single operation, not a whole function. Everything safe code can check (null pointer, length, range) should be checked before the block."
                ),
                b(
                  "<strong>Ukryj ryzyko za bezpiecznym API.</strong> Funkcja <code>pub fn</code> albo typ, który używa <code>unsafe</code> w środku, musi gwarantować poprawność każdego przypadku osiągalnego z zewnątrz — inaczej bezpieczny kod użytkownika może wywołać UB.",
                  "<strong>Hide risk behind a safe API.</strong> A <code>pub fn</code> or type that uses <code>unsafe</code> internally must guarantee that every externally reachable case is sound — otherwise a user's safe code can trigger UB."
                ),
                b(
                  "<strong>Udokumentuj kontrakt.</strong> Każda publiczna funkcja <code>unsafe fn</code> dostaje w komentarzu dokumentacyjnym sekcję <code># Safety</code> mówiącą, co musi zapewnić wywołujący. Każdy blok <code>unsafe</code> wewnątrz dostaje komentarz <code>// SAFETY:</code> z uzasadnieniem, dlaczego warunki są spełnione.",
                  "<strong>Document the contract.</strong> Every public <code>unsafe fn</code> gets a <code># Safety</code> section in its doc comment stating what the caller must guarantee. Every <code>unsafe</code> block inside gets a <code>// SAFETY:</code> comment explaining why the conditions hold."
                ),
                b(
                  "<strong>Testuj i sprawdzaj Miri.</strong> Napisz testy obejmujące skrajne przypadki (pusty bufor, zerowa długość, wskaźnik zerowy) i uruchom je pod Miri, która wykrywa UB w kodzie, który naprawdę został wykonany.",
                  "<strong>Test and check with Miri.</strong> Write tests covering edge cases (empty buffer, zero length, null pointer) and run them under Miri, which detects UB in the code that actually executes."
                ),
                b(
                  "<strong>Preferuj gotowe rozwiązania.</strong> Jeśli bezpieczne narzędzie z <code>std</code> załatwia sprawę (<code>split_at_mut</code>, <code>Cell</code>, <code>AtomicUsize</code>), użyj go zamiast własnego bloku <code>unsafe</code>. Jeśli <code>unsafe</code> nie jest konieczne, usuń je.",
                  "<strong>Prefer ready-made solutions.</strong> If a safe tool from <code>std</code> does the job (<code>split_at_mut</code>, <code>Cell</code>, <code>AtomicUsize</code>), use it instead of your own <code>unsafe</code> block. If <code>unsafe</code> is not necessary, remove it."
                )
              ),
              code("Rust", b("split_at_mut od zera: bezpieczne API, mały blok unsafe", "split_at_mut from scratch: a safe API, a small unsafe block"), `fn split_at_mut(values: &mut [i32], mid: usize) -> (&mut [i32], &mut [i32]) {
    let len = values.len();
    assert!(mid <= len);
    let ptr = values.as_mut_ptr();
    // SAFETY: mid <= len, so both ranges lie inside the slice and never overlap.
    unsafe {
        (
            std::slice::from_raw_parts_mut(ptr, mid),
            std::slice::from_raw_parts_mut(ptr.add(mid), len - mid),
        )
    }
}

fn main() {
    let mut data = [1, 2, 3, 4, 5, 6];
    let (left, right) = split_at_mut(&mut data, 3);
    left[0] = 10;
    right.reverse();
    println!("{left:?} {right:?}");
}`),
              tip(b("Miri w praktyce", "Miri in practice"), b(
                "Miri to interpreter MIR-u, który wykrywa UB: wyjście poza bufor, użycie zwolnionej pamięci, niezgodne aliasowanie, odczyt niezainicjalizowanej pamięci. Zainstaluj komponent (<code>rustup +nightly component add miri</code>) i uruchamiaj testy przez <code>cargo +nightly miri test</code>. Miri wymaga toolchainu nightly i jest znacznie wolniejsze od zwykłych testów, więc obejmuje się nim moduły z <code>unsafe</code>, a nie cały projekt. Brak błędu w Miri nie jest dowodem poprawności — to sprawdzian tylko tych ścieżek, które zostały wykonane.",
                "Miri is a MIR interpreter that detects UB: out-of-bounds access, use after free, conflicting aliasing, reads of uninitialised memory. Install the component (<code>rustup +nightly component add miri</code>) and run tests with <code>cargo +nightly miri test</code>. Miri requires the nightly toolchain and is much slower than regular tests, so it is applied to modules with <code>unsafe</code>, not to the whole project. A clean Miri run is not a proof of correctness — it only checks the paths that were actually executed."
              )),
              warn(b(
                "Najczęstsze błędy to <code>unsafe</code> wstawione po to, by obejść borrow checker, <code>mem::transmute</code> między typami o różnym rozmiarze lub alignmencie oraz dwie referencje <code>&amp;mut</code> do tego samego miejsca. Równie groźny jest <code>static mut</code> współdzielony między wątkami — to wyścig danych i UB, nawet jeśli „testy przechodzą”. Zanim napiszesz <code>unsafe</code>, sprawdź, czy problemu nie rozwiąże <code>RefCell</code>, <code>Cell</code>, <code>split_at_mut</code> lub inny układ danych.",
                "The most common mistakes are <code>unsafe</code> inserted just to get around the borrow checker, <code>mem::transmute</code> between types of different size or alignment, and two <code>&amp;mut</code> references to the same location. Equally dangerous is <code>static mut</code> shared between threads — that is a data race and UB even if “the tests pass”. Before writing <code>unsafe</code>, check whether <code>RefCell</code>, <code>Cell</code>, <code>split_at_mut</code> or a different data layout solves the problem."
              )),
              exercise(b("Bezpieczny bufor na wskaźnikach", "A safe buffer built on raw pointers"), b(
                "W nowym projekcie (<code>cargo new safe_buf</code>) zaimplementuj typ <code>FixedBuf&lt;const N: usize&gt;</code> z metodami <code>push(&amp;mut self, value: u8) -&gt; bool</code>, <code>as_slice(&amp;self) -&gt; &amp;[u8]</code> i <code>clear(&amp;mut self)</code>. Wewnątrz użyj <code>MaybeUninit&lt;u8&gt;</code> albo surowego wskaźnika z <code>unsafe</code>, ale na zewnątrz zostaw wyłącznie bezpieczne API. Napisz testy dla pustego bufora, pełnego bufora i <code>clear</code>, a potem uruchom je przez <code>cargo +nightly miri test</code>.",
                "In a new project (<code>cargo new safe_buf</code>) implement a <code>FixedBuf&lt;const N: usize&gt;</code> type with <code>push(&amp;mut self, value: u8) -&gt; bool</code>, <code>as_slice(&amp;self) -&gt; &amp;[u8]</code> and <code>clear(&amp;mut self)</code>. Inside, use <code>MaybeUninit&lt;u8&gt;</code> or a raw pointer with <code>unsafe</code>, but expose only a safe API. Write tests for an empty buffer, a full buffer and <code>clear</code>, then run them under <code>cargo +nightly miri test</code>."
              ),
                b(
                  "Każda operacja <code>unsafe</code> siedzi w małym, osobnym bloku z komentarzem <code>// SAFETY:</code> wyjaśniającym, dlaczego wskaźnik i długość są poprawne.",
                  "Every <code>unsafe</code> operation sits in a small, separate block with a <code>// SAFETY:</code> comment explaining why the pointer and length are valid."
                ),
                b(
                  "Publiczne API nie zawiera <code>unsafe</code>, a testy pokrywają pusty bufor, próbę przepełnienia i <code>clear</code> (żadnego odczytu niezainicjalizowanej pamięci).",
                  "The public API contains no <code>unsafe</code>, and tests cover an empty buffer, an overflow attempt and <code>clear</code> (no reads of uninitialised memory)."
                ),
                b(
                  "<code>cargo +nightly miri test</code> oraz <code>cargo clippy -- -D warnings</code> przechodzą bez błędów.",
                  "<code>cargo +nightly miri test</code> and <code>cargo clippy -- -D warnings</code> pass without errors."
                ))
            ]),

          l("s9-04", b("FFI: Rust i C na jednej granicy", "FFI: Rust and C across the boundary"), 85, 80,
            b(
              "Eksportowanie funkcji do C, wywoływanie kodu C z Rusta, stringi przez CString/CStr i zarządzanie pamięcią na granicy.",
              "Exporting functions to C, calling C code from Rust, strings via CString/CStr and managing memory across the boundary."
            ), [
              lead(b(
                "FFI (Foreign Function Interface) to umowa między dwoma światami: C zna tylko wskaźniki, długości i kody błędów, a Rust zna typy, własność i <code>Result</code>. Na granicy obie strony muszą zgadzać się co do układu danych, konwencji wywołania, tego kto zwalnia pamięć, i tego, że panika nigdy nie przekracza granicy.",
                "FFI (Foreign Function Interface) is a contract between two worlds: C knows only pointers, lengths and error codes, while Rust knows types, ownership and <code>Result</code>. At the boundary both sides must agree on data layout, calling convention, who frees memory, and that a panic never crosses the boundary."
              )),
              p(b(
                "Granica C to najczęstsze miejsce, w którym w Rust pojawia się <code>unsafe</code>. Funkcje eksportowane do C oznacza się <code>extern \"C\"</code>, żeby miały konwencję wywołania C, a struktury dzielone z C — <code>#[repr(C)]</code>, bo domyślny układ pól w Rust jest nieokreślony. Do typów z C używaj typów z <code>std::ffi</code> (<code>c_char</code>, <code>c_int</code>, <code>c_void</code>) zamiast wpisywać na sztywno <code>i32</code> czy <code>u8</code>, i nigdy nie przepuszczaj przez granicę <code>String</code>, <code>Vec</code> ani <code>Result</code> — C ich nie zna. Od wydania 2024 bloki deklaracji z C zapisuje się jako <code>unsafe extern \"C\" { ... }</code>, a atrybut eksportu jako <code>#[unsafe(no_mangle)]</code>.",
                "The C boundary is the most common place where <code>unsafe</code> appears in Rust. Functions exported to C are marked <code>extern \"C\"</code> so they use the C calling convention, and structs shared with C are marked <code>#[repr(C)]</code> because Rust's default field layout is unspecified. For C types use <code>std::ffi</code> types (<code>c_char</code>, <code>c_int</code>, <code>c_void</code>) instead of hard-coding <code>i32</code> or <code>u8</code>, and never pass <code>String</code>, <code>Vec</code> or <code>Result</code> across the boundary — C does not know them. Since edition 2024, declaration blocks from C are written as <code>unsafe extern \"C\" { ... }</code> and the export attribute as <code>#[unsafe(no_mangle)]</code>."
              )),
              h(b("Eksport i import: dwa kierunki", "Export and import: two directions")),
              code("Rust", b("eksport do C (wydanie 2024)", "exporting to C (edition 2024)"), `use std::ffi::{c_char, CStr};

// In edition 2021 the attribute is #[no_mangle]; edition 2024 requires #[unsafe(no_mangle)].
#[unsafe(no_mangle)]
pub extern "C" fn add(a: i32, b: i32) -> i32 {
    a + b
}

// Returns 0 on success, -1 for NULL, -2 for invalid UTF-8.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn greet(name: *const c_char) -> i32 {
    if name.is_null() {
        return -1;
    }
    // SAFETY: the caller passes a valid pointer to a NUL-terminated string.
    let Ok(text) = (unsafe { CStr::from_ptr(name) }).to_str() else {
        return -2;
    };
    println!("Hello, {text}!");
    0
}`),
              code("Rust", b("import z libc i bezpieczny wrapper na CString", "importing from libc and a safe CString wrapper"), `use std::ffi::{c_char, CStr, CString};

unsafe extern "C" {
    fn strlen(text: *const c_char) -> usize;
}

fn c_len(text: &str) -> Option<usize> {
    let owned = CString::new(text).ok()?;
    // SAFETY: owned is a valid, NUL-terminated string that outlives the call.
    Some(unsafe { strlen(owned.as_ptr()) })
}

fn main() {
    assert_eq!(c_len("hello"), Some(5));
    let owned = CString::new("Rust & C").expect("no interior NUL");
    // SAFETY: owned keeps the buffer alive for the duration of the borrow.
    let back: &CStr = unsafe { CStr::from_ptr(owned.as_ptr()) };
    println!("{}", back.to_string_lossy());
}`),
              list(
                b(
                  "<strong>Układ danych.</strong> Struktury i enumy przekazywane do C oznaczaj <code>#[repr(C)]</code> (albo <code>#[repr(u8)]</code> dla enuma z dyskryminantem). Nie licz na kolejność pól w typie bez <code>repr</code> i nie przekazuj przez granicę typów z referencjami, <code>String</code> ani <code>Vec</code>.",
                  "<strong>Data layout.</strong> Mark structs and enums passed to C with <code>#[repr(C)]</code> (or <code>#[repr(u8)]</code> for an enum with a discriminator). Do not rely on field order in a type without <code>repr</code>, and do not pass types with references, <code>String</code> or <code>Vec</code> across the boundary."
                ),
                b(
                  "<strong>Własność pamięci.</strong> Kto zaalokował, ten zwalnia. Typ z C przekazany do Rusta tylko czytaj (przez <code>CStr::from_ptr</code> lub <code>slice::from_raw_parts</code>) i nigdy nie zwalniaj go w Ruście. Pamięć zaalokowaną w Ruście dla C przekazuj przez <code>Box::into_raw</code> lub <code>CString::into_raw</code> i odbieraj tą samą parą (<code>from_raw</code>) w funkcji <code>free</code>.",
                  "<strong>Memory ownership.</strong> Whoever allocated frees. Only read memory handed over from C (via <code>CStr::from_ptr</code> or <code>slice::from_raw_parts</code>) and never free it in Rust. Memory allocated in Rust for C is handed over with <code>Box::into_raw</code> or <code>CString::into_raw</code> and reclaimed with the matching <code>from_raw</code> in a <code>free</code> function."
                ),
                b(
                  "<strong>Błędy.</strong> C nie zna <code>Result</code>: zwracaj kod błędu (0 = sukces) albo wypełniaj parametr wyjściowy, a szczegóły zapisuj w wątkowo-lokalnym buforze ostatniego błędu. Panika nie może przejść przez <code>extern \"C\"</code> — domyślnie kończy proces, więc łap ją przez <code>std::panic::catch_unwind</code> na granicy albo projektuj funkcje tak, by nie mogły panikować.",
                  "<strong>Errors.</strong> C does not know <code>Result</code>: return an error code (0 = success) or fill an out parameter, and store details in a thread-local last-error buffer. A panic must not cross <code>extern \"C\"</code> — by default it aborts the process, so catch it with <code>std::panic::catch_unwind</code> at the boundary or design functions that cannot panic."
                ),
                b(
                  "<strong>Narzędzia.</strong> <code>bindgen</code> generuje bindingi Rusta z nagłówków C (wymaga <code>libclang</code>), <code>cbindgen</code> — nagłówek C z kodu Rusta, a <code>build.rs</code> z crate'em <code>cc</code> kompiluje pliki C razem z projektem, np. przez <code>cc::Build::new().file(\"src/avg.c\").compile(\"avg\")</code>.",
                  "<strong>Tooling.</strong> <code>bindgen</code> generates Rust bindings from C headers (it needs <code>libclang</code>), <code>cbindgen</code> generates a C header from Rust code, and <code>build.rs</code> with the <code>cc</code> crate compiles C files alongside the project."
                )
              ),
              warn(b(
                "Najdroższe błędy na granicy C to niezgodność alokatorów (pamięć z <code>malloc</code> zwolniona w Ruście albo <code>CString</code> zwolniony przez <code>free</code>), zwracanie wskaźnika do tymczasowego <code>CString</code>, który zaraz zostanie zniszczony, oraz zapominanie o <code>#[repr(C)]</code> przy strukturach i enumach. Pamiętaj też, że <code>unsafe extern \"C\" { fn f(); }</code> to obietnica, nie sprawdzenie — jeśli nagłówek C się zmieni, kompilator nie zauważy różnicy sygnatur, dopóki nie zbudujesz bindów przez <code>bindgen</code>.",
                "The costliest bugs at the C boundary are allocator mismatches (memory from <code>malloc</code> freed in Rust, or a <code>CString</code> freed with <code>free</code>), returning a pointer to a temporary <code>CString</code> that is about to be dropped, and forgetting <code>#[repr(C)]</code> on structs and enums. Remember also that <code>unsafe extern \"C\" { fn f(); }</code> is a promise, not a check — if the C header changes, the compiler will not notice the signature mismatch unless you generate bindings with <code>bindgen</code>."
              )),
              exercise(b("Bezpieczny wrapper na bibliotekę C", "A safe wrapper around a C library"), b(
                "Zbuduj mały projekt (<code>cargo new ffi_avg</code>), w którym <code>build.rs</code> kompiluje plik <code>src/avg.c</code> przez crate <code>cc</code>. Funkcja C <code>double avg(const double *values, size_t len, double *out)</code> zwraca 0 przy sukcesie i -1 dla pustego wskaźnika lub <code>len == 0</code>. W Ruście napisz bezpieczną funkcję <code>fn avg(values: &amp;[f64]) -&gt; Option&lt;f64&gt;</code>, która woła kod C i nie zawiera <code>unsafe</code> w sygnaturze.",
                "Build a small project (<code>cargo new ffi_avg</code>) where <code>build.rs</code> compiles <code>src/avg.c</code> with the <code>cc</code> crate. The C function <code>double avg(const double *values, size_t len, double *out)</code> returns 0 on success and -1 for a null pointer or <code>len == 0</code>. In Rust write a safe function <code>fn avg(values: &amp;[f64]) -&gt; Option&lt;f64&gt;</code> that calls the C code and has no <code>unsafe</code> in its signature."
              ),
                b(
                  "<code>build.rs</code> kompiluje plik C przez <code>cc::Build</code>, a <code>cargo run</code> buduje i uruchamia projekt bez ręcznego linkowania.",
                  "<code>build.rs</code> compiles the C file with <code>cc::Build</code>, and <code>cargo run</code> builds and runs the project without manual linking."
                ),
                b(
                  "Bezpieczna funkcja <code>avg</code> obsługuje pustą i jednoelementową tablicę, a w bloku <code>unsafe</code> ma komentarz <code>// SAFETY:</code> uzasadniający przekazanie wskaźnika i długości.",
                  "The safe <code>avg</code> function handles an empty and a single-element slice, and its <code>unsafe</code> block has a <code>// SAFETY:</code> comment justifying the pointer and length."
                ),
                b(
                  "Testy pokrywają przypadek pustej tablicy (wynik <code>None</code>) i typowych danych, a <code>cargo clippy -- -D warnings</code> przechodzi.",
                  "Tests cover the empty slice (<code>None</code>) and typical data, and <code>cargo clippy -- -D warnings</code> passes."
                ))
            ])
        ]
      }
    ],
    project: {
      title: b("Narzędzie z makrami i warstwą C", "A tool with macros and a C layer"),
      text: b(
        "Zbuduj mały crate <code>metatool</code>, który łączy cztery tematy kursu: makro <code>macro_rules!</code> z powtórzeniami (np. budujące tabelę konfiguracji), makro derive generujące metodę opisującą strukturę, bezpieczną abstrakcję nad <code>unsafe</code> (bufor lub <code>split_at_mut</code>) oraz funkcję eksportowaną przez <code>extern \"C\"</code>, wywołaną z małego programu w C albo z testu Rusta. Całość ma przechodzić <code>cargo clippy -- -D warnings</code> i testy pod Miri dla części z <code>unsafe</code>.",
        "Build a small <code>metatool</code> crate that combines the four themes of the course: a <code>macro_rules!</code> macro with repetitions (e.g. building a configuration table), a derive macro that generates a method describing a struct, a safe abstraction over <code>unsafe</code> (a buffer or <code>split_at_mut</code>), and a function exported through <code>extern \"C\"</code> and called from a small C program or from a Rust test. Everything must pass <code>cargo clippy -- -D warnings</code> and Miri tests for the <code>unsafe</code> part."
      ),
      checklist: [
        b(
          "Makro <code>macro_rules!</code> ma powtórzenia, obsługuje opcjonalny końcowy przecinek i jest pokryte testem w <code>#[cfg(test)]</code>.",
          "The <code>macro_rules!</code> macro uses repetitions, supports an optional trailing comma and is covered by a test in <code>#[cfg(test)]</code>."
        ),
        b(
          "Derive z <code>syn</code>/<code>quote</code> generuje działającą implementację, a crate używający makra zależy od niego przez <code>path</code>.",
          "The derive built with <code>syn</code>/<code>quote</code> generates a working implementation, and the consuming crate depends on it via <code>path</code>."
        ),
        b(
          "Bezpieczna funkcja opakowuje <code>unsafe</code> w minimalnym bloku z komentarzem <code>// SAFETY:</code> i przechodzi <code>cargo +nightly miri test</code>.",
          "The safe function wraps <code>unsafe</code> in a minimal block with a <code>// SAFETY:</code> comment and passes <code>cargo +nightly miri test</code>."
        ),
        b(
          "Funkcja <code>extern \"C\"</code> jest wywoływana z zewnątrz i zwraca kod błędu zamiast panikować; w wydaniu 2024 używasz <code>#[unsafe(no_mangle)]</code>.",
          "The <code>extern \"C\"</code> function is called from outside and returns an error code instead of panicking; in edition 2024 you use <code>#[unsafe(no_mangle)]</code>."
        )
      ]
    }
  });
})();
