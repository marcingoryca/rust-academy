/* FERRO — kurs 04: Struktury, enumy i dopasowanie / Structs, enums and pattern matching */
(function () {
  const { b, p, h, lead, list, steps, tip, warn, note, code, exercise, l, c } = window.WD;

  c({
    id: "struktury",
    title: b("Struktury, enumy i dopasowanie", "Structs, enums and pattern matching"),
    subtitle: b(
      "Własne typy danych, metody, enumy z danymi, Option oraz wyrażenie match.",
      "Custom data types, methods, enums with data, Option and the match expression."
    ),
    level: "basics",
    hours: 5,
    palette: ["#9a3412", "#f97316"],
    motif: "structs",
    icon: "cube",
    description: b(
      "Zamiast luźnych zmiennych i napisów poznasz typy, które opisują intencję: struktury z metodami, enumy z danymi, <code>Option</code> zamiast pustych wartości oraz <code>match</code>, który wymusza obsłużenie każdego przypadku. Na końcu zaprojektujesz własny typ z <code>Display</code>, <code>From</code> i <code>TryFrom</code>.",
      "Instead of loose variables and strings you will learn types that express intent: structs with methods, enums carrying data, <code>Option</code> instead of empty values and <code>match</code> that forces you to handle every case. At the end you will design your own type with <code>Display</code>, <code>From</code> and <code>TryFrom</code>."
    ),
    outcomes: [
      b("Definiujesz struktury nazwane, krotkowe i jednostkowe oraz piszesz dla nich metody w blokach <code>impl</code>.", "You define named, tuple and unit structs and write methods for them in <code>impl</code> blocks."),
      b("Modelujesz warianty danych enumem i bezpiecznie obsługujesz brak wartości przez <code>Option&lt;T&gt;</code>.", "You model data variants with an enum and safely handle missing values with <code>Option&lt;T&gt;</code>."),
      b("Piszesz wyczerpujące <code>match</code> z destrukturyzacją, zakresami, guardami i wiązaniem <code>@</code>.", "You write exhaustive <code>match</code> expressions with destructuring, ranges, guards and <code>@</code> bindings."),
      b("Implementujesz <code>Display</code>, <code>From&lt;&amp;str&gt;</code> i <code>TryFrom&lt;&amp;str&gt;</code>, żeby zamienić tekst na bezpieczny typ.", "You implement <code>Display</code>, <code>From&lt;&amp;str&gt;</code> and <code>TryFrom&lt;&amp;str&gt;</code> to turn text into a safe type.")
    ],
    modules: [
      {
        title: b("Własne typy", "Custom types"),
        lessons: [
          l("s4-01", b("Struktury i metody", "Structs and methods"), 65, 65,
            b("struct z polami nazwanymi, tuple struct, unit struct, bloki impl, self i deriving Debug.", "Structs with named fields, tuple structs, unit structs, impl blocks, self and deriving Debug."), [
              lead(b(
                "Struktura łączy kilka powiązanych wartości w jeden nowy typ o własnej nazwie. Dzięki niej funkcja przyjmująca <code>Rectangle</code> nie musi zgadywać, co znaczą luźne liczby <code>4.0</code> i <code>3.0</code> — a kompilator pilnuje, żeby wszystkie pola miały właściwe typy.",
                "A struct combines several related values into one new type with its own name. Thanks to it, a function taking a <code>Rectangle</code> does not have to guess what the loose numbers <code>4.0</code> and <code>3.0</code> mean — and the compiler ensures every field has the right type."
              )),
              p(b(
                "Definicję tworzysz słowem <code>struct</code>, podając nazwę i typy pól. Instancję budujesz, podając wartości wszystkich pól; jeśli zmienna nazywa się tak samo jak pole, użyj skrótu <code>User { username, active }</code> (<em>field init shorthand</em>). Zapis <code>..other</code> uzupełnia brakujące pola z innej instancji, przenosząc lub kopiując ich wartości. Mutowalność deklarujesz przy zmiennej (<code>let mut</code>) i dotyczy całej instancji, nie pojedynczego pola.",
                "You create a definition with the <code>struct</code> keyword, giving the name and field types. You build an instance by providing values for every field; when a variable has the same name as a field, use the shorthand <code>User { username, active }</code> (<em>field init shorthand</em>). The <code>..other</code> syntax fills the missing fields from another instance, moving or copying their values. Mutability is declared on the variable (<code>let mut</code>) and applies to the whole instance, not to a single field."
              )),
              h(b("Struktury z polami nazwanymi", "Structs with named fields")),
              code("Rust", b("struktury nazwane, krotkowe i jednostkowe", "named, tuple and unit structs"), `#[derive(Debug)]
struct User {
    username: String,
    active: bool,
    sign_in_count: u64,
}
#[derive(Debug)]
struct Color(u8, u8, u8); // tuple struct: fields accessed by index
#[derive(Debug)]
struct Guest; // unit struct: no fields, useful as a marker type

fn main() {
    // Field init shorthand: variables with matching names fill the fields.
    let username = String::from("ferris");
    let user1 = User { username, active: true, sign_in_count: 1 };
    // Struct update syntax takes the remaining fields from another value.
    let user2 = User { sign_in_count: 2, ..user1 };
    println!("{user2:?}");

    let mut color = Color(255, 128, 0);
    color.1 = 64; // now 255, 64, 0
    println!("{color:?} {:?}", Guest);
}`),
              h(b("Metody i funkcje stowarzyszone", "Methods and associated functions")),
              list(
                b("Blok <code>impl Rectangle { ... }</code> grupuje funkcje związane z typem. Metoda to funkcja, której pierwszym parametrem jest <code>self</code> w jednej z trzech postaci.", "An <code>impl Rectangle { ... }</code> block groups functions related to the type. A method is a function whose first parameter is <code>self</code> in one of three forms."),
                b("<code>fn area(&amp;self) -&gt; f64</code> pożycza instancję tylko do odczytu — po wywołaniu nadal jesteś jej właścicielem. To najczęstszy wariant.", "<code>fn area(&amp;self) -&gt; f64</code> borrows the instance read-only — you still own it after the call. This is the most common form."),
                b("<code>fn scale(&amp;mut self, factor: f64)</code> pożycza mutowalnie, więc może zmieniać pola; wywołanie wymaga <code>let mut</code>.", "<code>fn scale(&amp;mut self, factor: f64)</code> borrows mutably, so it can change fields; calling it requires <code>let mut</code>."),
                b("<code>fn into_square(self) -&gt; Rectangle</code> przejmuje własność i zużywa instancję — wybieraj go świadomie, gdy metoda zmienia typ lub reprezentację.", "<code>fn into_square(self) -&gt; Rectangle</code> takes ownership and consumes the instance — choose it deliberately when a method changes the type or representation."),
                b("<code>fn new(width: f64, height: f64) -&gt; Self</code> to funkcja stowarzyszona (bez <code>self</code>), wywoływana jako <code>Rectangle::new(4.0, 3.0)</code>; <code>Self</code> oznacza typ, dla którego piszesz <code>impl</code>.", "<code>fn new(width: f64, height: f64) -&gt; Self</code> is an associated function (no <code>self</code>), called as <code>Rectangle::new(4.0, 3.0)</code>; <code>Self</code> means the type you are writing <code>impl</code> for.")
              ),
              code("Rust", b("impl, self i #[derive(Debug)]", "impl, self and #[derive(Debug)]"), `#[derive(Debug)]
struct Rectangle {
    width: f64,
    height: f64,
}

impl Rectangle {
    // Associated function: called as Rectangle::new(..).
    fn new(width: f64, height: f64) -> Self {
        Self { width, height }
    }
    fn area(&self) -> f64 {
        self.width * self.height
    }
    fn scale(&mut self, factor: f64) {
        self.width *= factor;
        self.height *= factor;
    }
}

fn main() {
    let mut rect = Rectangle::new(4.0, 3.0);
    rect.scale(2.0);
    println!("area = {:.2}, rect = {rect:#?}", rect.area());
}`),
              note(b("Debug: {:?} i {:#?}", "Debug: {:?} and {:#?}"), b(
                "Dzięki <code>#[derive(Debug)]</code> kompilator generuje implementację <code>Debug</code>, więc możesz wypisać instancję przez <code>{:?}</code> w <code>println!</code> lub przez <code>dbg!</code>. Format <code>{:#?}</code> rozkłada strukturę na wiele linii z wcięciami i przydaje się przy większych danych. Zwykłe <code>{}</code> wymaga implementacji <code>Display</code>, której struktury nie dostają automatycznie; <code>#[derive(Debug)]</code> nie zadziała, jeśli któreś pole nie implementuje <code>Debug</code>. W praktyce często dodaje się też <code>Clone</code> i <code>PartialEq</code>.",
                "With <code>#[derive(Debug)]</code> the compiler generates a <code>Debug</code> implementation, so you can print an instance with <code>{:?}</code> in <code>println!</code> or with <code>dbg!</code>. The <code>{:#?}</code> format spreads the struct over multiple indented lines and is handy for larger data. Plain <code>{}</code> requires a <code>Display</code> implementation, which structs do not get automatically; <code>#[derive(Debug)]</code> will not work if any field does not implement <code>Debug</code>. In practice you often derive <code>Clone</code> and <code>PartialEq</code> as well."
              )),
              exercise(b("Biblioteka prostokątów", "Rectangle toolkit"), b(
                "W projekcie Cargo (<code>cargo new rectangles</code>) zdefiniuj <code>Rectangle { width: f64, height: f64 }</code> z <code>#[derive(Debug)]</code> oraz blok <code>impl</code> z funkcjami <code>new</code>, <code>area(&amp;self)</code>, <code>perimeter(&amp;self)</code>, <code>scale(&amp;mut self, factor: f64)</code> i <code>from_square(size: f64)</code>. Dodaj też <code>struct Meters(f64)</code> z metodą <code>to_centimeters(&amp;self)</code>. W <code>main</code> utwórz prostokąt, przeskaluj go i wypisz pola oraz <code>{:#?}</code>.",
                "In a Cargo project (<code>cargo new rectangles</code>) define <code>Rectangle { width: f64, height: f64 }</code> with <code>#[derive(Debug)]</code> and an <code>impl</code> block with <code>new</code>, <code>area(&amp;self)</code>, <code>perimeter(&amp;self)</code>, <code>scale(&amp;mut self, factor: f64)</code> and <code>from_square(size: f64)</code>. Also add <code>struct Meters(f64)</code> with a <code>to_centimeters(&amp;self)</code> method. In <code>main</code> create a rectangle, scale it and print both the fields and <code>{:#?}</code>."
              ),
                b("Metody <code>area</code> i <code>perimeter</code> przyjmują <code>&amp;self</code> i nie zmieniają prostokąta", "<code>area</code> and <code>perimeter</code> take <code>&amp;self</code> and do not modify the rectangle"),
                b("<code>scale</code> wymaga <code>&amp;mut self</code>, a <code>from_square</code> jest funkcją stowarzyszoną bez <code>self</code>", "<code>scale</code> takes <code>&amp;mut self</code>, and <code>from_square</code> is an associated function without <code>self</code>"),
                b("Program wypisuje instancję przez <code>{:?}</code> lub <code>{:#?}</code> i uruchamia się przez <code>cargo run</code>", "The program prints the instance with <code>{:?}</code> or <code>{:#?}</code> and runs with <code>cargo run</code>"))
            ]),

          l("s4-02", b("Enumy i Option", "Enums and Option"), 65, 70,
            b("Jeden typ, wiele wariantów: enumy z danymi, Option, match, if let, while let i let ... else.", "One type, many variants: enums with data, Option, match, if let, while let and let ... else."), [
              lead(b(
                "Enum mówi, że wartość jest jednym z kilku wariantów, a każdy wariant może nieść własne dane. Zamiast trzymać obok siebie napis <code>kind</code>, kilka opcjonalnych pól i boolean <code>is_valid</code>, opisujesz możliwe przypadki w jednym typie — a kompilator nie pozwoli zapomnieć o żadnym z nich.",
                "An enum says that a value is one of several variants, and each variant may carry its own data. Instead of keeping a <code>kind</code> string, a few optional fields and an <code>is_valid</code> boolean side by side, you describe the possible cases in one type — and the compiler will not let you forget any of them."
              )),
              h(b("Enumy z danymi", "Enums with data")),
              p(b(
                "Warianty enumu mogą być puste (<code>Quit</code>), krotkowe (<code>Write(String)</code>) albo mieć nazwane pola (<code>Move { x: i32, y: i32 }</code>), podobnie jak struktury. Wszystkie warianty należą do jednego typu, więc funkcja przyjmująca <code>Message</code> obsługuje je przez <code>match</code>. <code>Option&lt;T&gt;</code> z biblioteki standardowej to dokładnie taki enum: <code>Some(T)</code> albo <code>None</code>.",
                "Enum variants can be empty (<code>Quit</code>), tuple-like (<code>Write(String)</code>) or have named fields (<code>Move { x: i32, y: i32 }</code>), much like structs. All variants belong to one type, so a function taking a <code>Message</code> handles them with <code>match</code>. The standard library's <code>Option&lt;T&gt;</code> is exactly such an enum: <code>Some(T)</code> or <code>None</code>."
              )),
              code("Rust", b("enum z danymi i match na wariantach", "an enum with data and matching its variants"), `enum Message {
    Quit,                       // no data
    Move { x: i32, y: i32 },    // named fields like a struct
    Write(String),              // a single value
    ChangeColor(u8, u8, u8),    // a tuple of values
}

fn handle(msg: Message) -> String {
    match msg {
        Message::Quit => String::from("quit"),
        Message::Move { x, y } => format!("move to ({x}, {y})"),
        Message::Write(text) => format!("write {text}"),
        Message::ChangeColor(r, g, b) => format!("color #{r:02x}{g:02x}{b:02x}"),
    }
}

fn main() {
    println!("{}", handle(Message::Move { x: 3, y: -1 }));
    println!("{}", handle(Message::ChangeColor(255, 128, 0)));
    println!("{}", handle(Message::Quit));
}`),
              h(b("Option&lt;T&gt; i wygodne wzorce", "Option&lt;T&gt; and convenient patterns")),
              code("Rust", b("map, unwrap_or, if let i let ... else", "map, unwrap_or, if let and let ... else"), `fn main() {
    let value: Option<i32> = Some(8);
    // map transforms the inner value and leaves None untouched.
    println!("{:?}", value.map(|v| v * 2)); // Some(16)
    // unwrap_or supplies a fallback instead of panicking.
    println!("{}", None.unwrap_or(0)); // 0
    // if let handles a single variant without writing a full match.
    if let Some(v) = value {
        println!("got {v}");
    }
    // let ... else must diverge (return, break, continue, panic!) in else.
    let Some(v) = value else {
        println!("nothing here");
        return;
    };
    println!("let-else got {v}");
    // match is exhaustive: both Some and None are required.
    let doubled = match value {
        Some(n) => n * 2,
        None => 0,
    };
    println!("doubled = {doubled}");
}`),
              code("Rust", b("while let i operator ? na Option", "while let and the ? operator on Option"), `fn first_even(numbers: &[i32]) -> Option<i32> {
    let mut index = 0;
    // while let repeats as long as the pattern matches Some(value).
    while let Some(&value) = numbers.get(index) {
        if value % 2 == 0 {
            return Some(value);
        }
        index += 1;
    }
    None
}
fn half(n: i32) -> Option<i32> {
    (n % 2 == 0).then(|| n / 2)
}
fn quarter(n: i32) -> Option<i32> {
    // The ? operator returns early on None, otherwise unwraps Some.
    let step = half(n)?;
    half(step)
}
fn main() {
    println!("{:?}", first_even(&[3, 5, 8, 10])); // Some(8)
    println!("{:?}", quarter(12)); // Some(3)
    println!("{:?}", quarter(10)); // None
}`),
              tip(b("Option to nie null", "Option is not null"), b(
                "<code>Option&lt;T&gt;</code> to zwykły enum z biblioteki standardowej: <code>Some(T)</code> albo <code>None</code>. Kompilator nie pozwoli użyć wartości z <code>Option</code> bez rozpakowania, więc puste wartości zaskoczą cię tylko wtedy, gdy sam wywołasz <code>unwrap()</code> lub <code>expect()</code> — te dwie metody panikują przy <code>None</code>. W funkcji zwracającej <code>Option</code> operator <code>?</code> zwraca <code>None</code> wcześniej, a ten sam znak w funkcji zwracającej <code>Result</code> obsługuje błędy. Do wartości domyślnej służy <code>unwrap_or</code>, do przekształcenia <code>map</code>, a do łańcucha kolejnych kroków <code>and_then</code>.",
                "<code>Option&lt;T&gt;</code> is an ordinary standard library enum: <code>Some(T)</code> or <code>None</code>. The compiler will not let you use the value inside an <code>Option</code> without unwrapping it, so missing values only surprise you when you call <code>unwrap()</code> or <code>expect()</code> yourself — both panic on <code>None</code>. In a function returning <code>Option</code> the <code>?</code> operator returns <code>None</code> early, while in a function returning <code>Result</code> the same symbol handles errors. Use <code>unwrap_or</code> for a default, <code>map</code> to transform the inner value and <code>and_then</code> to chain fallible steps."
              )),
              exercise(b("Bezpieczne przetwarzanie danych", "Safe data processing"), b(
                "W projekcie Cargo (<code>cargo new options</code>) napisz funkcje <code>divide(a: f64, b: f64) -&gt; Option&lt;f64&gt;</code> oraz <code>first_positive(values: &amp;[i32]) -&gt; Option&lt;i32&gt;</code>, która iteruje przez <code>values.iter()</code> z pętlą <code>while let</code>. W <code>main</code> wyciągnij wartość z <code>Option</code> przez <code>let ... else</code> z wcześniejszym wyjściem oraz policz <code>divide(10.0, 0.0).unwrap_or(0.0)</code>. Dodaj enum <code>Task { Todo(String), Done { title: String, score: u8 } }</code> i funkcję wypisującą zadanie przez <code>match</code>.",
                "In a Cargo project (<code>cargo new options</code>) write the functions <code>divide(a: f64, b: f64) -&gt; Option&lt;f64&gt;</code> and <code>first_positive(values: &amp;[i32]) -&gt; Option&lt;i32&gt;</code>, iterating over <code>values.iter()</code> with a <code>while let</code> loop. In <code>main</code> extract a value from an <code>Option</code> with <code>let ... else</code> and an early return, and compute <code>divide(10.0, 0.0).unwrap_or(0.0)</code>. Add an enum <code>Task { Todo(String), Done { title: String, score: u8 } }</code> and a function that prints a task with <code>match</code>."
              ),
                b("Funkcja <code>divide</code> zwraca <code>None</code> dla dzielnika 0.0, a <code>first_positive</code> zwraca <code>None</code> dla pustej tablicy lub tablicy bez liczb dodatnich", "<code>divide</code> returns <code>None</code> for a 0.0 divisor, and <code>first_positive</code> returns <code>None</code> for an empty slice or one with no positive numbers"),
                b("W kodzie działają <code>if let</code>, <code>while let</code> oraz <code>let ... else</code> z rozgałęzieniem kończącym funkcję", "The code uses <code>if let</code>, <code>while let</code> and <code>let ... else</code> with a diverging branch"),
                b("Program nie wywołuje <code>unwrap()</code> ani <code>expect()</code> i obsługuje oba warianty <code>Option</code>", "The program calls neither <code>unwrap()</code> nor <code>expect()</code> and handles both <code>Option</code> variants"))
            ]),
        ]
      },
      {
        title: b("Dopasowanie i projektowanie", "Matching and design"),
        lessons: [
          l("s4-03", b("match i wzorce", "match and patterns"), 70, 75,
            b("Wzorce literalne, zakresy, destrukturyzacja, alternatywy, guardy, wiązanie @ i wyczerpywalność.", "Literal patterns, ranges, destructuring, alternatives, guards, @ bindings and exhaustiveness."), [
              lead(b(
                "Wyrażenie <code>match</code> porównuje wartość z listą wzorców i wykonuje pierwsze pasujące ramię. Wzorce są znacznie potężniejsze niż porównania <code>==</code>: rozkładają struktury, enumy i krotki na części, sprawdzają zakresy i pozwalają dostać się do danych bez kopiowania.",
                "<code>match</code> compares a value against a list of patterns and runs the first matching arm. Patterns are far more powerful than <code>==</code> comparisons: they take structs, enums and tuples apart, check ranges and let you reach into data without copying it."
              )),
              h(b("Wzorce literalne, zakresy i alternatywy", "Literal patterns, ranges and alternatives")),
              code("Rust", b("literały, zakresy, |, @ i guard", "literals, ranges, |, @ and guards"), `fn describe(n: i32) -> &'static str {
    match n {
        0 => "zero",
        1..=9 => "single digit",          // inclusive range
        10 | 20 | 30 => "round number",   // alternatives with |
        n @ 100..=999 => {
            println!("big number: {n}");
            "three digits"
        }
        n if n < 0 => "negative",         // guard: extra condition
        _ => "other",                     // catch-all, must come last
    }
}
fn main() {
    for n in [0, 7, 20, 150, -3, 42] {
        println!("{n}: {}", describe(n));
    }
}`),
              p(b(
                "Kompilator wymaga, żeby <code>match</code> był wyczerpujący — każda możliwa wartość musi pasować do jakiegoś ramienia; inaczej dostaniesz błąd <code>E0004</code> z listą brakujących wzorców. Kolejność ma znaczenie: wygrywa pierwsze pasujące ramię, więc <code>_</code> musi stać na końcu. Guard <code>if warunek</code> dokłada dodatkowe sprawdzenie, ale nie liczy się do wyczerpywalności — jeśli wszystkie przypadki mają guardy, i tak potrzebujesz ramienia <code>_</code>. Wszystkie ramiona muszą zwracać ten sam typ.",
                "The compiler requires <code>match</code> to be exhaustive — every possible value must match some arm; otherwise you get error <code>E0004</code> listing the missing patterns. Order matters: the first matching arm wins, so <code>_</code> must come last. A guard <code>if condition</code> adds an extra check but does not count towards exhaustiveness — if every arm has a guard, you still need a <code>_</code> arm. All arms must return the same type."
              )),
              h(b("Destrukturyzacja i wiązanie", "Destructuring and binding")),
              code("Rust", b("destrukturyzacja struktur, enumów i krotek", "destructuring structs, enums and tuples"), `struct Point { x: i32, y: i32 }
enum Shape {
    Circle { center: Point, radius: f64 },
    Rect(Point, Point),
    Empty,
}
fn area(shape: &Shape) -> f64 {
    match shape {
        Shape::Circle { radius, .. } => 3.14159 * radius * radius,
        Shape::Rect(Point { x: x1, y: y1 }, Point { x: x2, y: y2 }) => {
            let (w, h) = ((x2 - x1).abs() as f64, (y2 - y1).abs() as f64);
            w * h
        }
        Shape::Empty => 0.0,
    }
}
fn main() {
    let circle = Shape::Circle { center: Point { x: 0, y: 0 }, radius: 2.0 };
    let rect = Shape::Rect(Point { x: 0, y: 0 }, Point { x: 4, y: 3 });
    let empty = Shape::Empty;
    for shape in [&circle, &rect, &empty] {
        println!("{:.2}", area(shape));
    }
}`),
              list(
                b("Struktury dopasowujesz po nazwach pól (<code>Point { x, y }</code>), a gdy nie potrzebujesz wszystkich, użyj <code>..</code>: <code>Point { x, .. }</code>. Krotki rozkładasz nawiasami okrągłymi, np. <code>(x, y)</code>.", "Match structs by field names (<code>Point { x, y }</code>), and when you do not need every field use <code>..</code>: <code>Point { x, .. }</code>. Destructure tuples with parentheses, e.g. <code>(x, y)</code>."),
                b("<code>_</code> ignoruje wartość, a <code>_name</code> wiąże ją z nazwą — przydatne w armach z guardem, gdy wartość jest potrzebna tylko w warunku.", "<code>_</code> ignores a value, while <code>_name</code> binds it to a name — handy in guarded arms where the value is only needed for the condition."),
                b("Wiązanie <code>@</code> łączy sprawdzenie wzorca z przechwyceniem całej wartości: <code>n @ 100..=999</code> pasuje do zakresu i udostępnia liczbę jako <code>n</code>.", "The <code>@</code> binding combines a pattern check with capturing the whole value: <code>n @ 100..=999</code> matches the range and exposes the number as <code>n</code>."),
                b("Dopasowanie referencji działa przez <em>match ergonomics</em>: przy <code>match &amp;maybe_name</code> wzorzec <code>Some(name)</code> wiąże referencję bez przenoszenia wartości. Jawne <code>ref</code> / <code>ref mut</code> tworzą referencję do pola, a <code>&amp;</code> dopasowuje referencję wprost.", "Matching references works through <em>match ergonomics</em>: with <code>match &amp;maybe_name</code> the pattern <code>Some(name)</code> binds a reference without moving the value. Explicit <code>ref</code> / <code>ref mut</code> create a reference to a field, while <code>&amp;</code> matches a reference directly."),
                b("Alternatywy <code>|</code> łączą wzorce w jednym ramieniu: <code>1 | 2 | 3 =&gt; ...</code>. Wykorzystasz je też w <code>if let</code> i <code>while let</code>.", "Alternatives <code>|</code> combine patterns in one arm: <code>1 | 2 | 3 =&gt; ...</code>. You can also use them in <code>if let</code> and <code>while let</code>.")
              ),
              warn(b(
                "Niewyczerpujący <code>match</code> to błąd kompilacji, nie ostrzeżenie. Guard nie zastępuje brakującego wariantu: ramię <code>n if n &gt; 0 =&gt; ...</code> nie pokrywa żadnej wartości z punktu widzenia kompilatora, więc bez <code>_</code> lub jawnego wariantu enumu dostaniesz <code>E0004</code>. Z drugiej strony zbyt wczesne <code>_</code> potrafi ukryć nowy wariant enumu po jego dodaniu — gdy enum pochodzi z twojego kodu, wymieniaj warianty jawnie, a <code>_</code> zostaw na przypadki naprawdę „wszystkie pozostałe”.",
                "A non-exhaustive <code>match</code> is a compile error, not a warning. A guard does not replace a missing variant: the arm <code>n if n &gt; 0 =&gt; ...</code> covers no value from the compiler's point of view, so without <code>_</code> or an explicit enum variant you get <code>E0004</code>. On the other hand, an early <code>_</code> can hide a newly added enum variant — when the enum is your own code, list variants explicitly and keep <code>_</code> for truly “everything else” cases."
              )),
              exercise(b("Interpreter zdarzeń", "Event interpreter"), b(
                "W projekcie Cargo (<code>cargo new patterns</code>) zdefiniuj <code>struct Point { x: i32, y: i32 }</code> oraz <code>enum Event { Click { at: Point, button: u8 }, Key(char), Scroll(i32), Quit }</code>. Napisz funkcję <code>summarize(event: &amp;Event) -&gt; String</code> używającą <code>match</code> z destrukturyzacją, co najmniej jednym guardem <code>if</code>, alternatywą <code>|</code> i wiązaniem <code>@</code>. W <code>main</code> przejdź przez tablicę różnych zdarzeń i wypisz ich podsumowania.",
                "In a Cargo project (<code>cargo new patterns</code>) define <code>struct Point { x: i32, y: i32 }</code> and <code>enum Event { Click { at: Point, button: u8 }, Key(char), Scroll(i32), Quit }</code>. Write a function <code>summarize(event: &amp;Event) -&gt; String</code> using <code>match</code> with destructuring, at least one <code>if</code> guard, an alternative <code>|</code> and an <code>@</code> binding. In <code>main</code> loop over an array of different events and print their summaries."
              ),
                b("Wszystkie warianty <code>Event</code> są obsłużone, a <code>cargo check</code> nie zgłasza błędu niewyczerpującego <code>match</code>", "All <code>Event</code> variants are handled and <code>cargo check</code> reports no non-exhaustive <code>match</code> error"),
                b("Co najmniej jedno ramię używa guardu <code>if</code>, a inne wiązania <code>@</code> lub alternatywy <code>|</code>", "At least one arm uses an <code>if</code> guard, and another uses an <code>@</code> binding or a <code>|</code> alternative"),
                b("Wzorzec <code>_</code>, jeśli występuje, jest ostatni i nie ukrywa nieobsłużonego wariantu", "The <code>_</code> pattern, if present, is last and does not hide an unhandled variant"))
            ]),

          l("s4-04", b("From, Display i TryFrom w praktyce", "From, Display and TryFrom in practice"), 75, 80,
            b("Modelowanie stanu gry własnymi typami: enum z polami, area, Display, From&lt;&amp;str&gt; i TryFrom.", "Modelling game state with custom types: enums with fields, area, Display, From&lt;&amp;str&gt; and TryFrom."), [
              lead(b(
                "W prawdziwym programie logiką nie powinny sterować napisy i boolean. Zamiast czytać z konsoli tekst <code>\"circle 2\"</code> i trzymać obok niego luźne liczby, zamień go na enum <code>Shape</code> z polami, dodaj metodę <code>area</code>, czytelny <code>Display</code> oraz konwersje <code>From</code>/<code>TryFrom</code>. Tak projektuje się typy, w których nielegalny stan jest niemożliwy do zapisania.",
                "In a real program, logic should not be driven by strings and booleans. Instead of reading the text <code>\"circle 2\"</code> and keeping loose numbers next to it, turn it into a <code>Shape</code> enum with fields, add an <code>area</code> method, a readable <code>Display</code> and <code>From</code>/<code>TryFrom</code> conversions. This is how you design types where illegal states cannot be represented."
              )),
              p(b(
                "Zacznij od modelu: każdy wariant enumu niesie dokładnie te dane, których wymaga. <code>Shape::Circle { radius }</code> nie może istnieć bez promienia, a <code>Shape::Rect { width, height }</code> bez obu boków. Metoda <code>area(&amp;self)</code> korzysta z <code>match self</code>, a wyczerpywalność sprawia, że kompilator przypomni ci o każdym wariancie, gdy dodasz nowy kształt.",
                "Start with the model: each enum variant carries exactly the data it requires. <code>Shape::Circle { radius }</code> cannot exist without a radius, and <code>Shape::Rect { width, height }</code> without both sides. The <code>area(&amp;self)</code> method uses <code>match self</code>, and exhaustiveness means the compiler reminds you about every variant when you add a new shape."
              )),
              h(b("Enum z polami i metody", "Enums with fields and methods")),
              code("Rust", b("enum Shape z polami i metodą area", "the Shape enum with fields and an area method"), `#[derive(Debug, Clone, PartialEq)]
enum Shape {
    Circle { radius: f64 },
    Rect { width: f64, height: f64 },
    Triangle { base: f64, height: f64 },
}

impl Shape {
    fn area(&self) -> f64 {
        match self {
            Shape::Circle { radius } => std::f64::consts::PI * radius * radius,
            Shape::Rect { width, height } => width * height,
            Shape::Triangle { base, height } => 0.5 * base * height,
        }
    }
}`),
              code("Rust", b("Display i wypisywanie kształtów", "Display and printing shapes"), `impl std::fmt::Display for Shape {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Shape::Circle { radius } => write!(f, "circle(r={radius})"),
            Shape::Rect { width, height } => write!(f, "rect({width} x {height})"),
            Shape::Triangle { base, height } => {
                write!(f, "triangle(b={base}, h={height})")
            }
        }
    }
}

fn main() {
    let shapes = [
        Shape::Circle { radius: 2.0 },
        Shape::Rect { width: 3.0, height: 4.5 },
    ];
    for shape in &shapes {
        println!("{shape} => area {:.2}", shape.area());
    }
}`),
              h(b("From i TryFrom: konwersja z tekstu", "From and TryFrom: converting from text")),
              code("Rust", b("From<&str> i TryFrom<&str>", "From<&str> and TryFrom<&str>"), `enum Mode { Peaceful, Normal, Hard }

// Infallible conversion: From<&str> cannot fail.
impl From<&str> for Mode {
    fn from(value: &str) -> Self {
        match value {
            "peaceful" => Mode::Peaceful,
            "hard" => Mode::Hard,
            _ => Mode::Normal,
        }
    }
}
impl TryFrom<&str> for Shape {
    type Error = String;
    fn try_from(input: &str) -> Result<Self, Self::Error> {
        let parts: Vec<&str> = input.split_whitespace().collect();
        let num = |s: &str| s.parse::<f64>().map_err(|_| format!("bad number: {s}"));
        match parts.as_slice() {
            ["circle", r] => Ok(Shape::Circle { radius: num(*r)? }),
            ["rect", w, h] => Ok(Shape::Rect { width: num(*w)?, height: num(*h)? }),
            ["triangle", b, h] => Ok(Shape::Triangle { base: num(*b)?, height: num(*h)? }),
            _ => Err(format!("unknown shape: {input}")),
        }
    }
}`),
              warn(b(
                "Nie implementuj jednocześnie <code>From&lt;&amp;str&gt;</code> i <code>TryFrom&lt;&amp;str&gt;</code> dla tego samego typu. Biblioteka standardowa ma ogólny impl <code>TryFrom&lt;U&gt; for T where U: Into&lt;T&gt;</code>, więc <code>From</code> automatycznie daje <code>TryFrom</code> z <code>Error = Infallible</code>; ręczna implementacja skończy się błędem <code>E0119</code> (conflicting implementations). Zasada jest prosta: <code>From</code> wybieraj, gdy konwersja nie może się nie udać (np. <code>Mode::from(\"hard\")</code> lub <code>\"hard\".into()</code>), a <code>TryFrom</code>, gdy dane wejściowe mogą być błędne (np. <code>Shape::try_from(\"rect 3 4\")</code> zwraca <code>Result</code>). <code>Display</code> odpowiada za <code>{}</code>, a <code>Debug</code> za <code>{:?}</code> — nie myl tych formatów.",
                "Do not implement both <code>From&lt;&amp;str&gt;</code> and <code>TryFrom&lt;&amp;str&gt;</code> for the same type. The standard library has a blanket impl <code>TryFrom&lt;U&gt; for T where U: Into&lt;T&gt;</code>, so <code>From</code> automatically provides <code>TryFrom</code> with <code>Error = Infallible</code>; a manual implementation fails with <code>E0119</code> (conflicting implementations). The rule is simple: pick <code>From</code> when the conversion cannot fail (e.g. <code>Mode::from(\"hard\")</code> or <code>\"hard\".into()</code>), and <code>TryFrom</code> when the input may be invalid (e.g. <code>Shape::try_from(\"rect 3 4\")</code> returns a <code>Result</code>). <code>Display</code> powers <code>{}</code> while <code>Debug</code> powers <code>{:?}</code> — do not mix them up."
              )),
              exercise(b("Encje gry", "Game entities"), b(
                "W projekcie Cargo (<code>cargo new game_state</code>) zdefiniuj enum <code>Entity { Player { hp: u32 }, Enemy { hp: u32, damage: u32 }, Item { name: String } }</code>. Dodaj metodę <code>power(&amp;self) -&gt; u32</code>, implementację <code>Display</code> oraz <code>TryFrom&lt;&amp;str&gt;</code> parsujące tekst w stylu <code>\"player 100\"</code>, <code>\"enemy 40 7\"</code> i <code>\"item sword\"</code> z błędem typu <code>String</code>. W <code>main</code> przejdź po tablicy napisów, obsłuż <code>Ok</code> i <code>Err</code> przez <code>match</code> i wypisz każdą encję przez <code>{}</code>.",
                "In a Cargo project (<code>cargo new game_state</code>) define the enum <code>Entity { Player { hp: u32 }, Enemy { hp: u32, damage: u32 }, Item { name: String } }</code>. Add a <code>power(&amp;self) -&gt; u32</code> method, a <code>Display</code> implementation and <code>TryFrom&lt;&amp;str&gt;</code> parsing text such as <code>\"player 100\"</code>, <code>\"enemy 40 7\"</code> and <code>\"item sword\"</code> with a <code>String</code> error. In <code>main</code> walk an array of strings, handle <code>Ok</code> and <code>Err</code> with <code>match</code> and print each entity with <code>{}</code>."
              ),
                b("<code>Entity</code> ma trzy warianty z danymi, a <code>power</code> korzysta z <code>match self</code>", "<code>Entity</code> has three variants with data, and <code>power</code> uses <code>match self</code>"),
                b("<code>Display</code> wypisuje czytelny opis encji, więc <code>{}</code> działa bez <code>{:?}</code>", "<code>Display</code> prints a readable entity description, so <code>{}</code> works without <code>{:?}</code>"),
                b("<code>TryFrom&lt;&amp;str&gt;</code> zwraca <code>Result&lt;Entity, String&gt;</code> i poprawnie odrzuca nieznane polecenia oraz złe liczby", "<code>TryFrom&lt;&amp;str&gt;</code> returns <code>Result&lt;Entity, String&gt;</code> and correctly rejects unknown commands and bad numbers"))
            ])
        ]
      }
    ],
    project: {
      title: b("Kształty z linii poleceń", "Shapes from the command line"),
      text: b(
        "Zbuduj w osobnym projekcie Cargo (<code>cargo new shapes-cli</code>) narzędzie, które przyjmuje argumenty typu <code>circle 2.5</code>, <code>rect 3 4</code> lub <code>triangle 6 2</code>. Enum <code>Shape</code> niech ma warianty z polami nazwanymi, metodę <code>area</code> i implementację <code>Display</code>, a konwersję z napisu wykonuj przez <code>TryFrom&lt;&amp;str&gt;</code> z czytelnym błędem. W <code>main</code> przejdź po <code>std::env::args().skip(1)</code>, wypisz każdy kształt z jego polem i sumę pól, a błędne argumenty zgłoś bez paniki.",
        "Build a tool in a separate Cargo project (<code>cargo new shapes-cli</code>) that accepts arguments such as <code>circle 2.5</code>, <code>rect 3 4</code> or <code>triangle 6 2</code>. The <code>Shape</code> enum should have variants with named fields, an <code>area</code> method and a <code>Display</code> implementation, while parsing from text goes through <code>TryFrom&lt;&amp;str&gt;</code> with a readable error. In <code>main</code> walk <code>std::env::args().skip(1)</code>, print each shape with its area and the total area, and report bad arguments without panicking."
      ),
      checklist: [
        b("Program parsuje każdy argument przez <code>TryFrom&lt;&amp;str&gt;</code> i nie panikuje na błędnych danych", "The program parses every argument through <code>TryFrom&lt;&amp;str&gt;</code> and does not panic on invalid input"),
        b("Każdy wariant <code>Shape</code> ma metodę <code>area</code> oraz czytelny zapis w <code>Display</code>", "Every <code>Shape</code> variant has an <code>area</code> method and a readable <code>Display</code> output"),
        b("Wynik zawiera listę kształtów, sumę pól i komunikaty błędów dla złych argumentów", "The output lists the shapes, the total area and error messages for bad arguments"),
        b("Kod przechodzi <code>cargo run</code> zarówno dla poprawnych, jak i błędnych argumentów", "The code runs with <code>cargo run</code> for both valid and invalid arguments")
      ]
    }
  });
})();
