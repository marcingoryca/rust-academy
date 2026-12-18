/* FERRO — kurs 02: Składnia, typy i funkcje / Syntax, types and functions */
(function () {
  const { b, p, h, lead, list, steps, tip, warn, note, code, exercise, l, c } = window.WD;

  c({
    id: "skladnia",
    title: b("Składnia, typy i funkcje", "Syntax, types and functions"),
    subtitle: b(
      "Zmienne, mutowalność, typy skalarne i złożone, funkcje oraz przepływ sterowania.",
      "Variables, mutability, scalar and compound types, functions and control flow."
    ),
    level: "basics",
    hours: 4,
    palette: ["#ea580c", "#facc15"],
    motif: "types",
    icon: "code",
    description: b(
      "Kurs buduje fundamenty składni Rusta: od wiązania zmiennych i reguł mutowalności, przez pełny przegląd typów skalarnych i złożonych, aż po funkcje, wyrażenia i pętle. Każdy temat kończy się kodem, który możesz sprawdzić lokalnym kompilatorem, oraz ćwiczeniem do wykonania we własnym projekcie Cargo.",
      "This course builds the foundations of Rust syntax: from variable bindings and mutability rules, through a complete tour of scalar and compound types, to functions, expressions and loops. Every topic ends with code you can check with your local compiler and an exercise to complete in your own Cargo project."
    ),
    outcomes: [
      b("Świadomie wybierasz między <code>let</code>, <code>let mut</code>, <code>const</code> i <code>static</code> oraz rozumiesz przesłanianie.", "You consciously choose between <code>let</code>, <code>let mut</code>, <code>const</code> and <code>static</code> and understand shadowing."),
      b("Znasz typy skalarne i złożone, konwertujesz je przez <code>as</code> i unikasz cichych błędów przepełnienia.", "You know scalar and compound types, convert them with <code>as</code> and avoid silent overflow bugs."),
      b("Piszesz funkcje, które zwracają wartości wyrażeniem końcowym, i odróżniasz instrukcje od wyrażeń.", "You write functions that return values with a final expression and tell statements from expressions."),
      b("Sterujesz przepływem programu przez <code>if</code>, <code>loop</code>, <code>while</code> i <code>for</code>, także z etykietami pętli.", "You control program flow with <code>if</code>, <code>loop</code>, <code>while</code> and <code>for</code>, including loop labels.")
    ],
    modules: [
      {
        title: b("Zmienne i typy", "Variables and types"),
        lessons: [
          l("s2-01", b("Zmienne, mutowalność, stałe i przesłanianie", "Variables, mutability, constants and shadowing"), 55, 60,
            b("let, mut, const i static w praktyce oraz shadowing, który pozwala zmienić typ wartości.", "let, mut, const and static in practice, plus shadowing that lets you change a value's type."), [
              lead(b(
                "W Rust zmienna to wiązanie nazwy z wartością, a nie pudełko, do którego można bez ograniczeń wpisywać nowe rzeczy. Domyślnie wiązanie jest niezmienne — kompilator wymusi ten kontrakt i podpowie, gdzie naprawdę potrzebujesz <code>mut</code>.",
                "In Rust a variable is a binding between a name and a value, not a box you can freely overwrite. By default the binding is immutable — the compiler enforces that contract and tells you where you really need <code>mut</code>."
              )),
              p(b(
                "Deklaracja <code>let nazwa = wartość;</code> wnioskuje typ z kontekstu, ale możesz zapisać go jawnie, np. <code>let count: u32 = 0;</code>. Nazwy zmiennych i funkcji piszemy w <code>snake_case</code>. Przypisanie do niemutowalnego wiązania kończy się błędem <code>E0384</code>, a niezgodny typ zostaje wyłapany, zanim program w ogóle się uruchomi.",
                "The declaration <code>let name = value;</code> infers the type from context, but you can also write it explicitly, e.g. <code>let count: u32 = 0;</code>. Variable and function names use <code>snake_case</code>. Assigning to an immutable binding fails with error <code>E0384</code>, and a mismatched type is caught before the program ever runs."
              )),
              h(b("mut, const i static", "mut, const and static")),
              code("Rust", b("mutowalność, stałe i static", "mutability, constants and static"), `fn main() {
    let mut lives = 3;
    lives -= 1;
    println!("Lives: {lives}");

    // Constants are evaluated at compile time and need an explicit type.
    const MAX_LIVES: u32 = 5;
    // Statics live for the whole program and have a fixed memory address.
    static GAME_TITLE: &str = "Ferro Quest";
    println!("{GAME_TITLE}: {lives}/{MAX_LIVES}");

    // A binding may be declared first and assigned once before it is read.
    let score;
    if lives > 0 {
        score = 100;
    } else {
        score = 0;
    }
    println!("Score: {score}");
}`),
              list(
                b("<strong>let</strong> — wiązanie lokalne; domyślnie niemutowalne, a <code>let mut</code> pozwala zmieniać wartość. Typ jest wnioskowany albo podany jawnie.", "<strong>let</strong> — a local binding; immutable by default, while <code>let mut</code> allows changing the value. The type is inferred or written explicitly."),
                b("<strong>const</strong> — stała znana w czasie kompilacji, z obowiązkowym typem i nazwą w <code>UPPER_SNAKE_CASE</code>; jest wstawiana w miejsca użycia, zamiast zajmować jedno miejsce w pamięci.", "<strong>const</strong> — a constant known at compile time, with a mandatory type and an <code>UPPER_SNAKE_CASE</code> name; it is inlined at each use site instead of occupying one memory location."),
                b("<strong>static</strong> — pojedyncza wartość żyjąca przez cały czas działania programu, z własnym adresem w pamięci; nazwa również w <code>UPPER_SNAKE_CASE</code>.", "<strong>static</strong> — a single value living for the entire program run, with its own memory address; the name is also <code>UPPER_SNAKE_CASE</code>."),
                b("<strong>Nazewnictwo</strong> — zmienne i funkcje: <code>snake_case</code>, stałe i statiki: <code>UPPER_SNAKE_CASE</code>, typy i traity: <code>UpperCamelCase</code>.", "<strong>Naming</strong> — variables and functions: <code>snake_case</code>, constants and statics: <code>UPPER_SNAKE_CASE</code>, types and traits: <code>UpperCamelCase</code>.")
              ),
              p(b(
                "Przesłanianie (<em>shadowing</em>) to ponowne użycie <code>let</code> z tą samą nazwą. W przeciwieństwie do <code>mut</code> nie zmieniasz istniejącej wartości, lecz tworzysz nowe wiązanie — dlatego możesz zmienić jego typ. Wiązanie z wewnętrznego bloku znika po zamknięciu bloku, a poprzednia wartość w zasięgu zewnętrznym pozostaje nietknięta.",
                "Shadowing means reusing <code>let</code> with the same name. Unlike <code>mut</code>, you do not modify an existing value but create a new binding — which is why you can change its type. A binding from an inner block disappears when the block ends, and the previous value in the outer scope stays untouched."
              )),
              code("Rust", b("przesłanianie (shadowing)", "shadowing"), `fn main() {
    let spaces = "   ";
    // Shadowing creates a new binding, so the type can change.
    let spaces = spaces.len();
    println!("Spaces: {spaces}");

    let x = 5;
    {
        // This shadows x only inside the block.
        let x = x * 2;
        println!("Inner x: {x}"); // 10
    }
    println!("Outer x: {x}"); // 5

    // Shadowing is not mutation: a new variable is created each time.
    let value = 10;
    let value = value + 5;
    let value = value * 2;
    println!("Value: {value}"); // 30
}`),
              tip(b("Niezainicjalizowane zmienne", "Uninitialized variables"), b(
                "Deklaracja <code>let score;</code> bez wartości jest w porządku, dopóki kompilator widzi przypisanie na każdej ścieżce przed pierwszym odczytem. Jeśli dodasz gałąź, która nic nie przypisuje, dostaniesz błąd o możliwym użyciu niezainicjalizowanej wartości. Pamiętaj też, że przesłanianie tworzy nowe wiązanie: stara wartość nie jest mutowana, tylko przestaje być dostępna pod tą nazwą.",
                "The declaration <code>let score;</code> without a value is fine as long as the compiler sees an assignment on every path before the first read. Add a branch that assigns nothing and you get a possibly-uninitialized error. Remember also that shadowing creates a new binding: the old value is not mutated, it just stops being reachable under that name."
              )),
              exercise(b("Eksperymenty z wiązaniami", "Binding experiments"), b(
                "W nowym projekcie Cargo (<code>cargo new bindings</code>) napisz <code>main</code>, w którym masz licznik z <code>let mut</code> zwiększany w pętli <code>for</code>, stałą <code>const MAX_ATTEMPTS: u32 = 3;</code> używaną w warunku oraz napis przesłaniany jego długością w bajtach (<code>.len()</code>). Uruchom <code>cargo run</code>, a potem celowo usuń <code>mut</code>, żeby zobaczyć komunikat kompilatora.",
                "In a new Cargo project (<code>cargo new bindings</code>) write a <code>main</code> with a <code>let mut</code> counter incremented in a <code>for</code> loop, a <code>const MAX_ATTEMPTS: u32 = 3;</code> used in a condition, and a string shadowed by its length in bytes (<code>.len()</code>). Run <code>cargo run</code>, then deliberately remove <code>mut</code> to see the compiler message."
              ),
                b("Program kompiluje się z <code>mut</code>, a bez niego pokazuje <code>E0384</code>", "The program compiles with <code>mut</code> and shows <code>E0384</code> without it"),
                b("Stała <code>MAX_ATTEMPTS</code> ma jawny typ i nazwę w <code>UPPER_SNAKE_CASE</code>", "The <code>MAX_ATTEMPTS</code> constant has an explicit type and an <code>UPPER_SNAKE_CASE</code> name"),
                b("Wartość po przesłanianiu ma inny typ niż przed nim (np. <code>&amp;str</code> → <code>usize</code>)", "The shadowed value has a different type than before (e.g. <code>&amp;str</code> → <code>usize</code>)"))
            ]),

          l("s2-02", b("Typy skalarne i złożone", "Scalar and compound types"), 65, 65,
            b("Liczby całkowite i zmiennoprzecinkowe, bool, char, krotki i tablice — wraz z konwersjami i pułapkami przepełnienia.", "Integers and floats, bool, char, tuples and arrays — with conversions and overflow pitfalls."), [
              lead(b(
                "Każda wartość w Rust ma typ znany w czasie kompilacji. Typy dzielą się na skalarne — liczby, <code>bool</code> i <code>char</code> — oraz złożone: krotki i tablice, które łączą wiele wartości w jedną całość.",
                "Every value in Rust has a type known at compile time. Types split into scalars — numbers, <code>bool</code> and <code>char</code> — and compounds: tuples and arrays, which group several values into one whole."
              )),
              h(b("Typy skalarne", "Scalar types")),
              list(
                b("Liczby całkowite: <code>i8</code>, <code>i16</code>, <code>i32</code>, <code>i64</code>, <code>i128</code>, <code>isize</code> (ze znakiem) oraz <code>u8</code>, <code>u16</code>, <code>u32</code>, <code>u64</code>, <code>u128</code>, <code>usize</code> (bez znaku). Domyślnie <code>i32</code>; <code>usize</code> i <code>isize</code> mają rozmiar wskaźnika i służą do indeksowania.", "Integers: <code>i8</code>, <code>i16</code>, <code>i32</code>, <code>i64</code>, <code>i128</code>, <code>isize</code> (signed) and <code>u8</code>, <code>u16</code>, <code>u32</code>, <code>u64</code>, <code>u128</code>, <code>usize</code> (unsigned). The default is <code>i32</code>; <code>usize</code> and <code>isize</code> are pointer-sized and used for indexing."),
                b("Liczby zmiennoprzecinkowe: <code>f32</code> i <code>f64</code> (domyślnie <code>f64</code>) zgodne z IEEE-754. Nie implementują <code>Eq</code> ani <code>Ord</code>, więc porównuj je z tolerancją, a kwoty pieniężne licz na liczbach całkowitych.", "Floating-point numbers: <code>f32</code> and <code>f64</code> (default <code>f64</code>) following IEEE-754. They implement neither <code>Eq</code> nor <code>Ord</code>, so compare them with a tolerance and compute money in integer units."),
                b("<code>bool</code>: <code>true</code> albo <code>false</code>. Warunki w <code>if</code> i <code>while</code> muszą mieć dokładnie ten typ — nie ma „prawdziwych” liczb ani napisów.", "<code>bool</code>: <code>true</code> or <code>false</code>. Conditions in <code>if</code> and <code>while</code> must have exactly this type — there are no “truthy” numbers or strings."),
                b("<code>char</code>: pojedynczy znak Unicode w apostrofach, np. <code>'ż'</code> lub <code>'🦀'</code>; zawsze 4 bajty, inaczej niż napis <code>&amp;str</code>.", "<code>char</code>: a single Unicode scalar value in single quotes, e.g. <code>'ñ'</code> or <code>'🦀'</code>; always 4 bytes, unlike a string <code>&amp;str</code>.")
              ),
              code("Rust", b("skalarne, as i checked_add", "scalars, as and checked_add"), `fn main() {
    let small: u8 = 250;
    // Use checked_add instead of relying on overflow behaviour.
    match small.checked_add(10) {
        Some(value) => println!("Sum: {value}"),
        None => println!("u8 overflow prevented"),
    }
    println!("Wrapped: {}", small.wrapping_add(10)); // 4
    println!("Saturated: {}", small.saturating_add(10)); // 255

    let big = small as u32; // widening cast is lossless
    let back = big as u8;   // narrowing cast truncates high bits
    println!("{big} -> {back}");

    let price: f32 = 19.99;
    let approx = price as f64 * 1.23;
    println!("Total: {approx:.2}");

    let ready: bool = true;
    let grade: char = 'A';
    let emoji = '🦀'; // 4 bytes: a Unicode scalar value
    println!("{ready} {grade} {emoji} {}", emoji.len_utf8());
}`),
              h(b("Krotki i tablice", "Tuples and arrays")),
              p(b(
                "Krotka (<code>(T1, T2, ...)</code>) grupuje wartości różnych typów o stałej długości; elementy czytasz przez <code>.0</code>, <code>.1</code> albo rozkładasz wzorcem <code>let (x, y) = point;</code>. Tablica (<code>[T; N]</code>) trzyma stałą liczbę wartości jednego typu na stosie. Indeksowanie jest sprawdzane w czasie działania — wyjście poza zakres panikuje, więc używaj <code>.len()</code> lub <code>.get(index)</code>. Dynamiczną tablicę o zmiennym rozmiarze poznasz później jako <code>Vec&lt;T&gt;</code>.",
                "A tuple (<code>(T1, T2, ...)</code>) groups values of different types with a fixed length; read elements with <code>.0</code>, <code>.1</code> or destructure it with <code>let (x, y) = point;</code>. An array (<code>[T; N]</code>) holds a fixed number of values of one type on the stack. Indexing is checked at runtime — going out of bounds panics, so use <code>.len()</code> or <code>.get(index)</code>. You will later meet the dynamically sized array as <code>Vec&lt;T&gt;</code>."
              )),
              code("Rust", b("krotki, destrukturyzacja i tablice", "tuples, destructuring and arrays"), `fn main() {
    // A tuple groups values of different types with a fixed length.
    let point: (i32, i32, &str) = (10, -4, "origin");
    let (x, y, label) = point; // destructuring
    println!("{label}: ({x}, {y}), first = {}", point.0);

    // An array holds a fixed number of values of one type.
    let days: [u8; 5] = [10, 12, 9, 14, 11];
    let zeros = [0u8; 4];
    println!("len = {}, first = {}", days.len(), days[0]);
    println!("zeros = {zeros:?}");

    let index = 2;
    println!("days[{index}] = {}", days[index]);

    // The length is part of the type, so this would not compile:
    // let other: [u8; 4] = days;

    let sum: u32 = days.iter().map(|d| *d as u32).sum();
    println!("sum = {sum}");
}`),
              warn(b(
                "W buildzie debug <code>250u8 + 10</code> panikuje, ale w release po cichu zawija się do <code>4</code>. Gdy wartość pochodzi od użytkownika lub z obliczeń, wybierz świadomie: <code>checked_add</code> zwraca <code>Option</code>, <code>saturating_add</code> zatrzymuje się na granicy typu, a <code>wrapping_add</code> jawnie deklaruje zawinięcie. Wyjście poza tablicę (<code>days[10]</code>) zawsze panikuje w czasie działania — sprawdzaj długość przez <code>days.len()</code> lub używaj <code>days.get(10)</code>.",
                "In a debug build <code>250u8 + 10</code> panics, but in release it silently wraps to <code>4</code>. When a value comes from the user or from a computation, choose deliberately: <code>checked_add</code> returns an <code>Option</code>, <code>saturating_add</code> stops at the type's limit, and <code>wrapping_add</code> explicitly declares wrap-around. Array indexing out of bounds (<code>days[10]</code>) always panics at runtime — check the length with <code>days.len()</code> or use <code>days.get(10)</code>."
              )),
              exercise(b("Kalkulator temperatur", "Temperature converter"), b(
                "W projekcie Cargo (<code>cargo new temps</code>) napisz program, który przelicza stopnie Celsjusza na Fahrenheita i Kelvina. Funkcja przyjmująca <code>f64</code> niech zwraca krotkę <code>(f64, f64)</code>, a pętla <code>for</code> niech przechodzi po tablicy pięciu temperatur. Dodaj też wariant na <code>u8</code> z <code>checked_add</code>, który wykrywa przepełnienie przy dodaniu 10 stopni.",
                "In a Cargo project (<code>cargo new temps</code>) write a program that converts Celsius to Fahrenheit and Kelvin. A function taking <code>f64</code> should return a tuple <code>(f64, f64)</code>, and a <code>for</code> loop should walk an array of five temperatures. Also add a <code>u8</code> variant using <code>checked_add</code> that detects overflow when adding 10 degrees."
              ),
                b("Program wypisuje wyniki dla całej tablicy temperatur z dokładnością do dwóch miejsc po przecinku", "The program prints results for the whole temperature array with two decimal places"),
                b("Funkcja przelicza stopnie i zwraca krotkę <code>(f64, f64)</code>", "The function converts temperatures and returns a tuple <code>(f64, f64)</code>"),
                b("Wariant na <code>u8</code> używa <code>checked_add</code> i nie panikuje przy wartości 250", "The <code>u8</code> variant uses <code>checked_add</code> and does not panic at 250"))
            ])
        ]
      },
      {
        title: b("Funkcje i przepływ sterowania", "Functions and control flow"),
        lessons: [
          l("s2-03", b("Funkcje i wyrażenia", "Functions and expressions"), 60, 65,
            b("Definiowanie funkcji, przekazywanie argumentów, zwracanie wartości i reguła wyrażenia końcowego.", "Defining functions, passing arguments, returning values and the final-expression rule."), [
              lead(b(
                "Funkcje w Rust definiujesz słowem <code>fn</code>, podając typy parametrów i opcjonalny typ zwracany po <code>-&gt;</code>. Ostatnie wyrażenie w bloku bez średnika staje się wartością funkcji — to idiom, który warto opanować od pierwszego dnia.",
                "In Rust you define functions with the <code>fn</code> keyword, giving parameter types and an optional return type after <code>-&gt;</code>. The last expression in the block without a semicolon becomes the function's value — an idiom worth mastering from day one."
              )),
              h(b("Parametry, zwracanie i typ jednostkowy", "Parameters, returns and the unit type")),
              p(b(
                "Typy parametrów muszą być jawne, bo kompilator nie zgaduje ich z wywołań. Typ zwracany podajesz po <code>-&gt;</code>; bez niego funkcja zwraca typ jednostkowy <code>()</code>, czyli „nic”. Słowo <code>return</code> kończy funkcję natychmiast i przydaje się do wczesnego wyjścia, ale w typowym przypadku wystarczy wyrażenie końcowe bez średnika.",
                "Parameter types must be explicit because the compiler does not guess them from call sites. The return type follows <code>-&gt;</code>; without it the function returns the unit type <code>()</code>, meaning “nothing”. The <code>return</code> keyword exits immediately and is handy for early returns, but in the common case a final expression without a semicolon is enough."
              )),
              code("Rust", b("definicje funkcji i wyrażenie końcowe", "function definitions and the final expression"), `fn double(n: i32) -> i32 {
    n * 2 // final expression becomes the return value
}

fn absolute(n: i32) -> i32 {
    if n < 0 {
        return -n; // early return for the edge case
    }
    n
}

fn print_banner(title: &str) {
    // No arrow means the return type is the unit type ().
    println!("=== {title} ===");
    // Returning () at the end is implicit.
}

fn main() {
    print_banner("Ferro");
    let value = double(21);
    println!("{value}, {}", absolute(-7));
}`),
              h(b("Instrukcje i wyrażenia", "Statements and expressions")),
              list(
                b("Wyrażenie produkuje wartość: literał, wywołanie funkcji, <code>if</code>, <code>match</code> albo blok <code>{ ... }</code>.", "An expression produces a value: a literal, a function call, <code>if</code>, <code>match</code> or a block <code>{ ... }</code>."),
                b("Instrukcja nic nie zwraca: <code>let x = 5;</code> czy definicja <code>fn</code>. Wyrażenie zakończone średnikiem staje się instrukcją i porzuca swoją wartość.", "A statement returns nothing: <code>let x = 5;</code> or a <code>fn</code> definition. An expression ended with a semicolon becomes a statement and discards its value."),
                b("Blok <code>{ ... }</code> jest wyrażeniem, więc możesz przypisać jego wynik do zmiennej.", "A block <code>{ ... }</code> is an expression, so you can assign its result to a variable."),
                b("Funkcje zagnieżdżone są dozwolone, ale nie przechwytują zmiennych z otoczenia — do tego służą domknięcia omawiane w kursie o iteratorach.", "Nested functions are allowed but do not capture variables from the surrounding scope — closures, covered in the iterators course, are for that.")
              ),
              code("Rust", b("blok jako wyrażenie i funkcja zagnieżdżona", "a block as an expression and a nested function"), `// A nested function is allowed, but it cannot capture outer variables.
fn main() {
    fn square(n: i32) -> i32 {
        n * n
    }

    // A block is an expression; its value is the last expression without ';'.
    let area = {
        let side = 4;
        square(side)
    };

    // if is an expression too, as long as both branches have the same type.
    let parity = if area % 2 == 0 { "even" } else { "odd" };
    println!("area = {area}, parity = {parity}");

    // A trailing semicolon turns the value into () and discards it.
    let unit: () = println!("this returns unit");
    let _ = unit;
}`),
              warn(b(
                "Średnik na końcu funkcji zmienia jej wynik w <code>()</code>. Kod <code>fn double(n: i32) -&gt; i32 { n * 2; }</code> nie skompiluje się: kompilator zgłosi <code>mismatched types</code> i pokaże, że oczekiwał <code>i32</code>, a dostał <code>()</code>. Usuń średnik albo napisz jawnie <code>return n * 2;</code>. Ten sam błąd pojawia się, gdy ostatnie wyrażenie jest instrukcją <code>let</code> albo wywołaniem zakończonym średnikiem.",
                "A semicolon at the end of a function turns its result into <code>()</code>. The code <code>fn double(n: i32) -&gt; i32 { n * 2; }</code> will not compile: the compiler reports <code>mismatched types</code> and shows it expected <code>i32</code> but found <code>()</code>. Remove the semicolon or write <code>return n * 2;</code> explicitly. The same error appears when the last expression is a <code>let</code> statement or a call ended with a semicolon."
              )),
              exercise(b("Funkcje bez średników", "Functions without semicolons"), b(
                "W projekcie Cargo (<code>cargo new functions</code>) napisz funkcje <code>add(a: i32, b: i32) -&gt; i32</code>, <code>clamp(value: i32, min: i32, max: i32) -&gt; i32</code> oraz <code>describe(value: i32) -&gt; String</code>. W <code>clamp</code> użyj wczesnego <code>return</code>, w <code>describe</code> zwróć wynik <code>if</code>/<code>else</code> bez średnika, a w <code>main</code> wypisz wyniki dla kilku wartości, w tym ujemnych i spoza zakresu.",
                "In a Cargo project (<code>cargo new functions</code>) write <code>add(a: i32, b: i32) -&gt; i32</code>, <code>clamp(value: i32, min: i32, max: i32) -&gt; i32</code> and <code>describe(value: i32) -&gt; String</code>. Use an early <code>return</code> in <code>clamp</code>, return the <code>if</code>/<code>else</code> result without a semicolon in <code>describe</code>, and print results in <code>main</code> for several values, including negatives and out-of-range ones."
              ),
                b("Wszystkie trzy funkcje kompilują się bez ostrzeżeń <code>cargo check</code>", "All three functions compile without warnings under <code>cargo check</code>"),
                b("<code>clamp</code> zwraca granicę dla wartości spoza zakresu i samą wartość dla wartości w środku", "<code>clamp</code> returns the bound for out-of-range values and the value itself when inside"),
                b("<code>describe</code> zwraca różne napisy dla wartości ujemnej, zera i dodatniej", "<code>describe</code> returns different strings for negative, zero and positive values"))
            ]),

          l("s2-04", b("Przepływ sterowania", "Control flow"), 65, 70,
            b("if jako wyrażenie, pętle loop, while i for, etykiety oraz pierwsze spotkanie z match.", "if as an expression, loop, while and for loops, labels and a first look at match."), [
              lead(b(
                "W Rust <code>if</code> i <code>match</code> są wyrażeniami, więc mogą zwracać wartość, a pętle <code>loop</code>, <code>while</code> i <code>for</code> mają jasno rozdzielone role. Ten rozdział pokazuje, kiedy wybrać którą konstrukcję i jak uniknąć typowych błędów typu „warunek to liczba”.",
                "In Rust <code>if</code> and <code>match</code> are expressions, so they can produce a value, while <code>loop</code>, <code>while</code> and <code>for</code> have clearly separated roles. This lesson shows which construct to pick and how to avoid classic mistakes such as a numeric condition."
              )),
              p(b(
                "Warunek w <code>if</code> musi mieć typ <code>bool</code> — nie ma niejawnej konwersji z liczb ani napisów. Jeśli używasz <code>if</code> jako wyrażenia, oba ramiona muszą mieć ten sam typ. <code>match</code> na razie traktuj jako czytelniejszy odpowiednik łańcucha <code>if</code>/<code>else if</code>; pełne możliwości wzorców poznasz w kursie o strukturach i enumach.",
                "An <code>if</code> condition must have type <code>bool</code> — there is no implicit conversion from numbers or strings. When you use <code>if</code> as an expression, both branches must have the same type. For now treat <code>match</code> as a clearer alternative to an <code>if</code>/<code>else if</code> chain; the full power of patterns comes in the structs and enums course."
              )),
              code("Rust", b("if jako wyrażenie i pierwszy match", "if as an expression and a first match"), `fn main() {
    let temperature = 18;

    // if is an expression: both branches must have the same type.
    let jacket = if temperature < 10 {
        "winter coat"
    } else if temperature < 20 {
        "light jacket"
    } else {
        "t-shirt"
    };
    println!("Take a {jacket}");

    // match maps a value to one of several arms; all arms share one type.
    let advice = match temperature {
        ..=0 => "stay inside",
        1..=15 => "wear a warm layer",
        _ => "you are fine",
    };
    println!("Advice: {advice}");
}`),
              h(b("Pętle: loop, while, for", "Loops: loop, while, for")),
              list(
                b("<code>loop</code> powtarza blok bez warunku; <code>break</code> może zwrócić wartość, np. <code>let x = loop { break 7; };</code>. Używaj go, gdy nie znasz liczby iteracji z góry.", "<code>loop</code> repeats a block unconditionally; <code>break</code> can return a value, e.g. <code>let x = loop { break 7; };</code>. Use it when the number of iterations is unknown up front."),
                b("<code>while</code> działa, dopóki warunek jest <code>true</code>; warunek jest sprawdzany przed każdą iteracją.", "<code>while</code> runs as long as the condition is <code>true</code>; the condition is checked before every iteration."),
                b("<code>for element in sekwencja</code> iteruje po zakresach i kolekcjach. Zakres <code>a..b</code> wyklucza <code>b</code>, a <code>a..=b</code> je włącza. To domyślny wybór w większości przypadków.", "<code>for element in sequence</code> iterates over ranges and collections. The range <code>a..b</code> excludes <code>b</code>, while <code>a..=b</code> includes it. This is the default choice in most cases."),
                b("Etykieta <code>'nazwa:</code> przed pętlą pozwala przerwać lub pominąć iterację zewnętrznej pętli przez <code>break 'nazwa;</code> i <code>continue 'nazwa;</code>. Samo <code>continue</code> pomija resztę bieżącej iteracji.", "A label <code>'name:</code> before a loop lets you break or skip an outer loop with <code>break 'name;</code> and <code>continue 'name;</code>. A plain <code>continue</code> skips the rest of the current iteration.")
              ),
              code("Rust", b("loop z wartością z break oraz while", "loop with a break value and while"), `fn main() {
    // loop repeats until break; break can produce a value.
    let mut count = 0;
    let result = loop {
        count += 1;
        if count == 5 {
            break count * 10;
        }
    };
    println!("result = {result}");

    let mut fuel = 3;
    while fuel > 0 {
        println!("fuel = {fuel}");
        fuel -= 1;
    }
}`),
              code("Rust", b("etykiety pętli, for i zakresy", "loop labels, for and ranges"), `fn main() {
    // Labels let an inner loop break out of an outer loop.
    'rows: for row in 1..=3 {
        for col in 1..=3 {
            if row * col > 4 {
                break 'rows;
            }
            if col == 2 {
                continue; // skip the rest of this iteration
            }
            println!("{row} x {col}");
        }
    }

    // Ranges: a..b excludes b, while a..=b includes it.
    for step in 0..3 {
        print!("{step} ");
    }
    println!();
}`),
              warn(b(
                "Liczba nie jest warunkiem: <code>if 1 { }</code> ani <code>while 0 { }</code> się nie skompiluje — potrzebujesz <code>bool</code>, np. <code>if count != 0 { }</code>. Pamiętaj też, że tylko <code>loop</code> jest wyrażeniem zwracającym wartość; <code>while</code> i <code>for</code> mają typ <code>()</code>, więc <code>let x = while cond { };</code> nie zadziała. W <code>loop</code> każda gałąź <code>break</code> musi zwracać ten sam typ, jeśli przypisujesz wynik do zmiennej.",
                "A number is not a condition: <code>if 1 { }</code> or <code>while 0 { }</code> will not compile — you need a <code>bool</code>, e.g. <code>if count != 0 { }</code>. Remember also that only <code>loop</code> is an expression that yields a value; <code>while</code> and <code>for</code> have type <code>()</code>, so <code>let x = while cond { };</code> does not work. Inside <code>loop</code>, every <code>break</code> branch must produce the same type if you assign the result to a variable."
              )),
              exercise(b("Symulator windy", "Elevator simulator"), b(
                "W projekcie Cargo (<code>cargo new flow</code>) napisz program, który zaczyna od piętra 0 i wykonuje polecenia z tablicy: <code>\"up\"</code>, <code>\"down\"</code>, <code>\"stop\"</code>. Użyj pętli <code>for</code> po poleceniach, <code>match</code> na napisie polecenia, <code>continue</code> dla nieznanych poleceń oraz etykiety pętli, by przerwać sterowanie po <code>\"stop\"</code>. Na końcu wypisz piętro, na którym winda się zatrzymała.",
                "In a Cargo project (<code>cargo new flow</code>) write a program that starts at floor 0 and executes commands from an array: <code>\"up\"</code>, <code>\"down\"</code>, <code>\"stop\"</code>. Use a <code>for</code> loop over the commands, <code>match</code> on the command string, <code>continue</code> for unknown commands and a loop label to stop processing after <code>\"stop\"</code>. Finally print the floor where the elevator stopped."
              ),
                b("Program kompiluje się i poprawnie zatrzymuje po poleceniu <code>\"stop\"</code>", "The program compiles and correctly stops after the <code>\"stop\"</code> command"),
                b("Nieznane polecenie jest pomijane przez <code>continue</code> i wypisuje ostrzeżenie", "An unknown command is skipped with <code>continue</code> and prints a warning"),
                b("Etykieta pętli jest użyta co najmniej raz do przerwania pętli", "A loop label is used at least once to break the loop"))
            ])
        ]
      }
    ],
    project: {
      title: b("Kalkulator paragonu", "Receipt calculator"),
      text: b(
        "Zbuduj w osobnym projekcie Cargo (<code>cargo new receipt</code>) program liczący wartość koszyka zakupów. Pozycje trzymaj w tablicy krotek <code>(&amp;str, u32, f64)</code> — nazwa, ilość, cena — a sumę licz w funkcji. Użyj stałej <code>const TAX_RATE: f64</code>, pętli <code>for</code> do wypisania pozycji oraz wyrażenia <code>if</code> do decyzji o darmowej dostawie powyżej progu.",
        "Build a program in a separate Cargo project (<code>cargo new receipt</code>) that totals a shopping basket. Keep items in an array of tuples <code>(&amp;str, u32, f64)</code> — name, quantity, price — and compute the total in a function. Use a <code>const TAX_RATE: f64</code>, a <code>for</code> loop to print the items and an <code>if</code> expression to decide on free delivery above a threshold."
      ),
      checklist: [
        b("Program uruchamia się przez <code>cargo run</code> i wypisuje każdą pozycję paragonu", "The program runs with <code>cargo run</code> and prints every receipt line"),
        b("Suma pozycji jest liczona w funkcji przyjmującej tablicę krotek", "The item total is computed in a function that takes the tuple array"),
        b("Stawka podatku jest stałą <code>const</code> z jawnym typem <code>f64</code>", "The tax rate is a <code>const</code> with an explicit <code>f64</code> type"),
        b("Decyzja o darmowej dostawie jest wyrażeniem <code>if</code>/<code>else</code> przypisanym do zmiennej", "The free-delivery decision is an <code>if</code>/<code>else</code> expression assigned to a variable")
      ]
    }
  });
})();
