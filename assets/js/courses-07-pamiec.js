/* FERRO — kurs 07: Inteligentne wskaźniki i cykl życia / Smart pointers and lifetimes */
(function () {
  const { b, p, h, lead, list, steps, tip, warn, note, code, exercise, l, c } = window.WD;

  c({
    id: "pamiec",
    title: b("Inteligentne wskaźniki i cykl życia", "Smart pointers and lifetimes"),
    subtitle: b("Box, Rc, RefCell, Deref, Drop oraz lifetimes w praktyce.", "Box, Rc, RefCell, Deref, Drop and lifetimes in practice."),
    level: "advanced",
    hours: 5,
    palette: ["#431407", "#f97316"],
    motif: "pointers",
    icon: "target",
    description: b(
      "Od pojedynczego Boxa po graf współdzielonych węzłów: kurs pokazuje, jak własność działa na stercie, kiedy potrzebujesz wielu właścicieli lub mutacji przez wspólną referencję i jak opisać czas życia referencji, żeby kod był bezpieczny bez zbędnych adnotacji. Każda lekcja kończy się ćwiczeniem do wykonania w lokalnym projekcie Cargo.",
      "From a single Box to a graph of shared nodes: this course shows how ownership works on the heap, when you need multiple owners or mutation through a shared reference, and how to describe reference lifetimes so the code is safe without needless annotations. Every lesson ends with an exercise in your local Cargo project."
    ),
    outcomes: [
      b("Świadomie wybierasz <code>Box</code>, <code>Rc</code>, <code>RefCell</code> i <code>Weak</code> zamiast walczyć z kompilatorem.", "You deliberately choose <code>Box</code>, <code>Rc</code>, <code>RefCell</code> and <code>Weak</code> instead of fighting the compiler."),
      b("Rozumiesz coercje <code>Deref</code>, kolejność <code>Drop</code> i wzorzec RAII.", "You understand <code>Deref</code> coercions, <code>Drop</code> order and the RAII pattern."),
      b("Czytasz i piszesz lifetime'y w funkcjach i strukturach, w tym reguły elizji.", "You read and write lifetimes in functions and structs, including the elision rules.")
    ],
    modules: [
      {
        title: b("Własność na stercie i współdzielenie", "Heap ownership and sharing"),
        lessons: [
          l("s7-01", b("Box&lt;T&gt; i rekurencja", "Box&lt;T&gt; and recursion"), 70, 70,
            b("Sterta, własność wskaźnika i typy, których rozmiar nie może być znany w miejscu definicji.", "The heap, pointer ownership and types whose size cannot be known at their definition site."), [
              lead(b(
                "<code>Box&lt;T&gt;</code> to najmniejszy inteligentny wskaźnik w bibliotece standardowej: sam jest jedną wartością o rozmiarze wskaźnika, a trzymaną wartość umieszcza na stercie. Wystarcza tam, gdzie zwykła własność nie potrafi opisać programu — przede wszystkim w typach rekurencyjnych, dużych danych przenoszonych między funkcjami i obiektach cech o nieznanym typie.",
                "<code>Box&lt;T&gt;</code> is the smallest smart pointer in the standard library: it is itself a single pointer-sized value and keeps its contents on the heap. It is enough wherever plain ownership cannot describe the program — most importantly in recursive types, large data passed between functions, and trait objects of an unknown concrete type."
              )),
              p(b(
                "Każdy typ w Rust musi mieć rozmiar znany w czasie kompilacji. Definicja <code>enum List { Cons(i32, List), Nil }</code> jest niemożliwa: żeby policzyć rozmiar <code>List</code>, kompilator musiałby policzyć rozmiar <code>List</code> w środku. <code>Box&lt;List&gt;</code> przerywa tę rekurencję, bo ma zawsze rozmiar wskaźnika, a właściwy węzeł leży na stercie. To nie obejście — to jedyny poprawny sposób zapisania struktury danych o zmiennej głębokości.",
                "Every Rust type must have a size known at compile time. The definition <code>enum List { Cons(i32, List), Nil }</code> is impossible: to compute the size of <code>List</code>, the compiler would have to compute the size of the <code>List</code> inside it. <code>Box&lt;List&gt;</code> breaks that recursion because it is always pointer-sized, while the actual node lives on the heap. This is not a workaround — it is the only correct way to write a data structure of variable depth."
              )),
              h(b("Do czego naprawdę służy Box", "What Box is actually for")),
              list(
                b("<strong>Rekurencja.</strong> Listy, drzewa, AST, wyrażenia i dokumenty JSON: każdy węzeł ma stały rozmiar, a głębokość rośnie w czasie działania.", "<strong>Recursion.</strong> Lists, trees, ASTs, expressions and JSON documents: every node has a fixed size while depth grows at run time."),
                b("<strong>Obiekt cechy.</strong> <code>Box&lt;dyn Trait&gt;</code> to własność wartości o konkretnym typie znanym dopiero w czasie działania; wskaźnik jest tłusty (dane + vtable).", "<strong>Trait object.</strong> <code>Box&lt;dyn Trait&gt;</code> owns a value whose concrete type is known only at run time; the pointer is fat (data + vtable)."),
                b("<strong>Typy o nieznanym rozmiarze.</strong> <code>Box&lt;str&gt;</code> i <code>Box&lt;[T]&gt;</code> przejmują własność tekstu lub wycinka bez dodatkowej pojemności, jaką ma <code>String</code> czy <code>Vec&lt;T&gt;</code>.", "<strong>Unsized types.</strong> <code>Box&lt;str&gt;</code> and <code>Box&lt;[T]&gt;</code> own text or a slice without the spare capacity that <code>String</code> or <code>Vec&lt;T&gt;</code> keeps."),
                b("<strong>Duże wartości przenoszone rzadko.</strong> Przeniesienie <code>Box</code> kopiuje tylko wskaźnik, ale nadal płacisz alokację i pośredniość — mierz, zanim zoptymalizujesz.", "<strong>Large values moved occasionally.</strong> Moving a <code>Box</code> copies only the pointer, but you still pay for allocation and indirection — measure before you optimise."),
                b("<strong>Własność w kolekcjach heterogenicznych.</strong> <code>Vec&lt;Box&lt;dyn Trait&gt;&gt;</code> trzyma różne typy w jednej liście, każdy z własnym zachowaniem.", "<strong>Ownership in heterogeneous collections.</strong> <code>Vec&lt;Box&lt;dyn Trait&gt;&gt;</code> keeps different types in one list, each with its own behaviour.")
              ),
              code("Rust", b("lista i drzewo rekurencyjne", "a recursive list and tree"), `#[derive(Debug)]
enum List {
    Cons(i32, Box<List>),
    Nil,
}

#[derive(Debug)]
enum Tree {
    Leaf(i32),
    Node(Box<Tree>, Box<Tree>),
}

fn sum(list: &List) -> i32 {
    match list {
        List::Cons(value, tail) => value + sum(tail),
        List::Nil => 0,
    }
}

fn main() {
    let list = List::Cons(1, Box::new(List::Cons(2, Box::new(List::Cons(3, Box::new(List::Nil))))));
    println!("sum = {}", sum(&list));
    let tree = Tree::Node(Box::new(Tree::Leaf(1)), Box::new(Tree::Leaf(2)));
    println!("{tree:?}");
}`),
              p(b(
                "<code>Box&lt;dyn Trait&gt;</code> i <code>Box&lt;[T]&gt;</code> są tłustymi wskaźnikami: niosą adres danych oraz długość albo tablicę metod, więc zajmują dwa słowa, a nie jedno. <code>Box::new</code> alokuje na stercie i przenosi wartość do środka; wyłuskanie <code>*boxed</code> daje dostęp do wartości, a przeniesienie z <code>Box</code> jest możliwe, bo <code>Box</code> jest specjalnie traktowany przez kompilator. Konwersje <code>String -&gt; Box&lt;str&gt;</code> i <code>Vec&lt;T&gt; -&gt; Box&lt;[T]&gt;</code> robisz przez <code>.into()</code> lub <code>.into_boxed_slice()</code> i zwykle nie kopiują bufora.",
                "<code>Box&lt;dyn Trait&gt;</code> and <code>Box&lt;[T]&gt;</code> are fat pointers: they carry the data address plus a length or a method table, so they take two words rather than one. <code>Box::new</code> allocates on the heap and moves the value inside; dereferencing <code>*boxed</code> accesses the value, and moving out of a <code>Box</code> is allowed because the compiler treats <code>Box</code> specially. Conversions <code>String -&gt; Box&lt;str&gt;</code> and <code>Vec&lt;T&gt; -&gt; Box&lt;[T]&gt;</code> go through <code>.into()</code> or <code>.into_boxed_slice()</code> and usually do not copy the buffer."
              )),
              code("Rust", b("obiekt cechy i wycinki w Box", "a trait object and boxed slices"), `trait Shape {
    fn area(&self) -> f64;
}
struct Circle { r: f64 }
struct Square { side: f64 }
impl Shape for Circle {
    fn area(&self) -> f64 { std::f64::consts::PI * self.r * self.r }
}
impl Shape for Square {
    fn area(&self) -> f64 { self.side * self.side }
}
fn main() {
    let shapes: Vec<Box<dyn Shape>> = vec![
        Box::new(Circle { r: 1.0 }),
        Box::new(Square { side: 2.0 }),
    ];
    let total: f64 = shapes.iter().map(|s| s.area()).sum();
    println!("total area = {total}");

    let text: Box<str> = "hello".into();
    let numbers: Box<[i32]> = vec![1, 2, 3].into_boxed_slice();
    println!("{text} {numbers:?}");
}`),
              tip(b("Box nie jest domyślnym wyborem", "Box is not the default choice"), b(
                "Box nie jest darmowy: to osobna alokacja, jedno pośrednie odwołanie i potencjalnie gorsza lokalność pamięci. Wybierz go, gdy potrzebujesz rekurencji, własności obiektu cechy, typu o nieznanym rozmiarze albo taniego przenoszenia dużego bufora — nie po to, żeby „jakoś trzymać dane”. Zwykłe pole <code>T</code> w strukturze jest szybsze i prostsze.",
                "Box is not free: it is a separate allocation, one extra indirection and potentially worse memory locality. Choose it when you need recursion, ownership of a trait object, an unsized type or cheap moves of a large buffer — not just to “hold data somehow”. A plain <code>T</code> field in a struct is faster and simpler."
              )),
              exercise(b("AST wyrażeń na Box", "Expression AST with Box"), b(
                "W osobnym projekcie Cargo (<code>cargo new expr-box</code>) zdefiniuj enum <code>Expr</code> z wariantami <code>Num(i64)</code>, <code>Add(Box&lt;Expr&gt;, Box&lt;Expr&gt;)</code>, <code>Mul(Box&lt;Expr&gt;, Box&lt;Expr&gt;)</code> i <code>Neg(Box&lt;Expr&gt;)</code>. Napisz funkcję <code>eval(&amp;Expr) -&gt; i64</code>, zbuduj wyrażenie <code>(2 + 3) * -4</code> i wypisz wynik. Dodaj drugi moduł z <code>Vec&lt;Box&lt;dyn Fn(i64) -&gt; i64&gt;&gt;</code>, żeby przećwiczyć obiekt cechy.",
                "In a separate Cargo project (<code>cargo new expr-box</code>), define an enum <code>Expr</code> with variants <code>Num(i64)</code>, <code>Add(Box&lt;Expr&gt;, Box&lt;Expr&gt;)</code>, <code>Mul(Box&lt;Expr&gt;, Box&lt;Expr&gt;)</code> and <code>Neg(Box&lt;Expr&gt;)</code>. Write an <code>eval(&amp;Expr) -&gt; i64</code> function, build the expression <code>(2 + 3) * -4</code> and print its value. Add a second module with <code>Vec&lt;Box&lt;dyn Fn(i64) -&gt; i64&gt;&gt;</code> to exercise a trait object."
              ),
                b("Enum <code>Expr</code> kompiluje się bez błędów, a program wypisuje wynik <code>-20</code>.", "The <code>Expr</code> enum compiles cleanly and the program prints <code>-20</code>."),
                b("Funkcja <code>eval</code> dopasowuje wzorce na referencji i nie klonuje całego drzewa.", "The <code>eval</code> function matches on a reference and does not clone the whole tree."),
                b("Kolekcja <code>Vec&lt;Box&lt;dyn Fn(i64) -&gt; i64&gt;&gt;</code> zawiera co najmniej dwie różne funkcje i działa wywołana w pętli.", "The <code>Vec&lt;Box&lt;dyn Fn(i64) -&gt; i64&gt;&gt;</code> collection holds at least two different functions and works when called in a loop.")
              )
            ]),

          l("s7-02", b("Rc&lt;T&gt;, RefCell&lt;T&gt; i współdzielona własność", "Rc&lt;T&gt;, RefCell&lt;T&gt; and shared ownership"), 75, 75,
            b("Wielu właścicieli danych tylko do czytania, wnętrzna mutowalność i cykle, które wyciekają.", "Multiple owners of read-only data, interior mutability and cycles that leak."), [
              lead(b(
                "<code>Rc&lt;T&gt;</code> pozwala mieć wielu właścicieli tych samych danych, ale wyłącznie do czytania. <code>RefCell&lt;T&gt;</code> przenosi sprawdzanie reguł pożyczania z kompilatora do czasu działania programu. Razem tworzą wzorzec, którym Rust opisuje grafy, drzewa z odwołaniem do rodzica i współdzielone konfiguracje.",
                "<code>Rc&lt;T&gt;</code> lets several owners share the same data, but only for reading. <code>RefCell&lt;T&gt;</code> moves borrow checking from compile time to run time. Together they form the pattern Rust uses to describe graphs, trees with parent links and shared configuration."
              )),
              h(b("<code>Rc&lt;T&gt;</code>: licznik właścicieli", "<code>Rc&lt;T&gt;</code>: a reference count")),
              p(b(
                "<code>Rc::new</code> umieszcza wartość na stercie razem z licznikiem. <code>Rc::clone(&amp;x)</code> nie kopiuje danych — zwiększa licznik i zwraca drugi uchwyt; <code>Rc::strong_count</code> pokazuje liczbę silnych właścicieli, a <code>Rc::ptr_eq</code> sprawdza, czy dwa uchwyty wskazują ten sam obiekt. Gdy ostatni <code>Rc</code> znika, licznik spada do zera i wartość jest zwalniana. <code>Rc</code> nie jest <code>Send</code> ani <code>Sync</code>, bo licznik nie jest atomowy — do wątków służy <code>Arc</code>. Nie potrzebujesz <code>Rc</code>, gdy dane mają jednego właściciela: zwykłe <code>T</code> albo <code>Box&lt;T&gt;</code> jest prostsze i szybsze.",
                "<code>Rc::new</code> puts the value on the heap together with a reference count. <code>Rc::clone(&amp;x)</code> does not copy the data — it increments the count and returns another handle; <code>Rc::strong_count</code> shows the number of strong owners, and <code>Rc::ptr_eq</code> checks whether two handles point to the same allocation. When the last <code>Rc</code> disappears, the count drops to zero and the value is freed. <code>Rc</code> is neither <code>Send</code> nor <code>Sync</code> because its counter is not atomic — use <code>Arc</code> across threads. You do not need <code>Rc</code> when the data has a single owner: a plain <code>T</code> or <code>Box&lt;T&gt;</code> is simpler and faster."
              )),
              code("Rust", b("współdzielona konfiguracja przez Rc", "shared configuration with Rc"), `use std::rc::Rc;

#[derive(Debug)]
struct Config {
    name: &'static str,
    retries: u32,
}

fn describe(config: &Rc<Config>) -> String {
    format!("{} (retries: {})", config.name, config.retries)
}

fn main() {
    let config = Rc::new(Config { name: "worker", retries: 3 });
    let a = Rc::clone(&config);
    let b = Rc::clone(&config);

    println!("{}", describe(&a));
    println!("owners = {}", Rc::strong_count(&config));
    println!("same allocation = {}", Rc::ptr_eq(&a, &b));

    drop(b);
    println!("owners after drop = {}", Rc::strong_count(&config));
}`),
              h(b("<code>RefCell&lt;T&gt;</code>: pożyczki w czasie działania", "<code>RefCell&lt;T&gt;</code>: borrows at run time")),
              p(b(
                "<code>RefCell&lt;T&gt;</code> przechowuje wartość oraz licznik aktywnych pożyczek. <code>borrow()</code> zwraca <code>Ref&lt;T&gt;</code>, a <code>borrow_mut()</code> — <code>RefMut&lt;T&gt;</code>; oba zachowują się jak referencje dzięki <code>Deref</code>. Jeśli wyłączna pożyczka jest już aktywna albo przy aktywnej wyłącznej pojawia się druga wspólna, program panikuje. Kompilator nie może tego sprawdzić, bo decyzja zależy od kolejności wywołań w czasie działania. <code>RefCell</code> nie jest <code>Sync</code>, więc nie współdzieli się go między wątkami; do wnętrznej mutowalności w jednym wątku używa się też <code>Cell&lt;T&gt;</code> dla typów <code>Copy</code>, a do leniwej inicjalizacji — <code>std::cell::OnceCell</code>, <code>std::sync::OnceLock</code> i <code>LazyLock</code> (Rust 1.80+).",
                "<code>RefCell&lt;T&gt;</code> stores a value plus a counter of active borrows. <code>borrow()</code> returns <code>Ref&lt;T&gt;</code> and <code>borrow_mut()</code> returns <code>RefMut&lt;T&gt;</code>; both behave like references through <code>Deref</code>. If an exclusive borrow is already active, or another shared borrow is requested while an exclusive one is active, the program panics. The compiler cannot check this because the decision depends on the run-time order of calls. <code>RefCell</code> is not <code>Sync</code>, so it cannot be shared between threads; for interior mutability in one thread you can also use <code>Cell&lt;T&gt;</code> for <code>Copy</code> types, and for lazy initialisation — <code>std::cell::OnceCell</code>, <code>std::sync::OnceLock</code> and <code>LazyLock</code> (Rust 1.80+)."
              )),
              code("Rust", b("rodzic z RefCell i dziecko ze Weak", "a parent with RefCell and a child with Weak"), `use std::cell::RefCell;
use std::rc::{Rc, Weak};

struct Parent {
    name: String,
    children: RefCell<Vec<Rc<Child>>>,
}

struct Child {
    name: String,
    parent: Weak<Parent>,
}

fn main() {
    let parent = Rc::new(Parent { name: "Ada".into(), children: RefCell::new(Vec::new()) });
    let child = Rc::new(Child { name: "Zosia".into(), parent: Rc::downgrade(&parent) });
    parent.children.borrow_mut().push(Rc::clone(&child));

    let p = child.parent.upgrade().expect("parent still alive");
    println!("{} has child {}", p.name, child.name);
    println!("children = {}", parent.children.borrow().len());
}`),
              warn(b(
                "Cykl z <code>Rc</code> nigdy nie zostanie zwolniony. Jeśli rodzic trzyma dzieci w <code>Rc</code>, a dziecko trzyma rodzica również w <code>Rc</code>, licznik nigdy nie spadnie do zera i pamięć wycieknie — kompilator tego nie zgłosi, bo to poprawny, bezpieczny kod. Wskaźniki wsteczne (do rodzica, do właściciela) trzymaj jako <code>Weak&lt;T&gt;</code> i sięgaj po właściciela przez <code>upgrade()</code>, które zwraca <code>Option&lt;Rc&lt;T&gt;&gt;</code>. Pamiętaj też, że <code>Weak</code> przestaje wskazywać na dane dokładnie wtedy, gdy zniknie ostatni silny <code>Rc</code>.",
                "An <code>Rc</code> cycle is never freed. If a parent stores children in <code>Rc</code> and each child stores its parent in <code>Rc</code> too, the count never reaches zero and the memory leaks — the compiler will not complain because this is valid, safe code. Keep back-references (to the parent, to the owner) as <code>Weak&lt;T&gt;</code> and reach the owner through <code>upgrade()</code>, which returns <code>Option&lt;Rc&lt;T&gt;&gt;</code>. Remember also that <code>Weak</code> stops pointing at the data exactly when the last strong <code>Rc</code> disappears."
              )),
              exercise(b("Drzewo z odwołaniem do rodzica", "A tree with parent links"), b(
                "W nowym projekcie Cargo (<code>cargo new rc-tree</code>) zbuduj strukturę węzła: <code>Rc&lt;RefCell&lt;Node&gt;&gt;</code> trzyma nazwę i listę dzieci, a każde dziecko ma <code>Weak</code> do rodzica. Dodaj funkcję, która wypisuje ścieżkę od liścia do korzenia, wchodząc przez <code>upgrade()</code>. Usuń korzeń (<code>drop(root)</code>) i sprawdź, że <code>upgrade()</code> z liścia zwraca <code>None</code>.",
                "In a new Cargo project (<code>cargo new rc-tree</code>), build a node structure: <code>Rc&lt;RefCell&lt;Node&gt;&gt;</code> holds a name and a list of children, and each child has a <code>Weak</code> link to its parent. Add a function that prints the path from a leaf to the root by following <code>upgrade()</code>. Drop the root (<code>drop(root)</code>) and check that <code>upgrade()</code> from a leaf returns <code>None</code>."
              ),
                b("Rodzic trzyma dzieci jako <code>Rc</code>, a dziecko trzyma rodzica jako <code>Weak</code>; nie ma cyklu silnych odwołań.", "The parent holds children as <code>Rc</code> and the child holds the parent as <code>Weak</code>; there is no strong-reference cycle."),
                b("Funkcja ścieżki używa <code>upgrade()</code> i poprawnie kończy się na korzeniu.", "The path function uses <code>upgrade()</code> and correctly stops at the root."),
                b("Po <code>drop(root)</code> program wypisuje komunikat, że rodzic nie istnieje, zamiast panikować.", "After <code>drop(root)</code>, the program prints that the parent no longer exists instead of panicking.")
              )
            ])
        ]
      },
      {
        title: b("Zachowanie jak wartość i cykl życia", "Behaving like a value and lifetimes"),
        lessons: [
          l("s7-03", b("Deref, Drop i zachowanie jak wartość", "Deref, Drop and behaving like a value"), 70, 75,
            b("Automatyczne dereferencje, własne inteligentne wskaźniki, RAII i kolejność zwalniania zasobów.", "Automatic dereferences, custom smart pointers, RAII and resource drop order."), [
              lead(b(
                "Inteligentne wskaźniki są inteligentne nie dlatego, że mają metody, lecz dlatego, że zmieniają zachowanie wartości: <code>Deref</code> pozwala używać wskaźnika jak wartości, a <code>Drop</code> wykonuje kod, gdy wartość opuszcza zakres. Zrozumienie obu cech wyjaśnia, dlaczego <code>Box</code>, <code>Rc</code>, <code>String</code> i <code>Vec</code> zachowują się jak zwykłe typy i jak pisać własne strażniki zasobów.",
                "Smart pointers are smart not because they have methods, but because they change how a value behaves: <code>Deref</code> lets a pointer be used like a value, and <code>Drop</code> runs code when a value leaves scope. Understanding both traits explains why <code>Box</code>, <code>Rc</code>, <code>String</code> and <code>Vec</code> behave like ordinary types, and how to write your own resource guards."
              )),
              h(b("<code>Deref</code>, <code>DerefMut</code> i coercje", "<code>Deref</code>, <code>DerefMut</code> and coercions")),
              p(b(
                "Operator <code>*</code> na wartość niebędącą referencją wywołuje <code>Deref::deref</code> (albo <code>DerefMut</code> dla mutacji). Do tego dochodzi <strong>deref coercion</strong>: <code>&amp;Box&lt;T&gt;</code> zamienia się na <code>&amp;T</code>, <code>&amp;String</code> na <code>&amp;str</code>, a <code>&amp;Vec&lt;T&gt;</code> na <code>&amp;[T]</code> — dlatego funkcja przyjmująca <code>&amp;str</code> działa z <code>&amp;String</code> i z <code>&amp;MyBox&lt;String&gt;</code>. Implementuj <code>Deref</code> dla własnych wskaźników i typów opakowujących (newtype), ale nie po to, by „dziedziczyć” metody typu wewnętrznego: to ukrywa zależność i myli użytkowników API. <code>Deref</code> to mechanizm języka, a nie cecha konwersji.",
                "The <code>*</code> operator on a non-reference value calls <code>Deref::deref</code> (or <code>DerefMut</code> for mutation). On top of that comes <strong>deref coercion</strong>: <code>&amp;Box&lt;T&gt;</code> becomes <code>&amp;T</code>, <code>&amp;String</code> becomes <code>&amp;str</code>, and <code>&amp;Vec&lt;T&gt;</code> becomes <code>&amp;[T]</code> — which is why a function taking <code>&amp;str</code> works with <code>&amp;String</code> and with <code>&amp;MyBox&lt;String&gt;</code>. Implement <code>Deref</code> for your own pointers and wrapper newtypes, but not to “inherit” methods of the inner type: that hides the dependency and misleads API users. <code>Deref</code> is a language mechanism, not a conversion trait."
              )),
              code("Rust", b("własny wskaźnik z Deref i DerefMut", "a custom pointer with Deref and DerefMut"), `use std::ops::{Deref, DerefMut};

struct MyBox<T>(T);

impl<T> Deref for MyBox<T> {
    type Target = T;
    fn deref(&self) -> &T { &self.0 }
}

impl<T> DerefMut for MyBox<T> {
    fn deref_mut(&mut self) -> &mut T { &mut self.0 }
}

fn shout(text: &str) -> String {
    text.to_uppercase()
}

fn main() {
    let mut boxed = MyBox(String::from("hej"));
    boxed.push_str(" rust"); // &mut String through DerefMut
    println!("{}", shout(&boxed)); // MyBox<String> coerces to &str
    *boxed = String::from("done");
    println!("{}", *boxed);
}`),
              h(b("<code>Drop</code>, RAII i kolejność zwalniania", "<code>Drop</code>, RAII and drop order")),
              p(b(
                "Kod w <code>Drop::drop</code> uruchamia się, gdy wartość zostaje zniszczona: na końcu zakresu, przy nadpisaniu zmiennej, przy <code>drop(x)</code> lub gdy zniknie właściciel <code>Box</code>/<code>Rc</code>. Lokalne zmienne są zwalniane w odwrotnej kolejności deklaracji, pola struktury w kolejności deklaracji, a w enumie tylko aktywny wariant. <code>std::mem::drop</code> to zwykła funkcja, która przejmuje własność i kończy życie wartości wcześniej — nie da się wywołać destruktora ręcznie ani zaimplementować <code>Drop</code> dla typu <code>Copy</code>. Gdy destruktor ma być wyłączony (np. przy przekazywaniu własności do C), służy <code>ManuallyDrop&lt;T&gt;</code>. Destruktor nie powinien panikować; panika w <code>Drop</code> w trakcie innej paniki zakończy proces.",
                "The code in <code>Drop::drop</code> runs when a value is destroyed: at the end of scope, when a variable is overwritten, on <code>drop(x)</code>, or when a <code>Box</code>/<code>Rc</code> owner goes away. Local variables are dropped in reverse declaration order, struct fields in declaration order, and in an enum only the active variant. <code>std::mem::drop</code> is a plain function that takes ownership and ends the value's life early — you cannot call a destructor manually or implement <code>Drop</code> for a <code>Copy</code> type. When the destructor must be suppressed (for example when handing ownership to C), use <code>ManuallyDrop&lt;T&gt;</code>. A destructor should not panic; a panic inside <code>Drop</code> during another panic aborts the process."
              )),
              code("Rust", b("kolejność Drop pól i zmiennych", "drop order of fields and variables"), `use std::mem::drop;

struct Noisy(&'static str);

impl Drop for Noisy {
    fn drop(&mut self) {
        println!("dropping {}", self.0);
    }
}

struct Guard {
    a: Noisy,
    b: Noisy,
}

fn main() {
    let guard = Guard {
        a: Noisy("field a"),
        b: Noisy("field b"),
    };
    let early = Noisy("early");
    drop(early);
    println!("end of main");
    drop(guard);
}`),
              note(b("<code>AsRef</code> i <code>Borrow</code> to nie <code>Deref</code>", "<code>AsRef</code> and <code>Borrow</code> are not <code>Deref</code>"), b(
                "<code>AsRef&lt;T&gt;</code> opisuje tanią konwersję przez referencję i nadaje się do parametrów funkcji: <code>fn open(path: impl AsRef&lt;Path&gt;)</code> przyjmie <code>&amp;str</code>, <code>String</code>, <code>PathBuf</code> i <code>&amp;Path</code>. <code>Borrow&lt;T&gt;</code> jest mocniejszym kontraktem: wymaga, aby <code>Hash</code>, <code>Eq</code> i <code>Ord</code> zachowywały się identycznie dla formy posiadanej i pożyczonej — dzięki temu <code>HashMap&lt;String, V&gt;::get</code> przyjmuje <code>&amp;str</code>. <code>Deref</code> działa niejawnie i służy wskaźnikom; <code>AsRef</code> i <code>Borrow</code> wywołujesz świadomie w sygnaturach.",
                "<code>AsRef&lt;T&gt;</code> describes a cheap reference-to-reference conversion and fits function parameters: <code>fn open(path: impl AsRef&lt;Path&gt;)</code> accepts <code>&amp;str</code>, <code>String</code>, <code>PathBuf</code> and <code>&amp;Path</code>. <code>Borrow&lt;T&gt;</code> is a stronger contract: <code>Hash</code>, <code>Eq</code> and <code>Ord</code> must behave identically for the owned and borrowed forms — that is why <code>HashMap&lt;String, V&gt;::get</code> accepts <code>&amp;str</code>. <code>Deref</code> works implicitly and is for pointers; you invoke <code>AsRef</code> and <code>Borrow</code> deliberately in signatures."
              )),
              exercise(b("Własny wskaźnik ze strażnikiem", "A custom pointer with a guard"), b(
                "Utwórz projekt Cargo (<code>cargo new tracked-box</code>). Zaimplementuj <code>Tracked&lt;T&gt;</code> z polami <code>value: T</code> i <code>label: &amp;'static str</code>, cechy <code>Deref</code>, <code>DerefMut</code> oraz <code>Drop</code> wypisujący etykietę, a także <code>AsRef&lt;str&gt;</code> dla <code>T: AsRef&lt;str&gt;</code>. W <code>main</code> pokaż kolejność zwalniania pól i zmiennych oraz wcześniejsze zwolnienie przez <code>std::mem::drop</code>. Napisz funkcję <code>fn print_len(text: impl AsRef&lt;str&gt;)</code> i wywołaj ją z <code>&amp;str</code>, <code>String</code> i <code>&amp;Tracked&lt;String&gt;</code>.",
                "Create a Cargo project (<code>cargo new tracked-box</code>). Implement <code>Tracked&lt;T&gt;</code> with fields <code>value: T</code> and <code>label: &amp;'static str</code>, the traits <code>Deref</code>, <code>DerefMut</code> and <code>Drop</code> printing the label, and <code>AsRef&lt;str&gt;</code> for <code>T: AsRef&lt;str&gt;</code>. In <code>main</code>, show the drop order of fields and variables and an early drop with <code>std::mem::drop</code>. Write a function <code>fn print_len(text: impl AsRef&lt;str&gt;)</code> and call it with <code>&amp;str</code>, <code>String</code> and <code>&amp;Tracked&lt;String&gt;</code>."
              ),
                b("<code>Tracked&lt;T&gt;</code> implementuje <code>Deref</code>, <code>DerefMut</code>, <code>Drop</code> oraz <code>AsRef&lt;str&gt;</code> dla <code>T: AsRef&lt;str&gt;</code>.", "<code>Tracked&lt;T&gt;</code> implements <code>Deref</code>, <code>DerefMut</code>, <code>Drop</code> and <code>AsRef&lt;str&gt;</code> for <code>T: AsRef&lt;str&gt;</code>."),
                b("Wynik programu pokazuje, że pola struktury są zwalniane w kolejności deklaracji, a zmienne lokalne w odwrotnej.", "The program output shows that struct fields are dropped in declaration order and local variables in reverse order."),
                b("Funkcja <code>print_len</code> przyjmuje wszystkie trzy formy tekstu, a komentarz wyjaśnia różnicę między <code>Deref</code> i <code>AsRef</code>.", "The <code>print_len</code> function accepts all three text forms, and a comment explains the difference between <code>Deref</code> and <code>AsRef</code>.")
              )
            ]),

          l("s7-04", b("Cykl życia referencji", "Reference lifetimes"), 80, 80,
            b("Adnotacje <code>'a</code>, reguły elizji, <code>'static</code>, boundy i czytanie błędów borrow checkera.", "Annotations <code>'a</code>, elision rules, <code>'static</code>, bounds and reading borrow checker errors."), [
              lead(b(
                "Cykl życia (lifetime) to nazwa zakresu, w którym referencja pozostaje ważna. Adnotacje <code>'a</code> nie wydłużają życia danych ani nie zmieniają kodu maszynowego — opisują relacje między referencjami, żeby borrow checker mógł odrzucić program, który mógłby użyć wiszącego wskaźnika. W praktyce większość funkcji nie potrzebuje żadnej adnotacji.",
                "A lifetime is the name of a scope in which a reference stays valid. Annotations such as <code>'a</code> do not extend the life of data or change machine code — they describe relationships between references so the borrow checker can reject a program that might use a dangling pointer. In practice most functions need no annotation at all."
              )),
              h(b("Adnotacje w funkcjach i strukturach", "Annotations in functions and structs")),
              p(b(
                "W sygnaturze <code>fn longest&lt;'a&gt;(x: &amp;'a str, y: &amp;'a str) -&gt; &amp;'a str</code> parametr <code>'a</code> znaczy: „wynik żyje co najmniej tak długo, jak krótsza z dwóch referencji wejściowych”. To nie znaczy, że <code>x</code> i <code>y</code> mają identyczny czas życia — kompilator przy każdym wywołaniu podstawia konkretny zakres. Struktura przechowująca referencje musi je opisać: <code>struct Excerpt&lt;'a&gt; { part: &amp;'a str }</code>, a każdy <code>impl</code> dla niej potrzebuje <code>&lt;'a&gt;</code> przy nazwie typu. Gdy wejścia mają niezależne życia, a wynik zależy tylko od jednego z nich, użyj dwóch parametrów: <code>&lt;'a, 'b&gt;</code>.",
                "In the signature <code>fn longest&lt;'a&gt;(x: &amp;'a str, y: &amp;'a str) -&gt; &amp;'a str</code>, the parameter <code>'a</code> means: “the result lives at least as long as the shorter of the two input references”. It does not mean <code>x</code> and <code>y</code> have identical lifetimes — the compiler substitutes a concrete scope at each call. A struct that stores references must describe them: <code>struct Excerpt&lt;'a&gt; { part: &amp;'a str }</code>, and every <code>impl</code> for it needs <code>&lt;'a&gt;</code> next to the type name. When inputs have independent lifetimes and the result depends on only one of them, use two parameters: <code>&lt;'a, 'b&gt;</code>."
              )),
              code("Rust", b("struktura z referencją i dwie funkcje", "a struct holding a reference and two functions"), `#[derive(Debug)]
struct Excerpt<'a> {
    part: &'a str,
}

fn first_word<'a>(text: &'a str) -> &'a str {
    text.split_whitespace().next().unwrap_or(text)
}

fn longer<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() >= b.len() { a } else { b }
}

impl<'a> Excerpt<'a> {
    fn new(text: &'a str) -> Self {
        Excerpt { part: first_word(text) }
    }
}

fn main() {
    let text = String::from("ownership keeps Rust safe");
    let excerpt = Excerpt::new(&text);
    let pick = longer(excerpt.part, &text);
    println!("{excerpt:?} -> {pick}");
}`),
              h(b("Elizja, <code>'static</code> i granice", "Elision, <code>'static</code> and bounds")),
              list(
                b("<strong>Reguła 1.</strong> Każda referencja w parametrach funkcji dostaje własny, ukryty parametr czasu życia.", "<strong>Rule 1.</strong> Each reference in a function's parameters gets its own hidden lifetime parameter."),
                b("<strong>Reguła 2.</strong> Jeśli w parametrach jest dokładnie jedna referencja, wynik dziedziczy jej czas życia.", "<strong>Rule 2.</strong> If there is exactly one reference among the parameters, the output inherits its lifetime."),
                b("<strong>Reguła 3.</strong> Jeśli metoda ma parametr <code>&amp;self</code> lub <code>&amp;mut self</code>, wynik dziedziczy czas życia <code>self</code>.", "<strong>Rule 3.</strong> If a method has an <code>&amp;self</code> or <code>&amp;mut self</code> parameter, the output inherits the lifetime of <code>self</code>."),
                b("<code>'static</code> oznacza referencję ważną przez cały czas działania programu (np. literały tekstowe). Bound <code>T: 'static</code> nie mówi, że <code>T</code> nigdy nie zawiera referencji — mówi, że wszystkie referencje w <code>T</code> są <code>'static</code>.", "<code>'static</code> means a reference valid for the whole program run (for example string literals). The bound <code>T: 'static</code> does not say that <code>T</code> never contains references — it says every reference inside <code>T</code> is <code>'static</code>."),
                b("Bound <code>T: 'a</code> znaczy, że <code>T</code> nie zawiera referencji krótszych niż <code>'a</code>; to warunek na typ, a nie nakaz, by <code>T</code> żył „do <code>'a</code>”.", "The bound <code>T: 'a</code> means <code>T</code> has no references shorter than <code>'a</code>; it is a condition on the type, not an order for <code>T</code> to live “until <code>'a</code>”.")
              ),
              p(b(
                "Lifetimes są potrzebne rzadziej, niż się wydaje: funkcja przyjmująca i zwracająca własność (<code>String</code>, <code>Vec&lt;T&gt;</code>) nie wymaga adnotacji, a funkcja z jedną referencją na wejściu korzysta z elizji. Pisz sygnaturę bez <code>'a</code>, dodawaj je dopiero, gdy kompilator zgłosi <code>missing lifetime specifier</code> (E0106), i najpierw zapytaj, czy funkcja nie powinna zwracać wartości posiadanej albo przyjmować <code>&amp;str</code> zamiast wymagać <code>&amp;'static str</code>. Typowe błędy czytaj dosłownie: <code>E0597</code> („does not live long enough”) wskazuje zmienną zwalnianą za wcześnie, a <code>E0515</code> („cannot return value referencing local variable”) mówi, że zwracasz referencję do czegoś, co znika na końcu funkcji. Nie lecz tych błędów przez <code>Box::leak</code> ani wymuszanie <code>'static</code>.",
                "Lifetimes are needed less often than it seems: a function that takes and returns owned data (<code>String</code>, <code>Vec&lt;T&gt;</code>) needs no annotations, and a function with a single input reference uses elision. Write the signature without <code>'a</code>, add it only when the compiler reports <code>missing lifetime specifier</code> (E0106), and first ask whether the function should return an owned value or take <code>&amp;str</code> instead of demanding <code>&amp;'static str</code>. Read typical errors literally: <code>E0597</code> (“does not live long enough”) points to a variable dropped too early, and <code>E0515</code> (“cannot return value referencing local variable”) means you are returning a reference to something that disappears at the end of the function. Do not fix these errors with <code>Box::leak</code> or by forcing <code>'static</code>."
              )),
              tip(b("Najpierw projekt własności, potem <code>'a</code>", "Ownership design first, <code>'a</code> second"), b(
                "Jeśli walka z lifetimes zaczyna przypominać szarpaninę, to zwykle sygnał, że funkcja lub struktura ma zły projekt własności. Wymaganie <code>&amp;'static str</code> tam, gdzie wystarczy <code>&amp;str</code>, zwracanie referencji tam, gdzie wołający może przyjąć <code>String</code>, albo podział na funkcję szukającą pozycji i funkcję zwracającą wycinek — to często lepsze rozwiązanie niż dokładanie kolejnych <code>'a</code>. Adnotacje są opisem, a nie narzędziem do przeforsowania pomysłu.",
                "If fighting lifetimes starts to feel like a tug of war, it is usually a sign that the function or struct has the wrong ownership design. Demanding <code>&amp;'static str</code> where <code>&amp;str</code> would do, returning a reference where the caller could take a <code>String</code>, or splitting into a function that finds a position and one that returns a slice — these are often better than adding more <code>'a</code> annotations. Annotations are a description, not a tool for forcing an idea through."
              )),
              exercise(b("Tokenizer z referencjami", "A tokenizer with references"), b(
                "W projekcie Cargo (<code>cargo new tokenizer-lt</code>) zdefiniuj <code>struct Token&lt;'a&gt; { text: &amp;'a str, start: usize }</code> oraz funkcję <code>fn tokenize(input: &amp;str) -&gt; Vec&lt;Token&lt;'_&gt;&gt;</code>, która dzieli tekst na słowa i zapisuje ich pozycję w bajtach. Dodaj metodę <code>fn len(&amp;self) -&gt; usize</code> w bloku <code>impl&lt;'a&gt; Token&lt;'a&gt;</code> i funkcję <code>fn longer&lt;'a&gt;(a: &amp;'a str, b: &amp;'a str) -&gt; &amp;'a str</code>. Sprawdź, co się stanie, gdy spróbujesz zwrócić wycinek lokalnego <code>String</code>.",
                "In a Cargo project (<code>cargo new tokenizer-lt</code>), define <code>struct Token&lt;'a&gt; { text: &amp;'a str, start: usize }</code> and a function <code>fn tokenize(input: &amp;str) -&gt; Vec&lt;Token&lt;'_&gt;&gt;</code> that splits text into words and records their byte offsets. Add a method <code>fn len(&amp;self) -&gt; usize</code> in an <code>impl&lt;'a&gt; Token&lt;'a&gt;</code> block and a function <code>fn longer&lt;'a&gt;(a: &amp;'a str, b: &amp;'a str) -&gt; &amp;'a str</code>. Check what happens when you try to return a slice of a local <code>String</code>."
              ),
                b("<code>Token&lt;'a&gt;</code> przechowuje wyłącznie wycinki wejściowego bufora, a <code>tokenize</code> kompiluje się bez zbędnych adnotacji.", "<code>Token&lt;'a&gt;</code> stores only slices of the input buffer, and <code>tokenize</code> compiles without redundant annotations."),
                b("Metoda <code>len</code> korzysta z elizji (wynik dziedziczy życie <code>&amp;self</code>) i nie wymaga ręcznego <code>'a</code> w sygnaturze.", "The <code>len</code> method relies on elision (the output inherits the lifetime of <code>&amp;self</code>) and needs no manual <code>'a</code> in its signature."),
                b("W komentarzu opisujesz błąd <code>E0515</code> i poprawiasz kod, zwracając <code>String</code> albo przyjmując bufor od wołającego.", "In a comment you describe the <code>E0515</code> error and fix the code by returning a <code>String</code> or taking the buffer from the caller.")
              )
            ])
        ]
      }
    ],
    project: {
      title: b("Projekt kursu: graf zależności z bezpiecznym cyklem życia", "Course project: a dependency graph with sound lifetimes"),
      text: b(
        "Zbuduj w osobnym projekcie Cargo mały graf zadań: węzły trzymają zależności przez <code>Rc</code>, wskaźniki wsteczne przez <code>Weak</code>, a stan węzła (status i wynik) siedzi w <code>RefCell</code>. Reguły obliczania wyniku zaimplementuj jako obiekty cechy w <code>Box&lt;dyn Rule&gt;</code>, żeby dało się je podmieniać. Pilnuj, by graf zwalniał się bez wycieku, i uruchamiaj <code>cargo test</code>, <code>cargo clippy -- -D warnings</code> oraz <code>cargo fmt --check</code> lokalnie.",
        "Build a small task graph in a separate Cargo project: nodes keep dependencies through <code>Rc</code>, back-links through <code>Weak</code>, and node state (status and result) lives in <code>RefCell</code>. Implement result rules as trait objects in <code>Box&lt;dyn Rule&gt;</code> so they can be swapped. Make sure the graph frees itself without leaking, and run <code>cargo test</code>, <code>cargo clippy -- -D warnings</code> and <code>cargo fmt --check</code> locally."
      ),
      checklist: [
        b("Typ węzła używa <code>Rc&lt;RefCell&lt;...&gt;&gt;</code> dla współdzielonego stanu i <code>Weak</code> dla odwołania wstecznego.", "The node type uses <code>Rc&lt;RefCell&lt;...&gt;&gt;</code> for shared state and <code>Weak</code> for the back-reference."),
        b("Reguły obliczeń są obiektami cechy w <code>Box&lt;dyn Rule&gt;</code> i można je podmieniać w czasie działania.", "Computation rules are trait objects in <code>Box&lt;dyn Rule&gt;</code> and can be swapped at run time."),
        b("Funkcje przyjmujące <code>&amp;str</code> lub <code>impl AsRef&lt;str&gt;</code> nie mają zbędnych lifetime'ów, a struktury z referencjami mają poprawne <code>'a</code>.", "Functions taking <code>&amp;str</code> or <code>impl AsRef&lt;str&gt;</code> have no needless lifetimes, and structs holding references carry correct <code>'a</code> parameters."),
        b("Test dowodzi, że po usunięciu korzenia graf jest zwalniany (brak wycieku cyklu), a <code>cargo clippy -- -D warnings</code> przechodzi.", "A test proves that the graph is freed after the root is dropped (no cycle leak), and <code>cargo clippy -- -D warnings</code> passes.")
      ]
    }
  });
})();
