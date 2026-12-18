/* FERRO — kurs 06: Generyki, traity i błędy / Generics, traits and errors */
(function () {
  const { b, p, h, lead, list, steps, tip, warn, note, code, exercise, l, c } = window.WD;

  c({
    id: "abstrakcja",
    title: b("Generyki, traity i błędy", "Generics, traits and errors"),
    subtitle: b("Parametry typów, wspólne zachowania, Result, operator ? i własne typy błędów.", "Type parameters, shared behaviour, Result, the ? operator and custom error types."),
    level: "mid",
    hours: 6,
    palette: ["#7c2d12", "#f59e0b"],
    motif: "traits",
    icon: "flask",
    description: b(
      "Generyki i traity pozwalają pisać kod raz, a używać go z wieloma typami — bez rezygnacji z szybkości ani sprawdzania w czasie kompilacji. Ten kurs łączy je z rzetelną obsługą błędów: od <code>Result</code> i operatora <code>?</code> po własne enumy błędów zgodne ze <code>std::error::Error</code>. Po nim będziesz projektować API, których wygodnie używa się zarówno w bibliotece, jak i w aplikacji.",
      "Generics and traits let you write code once and use it with many types — without giving up speed or compile-time checks. This course pairs them with solid error handling: from <code>Result</code> and the <code>?</code> operator to custom error enums that play nicely with <code>std::error::Error</code>. Afterwards you will design APIs that are pleasant to use in both a library and an application."
    ),
    outcomes: [
      b("Piszesz funkcje i typy generyczne, rozumiesz monomorfizację i wiesz, kiedy generyk nie ma sensu.", "You write generic functions and types, understand monomorphisation and know when a generic is not worth it."),
      b("Definiujesz traity z metodami domyślnymi, wiążesz je boundami i wybierasz między statyczną a dynamiczną dyspozycją.", "You define traits with default methods, constrain them with bounds and choose between static and dynamic dispatch."),
      b("Obsługujesz błędy przez <code>Result</code>, operator <code>?</code> oraz <code>main</code> zwracające <code>Result</code>, bez nadużywania <code>unwrap</code>.", "You handle errors with <code>Result</code>, the <code>?</code> operator and a <code>main</code> returning <code>Result</code>, without overusing <code>unwrap</code>."),
      b("Projektujesz własne enumy błędów z <code>Display</code>, <code>Error</code>, <code>source</code> i konwersjami <code>From</code> — w bibliotece i w aplikacji.", "You design custom error enums with <code>Display</code>, <code>Error</code>, <code>source</code> and <code>From</code> conversions — in both a library and an application.")
    ],
    modules: [
      {
        title: b("Uogólnianie kodu: generyki i traity", "Generalising code: generics and traits"),
        lessons: [
          l("s6-01", b("Generyki: jeden kod, wiele typów", "Generics: one piece of code, many types"), 70, 70,
            b("Parametry typów w funkcjach, strukturach i enumach, monomorfizacja, wiele parametrów, wartości domyślne oraz const generics.", "Type parameters in functions, structs and enums, monomorphisation, multiple parameters, defaults and const generics."), [
              lead(b(
                "Generyki pozwalają zapisać algorytm albo strukturę danych raz i użyć ich z wieloma typami. W przeciwieństwie do typów dynamicznych z innych języków, Rust sprawdza wszystko w czasie kompilacji i nie dokłada pracy w czasie działania: dla każdego konkretnego typu powstaje wyspecjalizowana kopia kodu. Cena jest ukryta w czasie kompilacji i rozmiarze binarnego pliku, nie w wydajności programu.",
                "Generics let you write an algorithm or a data structure once and use it with many types. Unlike dynamic types in other languages, Rust checks everything at compile time and adds no runtime work: each concrete type gets its own specialised copy of the code. The price is paid in compile time and binary size, not in program performance."
              )),
              h(b("Funkcje i struktury generyczne", "Generic functions and structs")),
              p(b(
                "Parametr typu zapisujesz w nawiasach ostrych przy nazwie funkcji lub typu: <code>fn largest&lt;T&gt;(items: &amp;[T]) -&gt; &amp;T</code> albo <code>struct Pair&lt;T&gt; { first: T, second: T }</code>. Nazwa <code>T</code> to konwencja, nie słowo kluczowe — możesz użyć <code>K</code>, <code>V</code>, <code>Item</code>. Sam parametr nie mówi jednak nic o możliwościach typu: dopóki nie dodasz boundu (<code>T: PartialOrd</code>), nie możesz porównywać wartości <code>T</code>. Boundy na bloku <code>impl</code> dodawaj tylko tam, gdzie są potrzebne — konstruktor <code>Pair::new</code> działa dla każdego <code>T</code> i nie powinien wymagać żadnych traitów.",
                "You write a type parameter in angle brackets next to the function or type name: <code>fn largest&lt;T&gt;(items: &amp;[T]) -&gt; &amp;T</code> or <code>struct Pair&lt;T&gt; { first: T, second: T }</code>. The name <code>T</code> is a convention, not a keyword — you can use <code>K</code>, <code>V</code> or <code>Item</code>. The parameter alone says nothing about what the type can do: until you add a bound (<code>T: PartialOrd</code>) you cannot compare values of type <code>T</code>. Add bounds on an <code>impl</code> block only where they are needed — the constructor <code>Pair::new</code> works for any <code>T</code> and should not demand any traits."
              )),
              code("Rust", b("para i największy element", "a pair and the largest element"), `#[derive(Debug)]
struct Pair<T> { first: T, second: T }

impl<T> Pair<T> {
    fn new(first: T, second: T) -> Self {
        Self { first, second }
    }
}

fn largest<T: PartialOrd>(items: &[T]) -> &T {
    let mut max = &items[0];
    for item in &items[1..] {
        if item > max { max = item; }
    }
    max
}

fn main() {
    let numbers = Pair::new(4, 9);
    let label = Pair::new("low", "high");
    println!("{:?} {:?}", numbers, label);
    println!("max: {:?}", largest(&[4, 9, 2])); // 9
}`),
              p(b(
                "Generyczne mogą być też enumy — <code>Option&lt;T&gt;</code>, <code>Result&lt;T, E&gt;</code> i <code>Either&lt;L, R&gt;</code> to typowe przykłady z jednym lub dwoma parametrami. Parametrów może być więcej, a gdy kompilator nie potrafi ich wywnioskować, pomaga turbofish: <code>collect::&lt;Vec&lt;_&gt;&gt;()</code>. Parametr typu może mieć wartość domyślną (<code>struct Wrapper&lt;T = i32&gt;(T)</code>), co jest dozwolone w definicjach struktur, enumów, aliasów i traitów, ale nie w funkcjach. Standardowa biblioteka używa tego w <code>HashMap&lt;K, V, S = RandomState&gt;</code>. Osobna kategoria to <em>const generics</em>: parametr będący wartością, np. <code>fn sum_array&lt;const N: usize&gt;(values: [i32; N]) -&gt; i32</code>. Dzięki nim długość tablicy jest częścią typu i funkcja działa dla każdego rozmiaru bez alokacji.",
                "Enums can be generic too — <code>Option&lt;T&gt;</code>, <code>Result&lt;T, E&gt;</code> and <code>Either&lt;L, R&gt;</code> are typical examples with one or two parameters. There can be more parameters, and when the compiler cannot infer them, the turbofish helps: <code>collect::&lt;Vec&lt;_&gt;&gt;()</code>. A type parameter can have a default (<code>struct Wrapper&lt;T = i32&gt;(T)</code>), which is allowed in struct, enum, type alias and trait definitions, but not in functions. The standard library uses this in <code>HashMap&lt;K, V, S = RandomState&gt;</code>. A separate category is <em>const generics</em>: a parameter that is a value, for example <code>fn sum_array&lt;const N: usize&gt;(values: [i32; N]) -&gt; i32</code>. Thanks to them the array length is part of the type, and the function works for every size without allocation."
              )),
              code("Rust", b("enum generyczny, wartość domyślna i const generic", "a generic enum, a default and a const generic"), `#[derive(Debug)]
enum Either<L, R> {
    Left(L),
    Right(R),
}

// A default type parameter: used when the argument is omitted
#[derive(Debug)]
struct Wrapper<T = i32>(T);

// Const generic: the length is part of the type
fn sum_array<const N: usize>(values: [i32; N]) -> i32 {
    values.into_iter().sum()
}

fn main() {
    let left: Either<i32, &str> = Either::Left(10);
    let default: Wrapper = Wrapper(5); // Wrapper<i32>
    let explicit = Wrapper("text"); // Wrapper<&str>
    println!("{left:?} {default:?} {explicit:?} {}", sum_array([1, 2, 4]));
}`),
              list(
                b("<strong>Monomorfizacja:</strong> kompilator generuje osobną wersję funkcji lub typu dla każdego zestawu konkretnych typów. To statyczna dyspozycja bez narzutu w czasie działania, ale wiele instancji oznacza dłuższą kompilację i większy plik wynikowy.", "<strong>Monomorphisation:</strong> the compiler generates a separate version of a function or type for every set of concrete types. That is static dispatch with no runtime overhead, but many instantiations mean longer compiles and a larger binary."),
                b("<strong>Wiele parametrów:</strong> kolejność ma znaczenie przy turbofish (<code>Result::&lt;Vec&lt;_&gt;, _&gt;::from_iter</code>), a podkreślenie <code>_</code> pozwala zostawić część typów do wywnioskowania. Domyślne parametry typów stosuj w strukturach i traitach, nie w funkcjach.", "<strong>Multiple parameters:</strong> order matters with the turbofish (<code>Result::&lt;Vec&lt;_&gt;, _&gt;::from_iter</code>), and the underscore <code>_</code> lets the compiler infer some of the types. Use default type parameters in structs and traits, not in functions."),
                b("<strong>Const generics:</strong> stabilne od Rusta 1.51 dla parametrów całkowitych i <code>bool</code>/<code>char</code>; obsługują m.in. <code>[T; N]</code> i własne struktury buforów. Bardziej złożone wyrażenia w argumentach const są nadal ograniczone — jeśli kompilator odmawia, przenieś obliczenie do zwykłego parametru lub asercji.", "<strong>Const generics:</strong> stable since Rust 1.51 for integer parameters plus <code>bool</code> and <code>char</code>; they support <code>[T; N]</code> and custom buffer structs. More complex expressions in const arguments are still restricted — if the compiler refuses, move the computation into a regular parameter or an assertion."),
                b("<strong>Generyk czy konkretny typ?</strong> Zaczynaj od konkretnego typu. Uogólniaj, gdy pojawia się drugie użycie, piszesz bibliotekę albo kontener. Generyki w publicznym API zwiększają czas kompilacji i komplikują komunikaty błędów, więc nie dodawaj ich „na zapas”.", "<strong>Generic or concrete type?</strong> Start with a concrete type. Generalise when a second use appears, when you write a library, or when you build a container. Generics in a public API increase compile times and complicate error messages, so do not add them “just in case”.")
              ),
              warn(b(
                "Generyk bez boundów nie pozwala zrobić z wartością <code>T</code> prawie nic: nie można jej skopiować, porównać ani wydrukować. Kompilator zasugeruje dodanie boundu (np. <code>T: PartialOrd</code>), a nie rzutowanie. Z drugiej strony funkcja <code>fn wczytaj&lt;T&gt;() -&gt; T</code> używana tylko z jednym typem to zbędna komplikacja: monomorfizacja wydłuża kompilację, a błędy w głęboko zagnieżdżonych generykach są trudniejsze w czytaniu. Wybieraj generyk, gdy naprawdę kupujesz elastyczność albo usuwasz duplikację.",
                "A generic without bounds lets you do almost nothing with a value of type <code>T</code>: you cannot copy it, compare it or print it. The compiler will suggest adding a bound (for example <code>T: PartialOrd</code>), not a cast. On the other hand, a function <code>fn load&lt;T&gt;() -&gt; T</code> used with just one type is needless complexity: monomorphisation lengthens compiles and errors inside deeply nested generics are harder to read. Choose a generic when it genuinely buys you flexibility or removes duplication."
              )),
              exercise(b("Generyczny stos i min-max", "Generic stack and min-max"), b(
                "Zaimplementuj w swoim projekcie <code>struct Stack&lt;T&gt; { items: Vec&lt;T&gt; }</code> z metodami <code>new</code>, <code>push</code>, <code>pop</code>, <code>peek</code> i <code>is_empty</code>. Napisz też funkcję <code>fn min_max&lt;T: PartialOrd + Copy&gt;(items: &amp;[T]) -&gt; Option&lt;(T, T)&gt;</code>, która zwraca <code>None</code> dla pustej listy. Użyj stosu z <code>i32</code> i z <code>String</code>, a <code>min_max</code> sprawdź na liczbach i na <code>&amp;str</code>.",
                "In your own project, implement <code>struct Stack&lt;T&gt; { items: Vec&lt;T&gt; }</code> with <code>new</code>, <code>push</code>, <code>pop</code>, <code>peek</code> and <code>is_empty</code> methods. Also write <code>fn min_max&lt;T: PartialOrd + Copy&gt;(items: &amp;[T]) -&gt; Option&lt;(T, T)&gt;</code>, which returns <code>None</code> for an empty slice. Use the stack with <code>i32</code> and with <code>String</code>, and test <code>min_max</code> on numbers and on <code>&amp;str</code>."
              ),
                b("<code>Stack&lt;T&gt;</code> działa dla <code>i32</code> i <code>String</code> bez duplikowania kodu", "<code>Stack&lt;T&gt;</code> works for <code>i32</code> and <code>String</code> without duplicated code"),
                b("<code>min_max</code> zwraca <code>None</code> dla pustej listy i poprawną parę dla jednego oraz wielu elementów", "<code>min_max</code> returns <code>None</code> for an empty slice and the right pair for one or many elements"),
                b("W <code>main</code> tworzysz stos przez <code>Stack::&lt;String&gt;::new()</code> lub jawną adnotację typu", "In <code>main</code> you create a stack through <code>Stack::&lt;String&gt;::new()</code> or an explicit type annotation"))
            ]),

          l("s6-02", b("Traity: wspólne zachowania", "Traits: shared behaviour"), 80, 75,
            b("Definiowanie i implementowanie traitów, metody domyślne, boundy, impl Trait, dyn Trait, object safety oraz derive.", "Defining and implementing traits, default methods, bounds, impl Trait, dyn Trait, object safety and derive."), [
              lead(b(
                "Trait to nazwany zestaw metod, które typ może obiecać: „umiem się podsumować”, „umiem obliczyć pole”, „umiem zostać wydrukowany”. Rust nie ma dziedziczenia klas — zamiast niego łączy traity z generykami (statyczna dyspozycja) albo z trait objectami (dynamiczna dyspozycja). Ten sam mechanizm obsługuje zarówno <code>Display</code> i <code>Iterator</code>, jak i Twoje własne abstrakcje.",
                "A trait is a named set of methods a type can promise: “I can summarise myself”, “I can compute my area”, “I can be printed”. Rust has no class inheritance — instead it combines traits with generics (static dispatch) or with trait objects (dynamic dispatch). The same mechanism powers <code>Display</code> and <code>Iterator</code> as well as your own abstractions."
              )),
              h(b("Definiowanie traita, metody domyślne i derive", "Defining a trait, default methods and derive")),
              list(
                b("<strong>Definicja i implementacja:</strong> <code>trait Summary { fn summarize(&amp;self) -&gt; String; }</code> opisuje kontrakt, a <code>impl Summary for Article { ... }</code> dostarcza metod dla konkretnego typu. Metody bez <code>self</code> też są możliwe i wywołuje się je jak <code>Type::method()</code>.", "<strong>Definition and implementation:</strong> <code>trait Summary { fn summarize(&amp;self) -&gt; String; }</code> describes the contract, and <code>impl Summary for Article { ... }</code> provides the methods for a concrete type. Methods without <code>self</code> are allowed too and are called like <code>Type::method()</code>."),
                b("<strong>Metody domyślne:</strong> trait może podać gotowe ciało metody, które wywołuje inne metody traita. Typ może je zostawić albo nadpisać. Dzięki temu dodanie nowej metody z domyślnym ciałem zwykle nie psuje istniejących implementacji.", "<strong>Default methods:</strong> a trait can provide a method body that calls other trait methods. A type can keep it or override it. That is why adding a new method with a default body usually does not break existing implementations."),
                b("<strong>Reguła spójności:</strong> <code>impl Trait for Type</code> jest dozwolone tylko wtedy, gdy trait lub typ pochodzi z Twojego crate'a (reguła sieroty). Nie możesz zaimplementować <code>Display</code> dla <code>Vec&lt;u8&gt;</code>, ale możesz dla własnego typu <code>Pixel</code>. To gwarantuje, że implementacje się nie kolidują.", "<strong>Coherence rule:</strong> <code>impl Trait for Type</code> is allowed only when the trait or the type comes from your crate (the orphan rule). You cannot implement <code>Display</code> for <code>Vec&lt;u8&gt;</code>, but you can for your own <code>Pixel</code> type. This guarantees that implementations never conflict."),
                b("<strong><code>#[derive]</code>:</strong> dla typowych traitów kompilator napisze implementację za Ciebie: <code>Debug</code>, <code>Clone</code>, <code>Copy</code>, <code>PartialEq</code>, <code>Eq</code>, <code>PartialOrd</code>, <code>Ord</code>, <code>Hash</code> i <code>Default</code>. <code>Display</code>, <code>From</code>, <code>Iterator</code> ani <code>Error</code> nie da się wyprowadzić — piszesz je ręcznie albo korzystasz z crate'ów takich jak <code>thiserror</code>.", "<strong><code>#[derive]</code>:</strong> for common traits the compiler writes the implementation for you: <code>Debug</code>, <code>Clone</code>, <code>Copy</code>, <code>PartialEq</code>, <code>Eq</code>, <code>PartialOrd</code>, <code>Ord</code>, <code>Hash</code> and <code>Default</code>. <code>Display</code>, <code>From</code>, <code>Iterator</code> and <code>Error</code> cannot be derived — you write them by hand or use crates such as <code>thiserror</code>.")
              ),
              code("Rust", b("trait z metodą domyślną i Display", "a trait with a default method and Display"), `trait Price {
    fn net(&self) -> f64;
    fn currency(&self) -> &str { "PLN" }
    fn gross(&self) -> String {
        format!("{:.2} {}", self.net() * 1.23, self.currency())
    }
}
#[derive(Debug, Clone, PartialEq)]
struct Book { title: String, price: f64 }
impl Price for Book {
    fn net(&self) -> f64 { self.price }
}
impl std::fmt::Display for Book {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        write!(f, "{} ({})", self.title, self.gross())
    }
}
fn main() {
    let book = Book { title: "Rust in Action".into(), price: 50.0 };
    let copy = book.clone();
    println!("{} == {}", book, copy == book);
}`),
              h(b("Boundy, impl Trait i dyn Trait", "Bounds, impl Trait and dyn Trait")),
              p(b(
                "Funkcja generyczna może korzystać z typu <code>T</code> tylko w zakresie podanym w boundzie: <code>fn notify&lt;T: Summary + Display&gt;(item: &amp;T)</code>. Gdy boundów jest dużo, przenieś je do klauzuli <code>where</code>: <code>fn merge&lt;T, U&gt;(a: &amp;T, b: &amp;U) -&gt; String where T: Summary, U: Summary + Display</code>. Zapis <code>fn notify(item: &amp;impl Summary)</code> to cukier składniowy na parametr generyczny, a <code>-&gt; impl Iterator&lt;Item = u32&gt;</code> w pozycji zwracanej oznacza „jeden konkretny typ, który implementuje <code>Iterator</code>” — w różnych gałęziach nie zwrócisz dwóch różnych typów. Gdy potrzebujesz jednej kolekcji różnych typów albo mniejszego kodu wynikowego, użyj trait object: <code>&amp;dyn Summary</code> lub <code>Box&lt;dyn Summary&gt;</code>. Generyki wybierają implementację w czasie kompilacji (statyczna dyspozycja, monomorfizacja), a <code>dyn Trait</code> korzysta z tablicy metod w czasie działania (dynamiczna dyspozycja, niewielki narzut pośredni).",
                "A generic function can use the type <code>T</code> only within what its bounds allow: <code>fn notify&lt;T: Summary + Display&gt;(item: &amp;T)</code>. When there are many bounds, move them into a <code>where</code> clause: <code>fn merge&lt;T, U&gt;(a: &amp;T, b: &amp;U) -&gt; String where T: Summary, U: Summary + Display</code>. The notation <code>fn notify(item: &amp;impl Summary)</code> is syntactic sugar for a generic parameter, and <code>-&gt; impl Iterator&lt;Item = u32&gt;</code> in return position means “one concrete type that implements <code>Iterator</code>” — you cannot return two different types from different branches. When you need one collection of different types or a smaller binary, use a trait object: <code>&amp;dyn Summary</code> or <code>Box&lt;dyn Summary&gt;</code>. Generics pick the implementation at compile time (static dispatch, monomorphisation), while <code>dyn Trait</code> uses a method table at runtime (dynamic dispatch, a small indirection cost)."
              )),
              code("Rust", b("statyczna i dynamiczna dyspozycja", "static and dynamic dispatch"), `trait Shape {
    fn area(&self) -> f64;
    fn name(&self) -> &'static str;
}
struct Circle(f64);
struct Square(f64);
impl Shape for Circle {
    fn area(&self) -> f64 { std::f64::consts::PI * self.0 * self.0 }
    fn name(&self) -> &'static str { "circle" }
}
impl Shape for Square {
    fn area(&self) -> f64 { self.0 * self.0 }
    fn name(&self) -> &'static str { "square" }
}
fn total_area<T: Shape>(shapes: &[T]) -> f64 {
    shapes.iter().map(|s| s.area()).sum()
}
fn main() {
    let mixed: Vec<Box<dyn Shape>> = vec![Box::new(Circle(1.0)), Box::new(Square(2.0))];
    for shape in &mixed {
        println!("{}: {:.2}", shape.name(), shape.area());
    }
    let circles = [Circle(2.0), Circle(3.0)];
    println!("total: {:.2}", total_area(&circles));
}`),
              warn(b(
                "Nie każdy trait można zamienić w <code>dyn Trait</code>. Trait musi być <em>object safe</em>: żadna jego metoda nie może zwracać <code>Self</code>, przyjmować <code>self</code> po wartości ani mieć własnych parametrów generycznych; metody opatrzone <code>where Self: Sized</code> nie blokują object safety, bo nie trafiają do tablicy metod (dlatego <code>Clone</code> nie jest object safe, a <code>Iterator</code> można użyć jako <code>Box&lt;dyn Iterator&lt;Item = i32&gt;&gt;</code>). Generyki działają zawsze i nie mają narzutu w czasie działania, ale każdy typ tworzy osobną kopię kodu. <code>Box&lt;dyn Trait&gt;</code> pozwala trzymać w jednej kolekcji różne typy — wybieraj go, gdy potrzebujesz heterogenicznej listy, wtyczek albo mniejszego kodu wynikowego.",
                "Not every trait can become a <code>dyn Trait</code>. The trait must be <em>object safe</em>: none of its methods may return <code>Self</code>, take <code>self</code> by value or have generic parameters of their own; methods marked <code>where Self: Sized</code> do not block object safety because they are left out of the method table (that is why <code>Clone</code> is not object safe, while <code>Iterator</code> can be used as <code>Box&lt;dyn Iterator&lt;Item = i32&gt;&gt;</code>). Generics always work and have no runtime overhead, but every type creates a separate copy of the code. <code>Box&lt;dyn Trait&gt;</code> lets one collection hold different types — choose it when you need a heterogeneous list, plugins or a smaller binary."
              )),
              exercise(b("System powiadomień", "Notification system"), b(
                "Zdefiniuj trait <code>Notifier</code> z metodami <code>fn send(&amp;self, msg: &amp;str) -&gt; Result&lt;(), String&gt;</code>, <code>fn channel(&amp;self) -&gt; &amp;str</code> oraz domyślną <code>fn retries(&amp;self) -&gt; u32 { 3 }</code>. Zaimplementuj go dla <code>Email</code> i <code>Sms</code> (w <code>Sms</code> nadpisz <code>retries</code>). Napisz funkcję <code>fn broadcast&lt;T: Notifier&gt;(notifiers: &amp;[T], msg: &amp;str) -&gt; usize</code> zwracającą liczbę udanych wysyłek oraz kolekcję <code>Vec&lt;Box&lt;dyn Notifier&gt;&gt;</code> z oboma typami. Na strukturach użyj <code>#[derive(Debug, Clone, PartialEq)]</code> i sprawdź ich równość.",
                "Define a <code>Notifier</code> trait with <code>fn send(&amp;self, msg: &amp;str) -&gt; Result&lt;(), String&gt;</code>, <code>fn channel(&amp;self) -&gt; &amp;str</code> and a default <code>fn retries(&amp;self) -&gt; u32 { 3 }</code>. Implement it for <code>Email</code> and <code>Sms</code> (override <code>retries</code> in <code>Sms</code>). Write <code>fn broadcast&lt;T: Notifier&gt;(notifiers: &amp;[T], msg: &amp;str) -&gt; usize</code> returning the number of successful sends, and build a <code>Vec&lt;Box&lt;dyn Notifier&gt;&gt;</code> holding both types. Put <code>#[derive(Debug, Clone, PartialEq)]</code> on the structs and compare them for equality."
              ),
                b("Metoda domyślna działa bez nadpisywania, a <code>Sms</code> nadpisuje <code>retries</code>", "The default method works without overriding, and <code>Sms</code> overrides <code>retries</code>"),
                b("Funkcja generyczna z boundem oraz <code>Vec&lt;Box&lt;dyn Notifier&gt;&gt;</code> działają w tym samym programie", "The generic function with a bound and the <code>Vec&lt;Box&lt;dyn Notifier&gt;&gt;</code> both work in the same program"),
                b("Struktury korzystają z <code>derive</code>, a <code>cargo clippy</code> nie zgłasza ostrzeżeń", "The structs use <code>derive</code> and <code>cargo clippy</code> reports no warnings"))
            ])
        ]
      },
      {
        title: b("Błędy jako wartości: Result i własne typy", "Errors as values: Result and custom types"),
        lessons: [
          l("s6-03", b("Result i operator ?", "Result and the ? operator"), 75, 75,
            b("Result&lt;T, E&gt;, dopasowanie Ok/Err, świadome użycie unwrap i expect, propagacja przez ? oraz main zwracające Result.", "Result&lt;T, E&gt;, matching Ok/Err, deliberate use of unwrap and expect, propagation with ? and a main returning Result."), [
              lead(b(
                "Rust nie ma wyjątków. Rzeczy, które mogą się nie udać, zwracają <code>Result&lt;T, E&gt;</code>: <code>Ok(T)</code> z wynikiem albo <code>Err(E)</code> z wyjaśnieniem porażki. <code>Option&lt;T&gt;</code> odpowiada na pytanie „czy jest wartość?”, a <code>Result</code> na pytanie „dlaczego się nie udało?”. Błędy odzyskiwalne — brak pliku, zły format danych wejściowych — to wartości <code>Result</code>; <code>panic!</code> rezerwujemy dla błędów programisty i naruszonych niezmienników.",
                "Rust has no exceptions. Things that can fail return <code>Result&lt;T, E&gt;</code>: <code>Ok(T)</code> with the value or <code>Err(E)</code> explaining the failure. <code>Option&lt;T&gt;</code> answers the question “is there a value?”, while <code>Result</code> answers “why did it fail?”. Recoverable errors — a missing file, malformed input — are <code>Result</code> values; <code>panic!</code> is reserved for programmer mistakes and broken invariants."
              )),
              h(b("Dopasowanie, ? i map_err", "Matching, ? and map_err")),
              p(b(
                "Najprościej obsłużysz wynik przez <code>match</code>, który wymusza zajęcie się obiema gałęziami <code>Ok</code> i <code>Err</code>. Gdy potrzebujesz tylko wartości lub wartości domyślnej, wybierz <code>unwrap_or</code>, <code>unwrap_or_else</code> albo <code>unwrap_or_default</code>; gdy chcesz przekształcić wynik — <code>map</code> (dla <code>Ok</code>) i <code>map_err</code> (dla <code>Err</code>); gdy chcesz łączyć kolejne operacje — <code>and_then</code>. <code>Option</code> zamienisz w <code>Result</code> przez <code>ok_or(błąd)</code> lub <code>ok_or_else(|| ...)</code>. Wewnątrz funkcji zwracającej <code>Result</code> operator <code>?</code> wyciąga wartość z <code>Ok</code>, a przy <code>Err</code> natychmiast zwraca błąd z funkcji, konwertując go przez <code>From</code>. Dzięki temu kod czyta się jak sekwencja kroków bez zagnieżdżonych <code>match</code>.",
                "The simplest way to handle a result is <code>match</code>, which forces you to deal with both the <code>Ok</code> and <code>Err</code> branches. When you only need the value or a fallback, choose <code>unwrap_or</code>, <code>unwrap_or_else</code> or <code>unwrap_or_default</code>; when you want to transform the result — <code>map</code> (for <code>Ok</code>) and <code>map_err</code> (for <code>Err</code>); when you want to chain further operations — <code>and_then</code>. You convert an <code>Option</code> into a <code>Result</code> with <code>ok_or(error)</code> or <code>ok_or_else(|| ...)</code>. Inside a function returning <code>Result</code>, the <code>?</code> operator unwraps the value from <code>Ok</code> and, on <code>Err</code>, immediately returns the error from the function after converting it through <code>From</code>. That is why such code reads like a sequence of steps without nested <code>match</code> expressions."
              )),
              code("Rust", b("parse_port i first_even z operatorem ?", "parse_port and first_even with the ? operator"), `use std::num::ParseIntError;

fn parse_port(text: &str) -> Result<u16, String> {
    let port: u16 = text.trim().parse().map_err(|e: ParseIntError| e.to_string())?;
    if port < 1024 {
        return Err(format!("port {port} is reserved"));
    }
    Ok(port)
}

fn first_even(numbers: &[i32]) -> Result<i32, String> {
    numbers
        .iter()
        .copied()
        .find(|n| *n % 2 == 0)
        .ok_or_else(|| String::from("no even number found"))
}

fn main() {
    match parse_port(" 8080 ") {
        Ok(port) => println!("listening on {port}"),
        Err(message) => eprintln!("error: {message}"),
    }
    println!("{:?} {:?}", parse_port("80"), first_even(&[1, 3, 4]));
}`),
              h(b("unwrap, expect i kiedy wolno ich użyć", "unwrap, expect and when they are acceptable")),
              p(b(
                "<code>unwrap()</code> i <code>expect(\"komunikat\")</code> wyciągają wartość z <code>Ok</code>, a przy <code>Err</code> wywołują panikę — <code>expect</code> dopisuje własny komunikat. To nie jest zakazane narzędzie: w prototypie, teście, przykładzie w dokumentacji albo gdy niezmiennik jest udowodniony (np. <code>\"8080\".parse::&lt;u16&gt;().expect(\"poprawny literał portu\")</code>) <code>expect</code> jest w porządku, a nawet pożądany, bo głośno ujawnia błąd w kodzie. Zasada jest prosta: <code>unwrap</code> na danych od użytkownika, z pliku, sieci lub innego procesu to ukryta panika. Gdy brak wartości jest normalnym przypadkiem, użyj <code>unwrap_or</code>, <code>unwrap_or_else</code>, <code>unwrap_or_default</code>, <code>map</code> lub <code>and_then</code>. W kodzie, który nie powinien panikować, <code>panic!</code>, <code>todo!</code> i <code>unreachable!</code> zostaw na sytuacje naprawdę niemożliwe.",
                "<code>unwrap()</code> and <code>expect(\"message\")</code> pull the value out of <code>Ok</code> and panic on <code>Err</code> — <code>expect</code> adds your own message. It is not a forbidden tool: in a prototype, a test, a documentation example, or when an invariant is proven (for example <code>\"8080\".parse::&lt;u16&gt;().expect(\"valid port literal\")</code>), <code>expect</code> is fine and even desirable because it loudly exposes a bug in the code. The rule is simple: <code>unwrap</code> on data from the user, a file, the network or another process is a hidden panic. When a missing value is a normal case, use <code>unwrap_or</code>, <code>unwrap_or_else</code>, <code>unwrap_or_default</code>, <code>map</code> or <code>and_then</code>. In code that must not panic, keep <code>panic!</code>, <code>todo!</code> and <code>unreachable!</code> for genuinely impossible situations."
              )),
              code("Rust", b("main zwracające Result i propagacja błędów", "a main returning Result and error propagation"), `use std::fs;

fn read_limit(path: &str) -> Result<u32, Box<dyn std::error::Error>> {
    let text = fs::read_to_string(path)?; // io::Error converts via From
    let limit: u32 = text.trim().parse()?; // ParseIntError converts via From
    Ok(limit)
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let limit = read_limit("limit.txt")?;
    println!("limit = {limit}");
    Ok(())
}`),
              tip(b("Propaguj albo obsłuż — nie mieszaj", "Propagate or handle — do not mix"), b(
                "<code>?</code> kończy funkcję i zwraca <code>Err</code> po cichu, konwertując błąd przez <code>From</code> — używaj go, gdy decyzję lepiej zostawić wołającemu. Obsługuj błąd lokalnie (wartość domyślna, ponowna próba, komunikat dla użytkownika), gdy funkcja ma dość kontekstu, by coś z nim zrobić. <code>?</code> działa tylko w funkcji zwracającej <code>Result</code> (albo <code>Option</code> — wtedy dotyczy <code>Option</code>); w funkcji zwracającej <code>()</code> nie użyjesz go bezpośrednio, chyba że zmienisz sygnaturę na <code>-&gt; Result&lt;(), E&gt;</code>. Biblioteki zwykle propagują błędy z konkretnym typem, a aplikacje obsługują je na brzegach: logują, pokazują użytkownikowi i zwracają kod wyjścia.",
                "<code>?</code> ends the function and returns <code>Err</code> silently, converting the error through <code>From</code> — use it when the decision is better left to the caller. Handle an error locally (fallback value, retry, user message) when the function has enough context to do something about it. <code>?</code> works only in a function returning <code>Result</code> (or <code>Option</code> — then it applies to <code>Option</code>); in a function returning <code>()</code> you cannot use it directly unless you change the signature to <code>-&gt; Result&lt;(), E&gt;</code>. Libraries usually propagate errors with a concrete type, while applications handle them at the edges: log them, show them to the user and return an exit code."
              )),
              exercise(b("Łańcuch Result w praktyce", "A Result chain in practice"), b(
                "Napisz funkcję <code>fn parse_pair(line: &amp;str) -&gt; Result&lt;(String, u32), String&gt;</code>, która dzieli wiersz po <code>=</code> (<code>split_once</code>), zwraca błąd przy braku separatora (<code>ok_or</code> lub <code>ok_or_else</code>), parsuje liczbę przez <code>parse</code> i zamienia błąd przez <code>map_err</code>, a potem przycina klucz. W <code>main</code> przetwórz kilka wierszy w pętli, zbierz poprawne pary do <code>Vec</code>, a błędy wypisz przez <code>eprintln!</code>. Dodaj drugą funkcję <code>fn load(path: &amp;str) -&gt; Result&lt;Vec&lt;(String, u32)&gt;, Box&lt;dyn std::error::Error&gt;&gt;</code>, która wczytuje plik przez <code>fs::read_to_string(path)?</code> i korzysta z <code>?</code>.",
                "Write a function <code>fn parse_pair(line: &amp;str) -&gt; Result&lt;(String, u32), String&gt;</code> that splits the line on <code>=</code> (<code>split_once</code>), returns an error when the separator is missing (<code>ok_or</code> or <code>ok_or_else</code>), parses the number with <code>parse</code> and converts the error with <code>map_err</code>, then trims the key. In <code>main</code>, process several lines in a loop, collect valid pairs into a <code>Vec</code> and print errors with <code>eprintln!</code>. Add a second function <code>fn load(path: &amp;str) -&gt; Result&lt;Vec&lt;(String, u32)&gt;, Box&lt;dyn std::error::Error&gt;&gt;</code> that reads the file with <code>fs::read_to_string(path)?</code> and uses <code>?</code>."
              ),
                b("<code>parse_pair</code> używa <code>split_once</code>, <code>ok_or</code> i <code>map_err</code>, bez <code>unwrap</code> na danych wejściowych", "<code>parse_pair</code> uses <code>split_once</code>, <code>ok_or</code> and <code>map_err</code>, with no <code>unwrap</code> on input data"),
                b("<code>main</code> albo funkcja <code>load</code> zwraca <code>Result</code> i używa <code>?</code> do propagacji błędu odczytu pliku", "<code>main</code> or the <code>load</code> function returns <code>Result</code> and uses <code>?</code> to propagate the file read error"),
                b("Poprawne i błędne wiersze są raportowane osobno, a program nie panikuje przy złym wejściu", "Valid and invalid lines are reported separately and the program does not panic on bad input"))
            ]),

          l("s6-04", b("Własne typy błędów", "Custom error types"), 80, 80,
            b("Enum błędów, Display, std::error::Error, konwersje From z operatorem ?, source oraz thiserror i anyhow w praktyce.", "An error enum, Display, std::error::Error, From conversions with the ? operator, source, and thiserror and anyhow in practice."), [
              lead(b(
                "Komunikat błędu jako <code>String</code> jest łatwy w pisaniu i bezużyteczny dla wołającego: nie da się go dopasować ani odróżnić „brak klucza” od „zły port”. <code>Box&lt;dyn Error&gt;</code> jest w porządku w aplikacjach i przykładach, ale wymazuje konkretny typ. Biblioteka powinna zwracać własny, nazwany typ błędu — zwykle <code>enum</code> — żeby wołający mógł reagować na konkretne przypadki, a jednocześnie korzystać z <code>?</code>, <code>source()</code> i gotowych narzędzi.",
                "An error message as a <code>String</code> is easy to write and useless to the caller: you cannot match on it or tell “missing key” apart from “bad port”. <code>Box&lt;dyn Error&gt;</code> is fine in applications and examples, but it erases the concrete type. A library should return its own named error type — usually an <code>enum</code> — so callers can react to specific cases while still using <code>?</code>, <code>source()</code> and the surrounding tooling."
              )),
              h(b("Enum błędów od zera: Display i Error", "An error enum from scratch: Display and Error")),
              p(b(
                "Własny typ błędu to zwykle <code>enum</code>, w którym każdy wariant odpowiada jednemu sposobowi porażki i niesie potrzebne dane: nazwę brakującego klucza, błędną wartość albo źródłowy błąd z niższej warstwy. Aby typ był pełnoprawnym błędem, musi implementować <code>Debug</code> i <code>Display</code> (komunikat dla człowieka), a gdy ma działać z <code>?</code>, <code>Box&lt;dyn Error&gt;</code> i <code>anyhow</code> — także <code>std::error::Error</code>. Metoda <code>source()</code> zwraca <code>Option&lt;&amp;(dyn Error + 'static)&gt;</code> i wskazuje błąd, z którego Twój powstał, co pozwala wypisać cały łańcuch przyczyn. Implementacja <code>From&lt;SourceError&gt; for MyError</code> sprawia, że operator <code>?</code> sam konwertuje błąd źródłowy.",
                "A custom error type is usually an <code>enum</code> where each variant represents one failure mode and carries the data you need: the name of a missing key, a bad value or an underlying error from a lower layer. To be a full-fledged error, the type must implement <code>Debug</code> and <code>Display</code> (the human-readable message) and, to work with <code>?</code>, <code>Box&lt;dyn Error&gt;</code> and <code>anyhow</code>, also <code>std::error::Error</code>. The <code>source()</code> method returns <code>Option&lt;&amp;(dyn Error + 'static)&gt;</code> and points at the error your error came from, which lets callers print the whole chain of causes. Implementing <code>From&lt;SourceError&gt; for MyError</code> makes the <code>?</code> operator convert the source error automatically."
              )),
              code("Rust", b("enum błędu z Display i source", "an error enum with Display and source"), `use std::{fmt, num::ParseIntError};

#[derive(Debug)]
enum PortError {
    BelowRange(u16),
    NotANumber(ParseIntError),
}

impl fmt::Display for PortError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            PortError::BelowRange(p) => write!(f, "port {p} is reserved (below 1024)"),
            PortError::NotANumber(_) => write!(f, "port must be a number"),
        }
    }
}

impl std::error::Error for PortError {
    fn source(&self) -> Option<&(dyn std::error::Error + 'static)> {
        match self {
            PortError::BelowRange(_) => None,
            PortError::NotANumber(err) => Some(err),
        }
    }
}`),
              code("Rust", b("From, operator ? i łańcuch source", "From, the ? operator and the source chain"), `impl From<std::num::ParseIntError> for PortError {
    fn from(source: std::num::ParseIntError) -> Self {
        PortError::NotANumber(source)
    }
}

fn parse_port(input: &str) -> Result<u16, PortError> {
    let port: u16 = input.trim().parse()?; // From converts the error
    if port < 1024 {
        return Err(PortError::BelowRange(port));
    }
    Ok(port)
}

fn main() {
    let err = parse_port("abc").unwrap_err();
    println!("{err}"); // port must be a number
    let source = std::error::Error::source(&err);
    println!("source: {:?}", source.map(|e| e.to_string()));
    println!("{:?}", parse_port("8080")); // Ok(8080)
}`),
              h(b("thiserror, anyhow i granica biblioteki", "thiserror, anyhow and the library boundary")),
              code("Rust", b("ten sam błąd z thiserror", "the same error with thiserror"), `// Cargo.toml: thiserror = "2"
use std::num::ParseIntError;
use thiserror::Error;

#[derive(Debug, Error)]
#[non_exhaustive]
pub enum PortError {
    #[error("port {0} is reserved (below 1024)")]
    BelowRange(u16),
    #[error("port must be a number")]
    NotANumber(#[from] ParseIntError),
}`),
              note(b("Biblioteka czy aplikacja?", "Library or application?"), b(
                "W bibliotece zwracaj konkretny enum błędów — wołający może dopasować warianty i obsłużyć je świadomie. W aplikacji, gdzie błędy trafiają do logów i użytkownika, wygodniejszy jest <code>anyhow::Result&lt;T&gt;</code> z metodą <code>.context(\"nie udało się wczytać konfiguracji\")</code> albo <code>Box&lt;dyn Error&gt;</code>. <code>thiserror</code> (dodawany w <code>Cargo.toml</code> jako <code>thiserror = \"2\"</code>) generuje <code>Display</code>, <code>Error</code>, <code>source()</code> i <code>From</code> z atrybutów <code>#[error]</code> i <code>#[from]</code> — świetnie sprawdza się w bibliotekach. <code>anyhow</code> służy do zbierania różnych błędów i dodawania kontekstu w warstwie aplikacji. Publiczne enumy błędów oznaczaj <code>#[non_exhaustive]</code>, żeby móc dodawać warianty bez łamania semver — wołający spoza crate'a muszą wtedy uwzględnić gałąź <code>_</code>.",
                "In a library, return a concrete error enum — callers can match on variants and handle them deliberately. In an application, where errors end up in logs and in front of the user, <code>anyhow::Result&lt;T&gt;</code> with <code>.context(\"failed to load configuration\")</code> or <code>Box&lt;dyn Error&gt;</code> is more convenient. <code>thiserror</code> (added in <code>Cargo.toml</code> as <code>thiserror = \"2\"</code>) generates <code>Display</code>, <code>Error</code>, <code>source()</code> and <code>From</code> implementations from the <code>#[error]</code> and <code>#[from]</code> attributes — a great fit for libraries. <code>anyhow</code> collects different errors and adds context in the application layer. Mark public error enums <code>#[non_exhaustive]</code> so you can add variants without breaking semver — callers outside your crate must then include a <code>_</code> arm."
              )),
              exercise(b("Własny błąd konfiguracji", "A custom configuration error"), b(
                "W osobnym crate zdefiniuj <code>#[non_exhaustive] pub enum ConfigError</code> z wariantami <code>MissingKey(String)</code>, <code>InvalidValue { key: String, value: String }</code> oraz <code>Io(std::io::Error)</code>. Ręcznie zaimplementuj <code>Display</code>, <code>std::error::Error</code> (z <code>source()</code> zwracającym <code>Some</code> tylko dla <code>Io</code>) i <code>From&lt;std::io::Error&gt;</code>. Napisz funkcję <code>fn load(path: &amp;str) -&gt; Result&lt;String, ConfigError&gt;</code>, która używa <code>?</code> na <code>fs::read_to_string</code>, oraz test jednostkowy sprawdzający przez <code>matches!</code>, że brak klucza daje właściwy wariant. Na koniec zamień ręczne implementacje na <code>thiserror = \"2\"</code> i porównaj komunikaty.",
                "In a separate crate, define <code>#[non_exhaustive] pub enum ConfigError</code> with the variants <code>MissingKey(String)</code>, <code>InvalidValue { key: String, value: String }</code> and <code>Io(std::io::Error)</code>. Manually implement <code>Display</code>, <code>std::error::Error</code> (with <code>source()</code> returning <code>Some</code> only for <code>Io</code>) and <code>From&lt;std::io::Error&gt;</code>. Write a function <code>fn load(path: &amp;str) -&gt; Result&lt;String, ConfigError&gt;</code> that uses <code>?</code> on <code>fs::read_to_string</code>, plus a unit test that uses <code>matches!</code> to check that a missing key produces the right variant. Finally replace the manual implementations with <code>thiserror = \"2\"</code> and compare the messages."
              ),
                b("Ręczna wersja <code>ConfigError</code> implementuje <code>Display</code>, <code>Error</code> i <code>From&lt;std::io::Error&gt;</code>, a <code>?</code> konwertuje błąd odczytu pliku", "The manual <code>ConfigError</code> implements <code>Display</code>, <code>Error</code> and <code>From&lt;std::io::Error&gt;</code>, and <code>?</code> converts the file read error"),
                b("<code>source()</code> zwraca <code>Some</code> dla wariantu <code>Io</code> i <code>None</code> dla pozostałych, a test używa <code>matches!</code>", "<code>source()</code> returns <code>Some</code> for <code>Io</code> and <code>None</code> for the other variants, and the test uses <code>matches!</code>"),
                b("Wersja z <code>thiserror</code> kompiluje się w <code>cargo test</code> i daje te same komunikaty <code>Display</code>", "The <code>thiserror</code> version compiles under <code>cargo test</code> and produces the same <code>Display</code> messages"))
            ])
        ]
      }
    ],
    project: {
      title: b("Projekt: biblioteka konfiguracji z raportem błędów", "Project: a config library with error reporting"),
      text: b(
        "Zbuduj mały crate z biblioteką i binarką do wczytywania konfiguracji w formacie <code>key = value</code> z sekcjami <code>[server]</code>, <code>[db]</code> i komentarzami zaczynającymi się od <code>#</code>. Biblioteka udostępnia <code>Config::parse(&amp;str) -&gt; Result&lt;Config, ConfigError&gt;</code> oraz generyczny getter <code>fn get_as&lt;T: FromStr&gt;(&amp;self, key: &amp;str) -&gt; Result&lt;T, ConfigError&gt;</code> z boundem na błąd parsowania (np. <code>where T::Err: Display</code>). <code>ConfigError</code> to <code>#[non_exhaustive]</code> enum implementujący <code>Display</code>, <code>std::error::Error</code> z <code>source()</code> i <code>From</code> dla błędów wejścia/wyjścia. Binarka wczytuje plik podany w argumencie, wypisuje czytelny łańcuch błędów i zwraca niezerowy kod wyjścia przy porażce.",
        "Build a small crate with a library and a binary that loads configuration in a <code>key = value</code> format with <code>[server]</code> and <code>[db]</code> sections and <code>#</code> comments. The library exposes <code>Config::parse(&amp;str) -&gt; Result&lt;Config, ConfigError&gt;</code> and a generic getter <code>fn get_as&lt;T: FromStr&gt;(&amp;self, key: &amp;str) -&gt; Result&lt;T, ConfigError&gt;</code> with a bound on the parse error (for example <code>where T::Err: Display</code>). <code>ConfigError</code> is a <code>#[non_exhaustive]</code> enum implementing <code>Display</code>, <code>std::error::Error</code> with <code>source()</code> and <code>From</code> for input/output errors. The binary reads the file passed as an argument, prints a readable error chain and exits with a non-zero code on failure."
      ),
      checklist: [
        b("Biblioteka udostępnia <code>Config::parse</code> i generyczny getter <code>get_as&lt;T: FromStr&gt;</code> używany dla co najmniej dwóch typów (np. <code>u16</code> i <code>bool</code>).", "The library exposes <code>Config::parse</code> and a generic getter <code>get_as&lt;T: FromStr&gt;</code> used with at least two types (for example <code>u16</code> and <code>bool</code>)."),
        b("<code>ConfigError</code> jest enumem <code>#[non_exhaustive]</code> z <code>Display</code>, <code>Error</code>, działającym <code>source()</code> i konwersjami <code>From</code>; parser używa <code>?</code> zamiast <code>unwrap</code>.", "<code>ConfigError</code> is a <code>#[non_exhaustive]</code> enum with <code>Display</code>, <code>Error</code>, a working <code>source()</code> and <code>From</code> conversions; the parser uses <code>?</code> instead of <code>unwrap</code>."),
        b("Binarka wypisuje pełny łańcuch przyczyn błędu i kończy się kodem różnym od zera, gdy plik jest błędny lub go brakuje.", "The binary prints the full chain of error causes and exits with a non-zero code when the file is invalid or missing."),
        b("Testy jednostkowe pokrywają poprawny plik, brak klucza i złą wartość; <code>cargo test</code>, <code>cargo clippy -- -D warnings</code> i <code>cargo fmt --check</code> przechodzą.", "Unit tests cover a valid file, a missing key and a bad value; <code>cargo test</code>, <code>cargo clippy -- -D warnings</code> and <code>cargo fmt --check</code> pass.")
      ]
    }
  });
})();
