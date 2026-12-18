/* FERRO — kurs 03: Własność i pożyczanie / Ownership and borrowing */
(function () {
  const { b, p, h, lead, list, steps, tip, warn, note, code, exercise, l, c } = window.WD;

  c({
    id: "wlasnosc",
    title: b("Własność i pożyczanie", "Ownership and borrowing"),
    subtitle: b(
      "Serce Rusta: reguły własności, przenoszenie wartości, referencje, plastry oraz pierwsze spotkanie z cyklem życia.",
      "The heart of Rust: ownership rules, moving values, references, slices and a first encounter with lifetimes."
    ),
    level: "basics",
    hours: 5,
    palette: ["#b91c1c", "#fb923c"],
    motif: "borrow",
    icon: "layers",
    description: b(
      "Własność to mechanizm, dzięki któremu Rust zarządza pamięcią bez garbage collectora i bez ręcznego zwalniania. Ten kurs tłumaczy ją spokojnie i po kolei: czym jest właściciel, czym różni się przeniesienie od kopiowania, jak działają referencje współdzielone i wyłączne, czym są plastry oraz jak czytać adnotacje cyklu życia. Po nim komunikaty borrow checkera przestaną być zagadką.",
      "Ownership is how Rust manages memory without a garbage collector and without manual freeing. This course explains it calmly and in order: what an owner is, how a move differs from a copy, how shared and exclusive references work, what slices are, and how to read lifetime annotations. After it, borrow checker messages stop being a mystery."
    ),
    outcomes: [
      b("Stosujesz trzy reguły własności i rozumiesz, kiedy wartość jest przenoszona, a kiedy kopiowana.", "You apply the three ownership rules and understand when a value is moved and when it is copied."),
      b("Świadomie wybierasz między przekazaniem własności, referencją & oraz referencją wyłączną &mut.", "You deliberately choose between transferring ownership, a shared & reference and an exclusive &mut reference."),
      b("Używasz &str i plastrów, żeby pisać funkcje niezależne od konkretnego typu String czy Vec.", "You use &str and slices to write functions independent of a concrete String or Vec."),
      b("Czytasz i piszesz proste adnotacje cyklu życia oraz rozumiesz reguły elizji.", "You read and write simple lifetime annotations and understand elision rules.")
    ],
    modules: [
      {
        title: b("Własność i referencje", "Ownership and references"),
        lessons: [
          l("s3-01", b("Własność: reguły, move i clone", "Ownership: rules, move and clone"), 70, 70,
            b(
              "Trzy reguły własności, przenoszenie wartości między zmiennymi, kopiowanie typów prostych oraz klonowanie danych na stercie.",
              "The three ownership rules, moving values between variables, copying simple types and cloning heap data."
            ), [
              lead(b(
                "Własność (<em>ownership</em>) to sposób, w jaki Rust zarządza pamięcią. W językach z garbage collectorem obiekty sprząta w tle osobny mechanizm; w C i C++ musisz sam pilnować <code>free</code> i <code>delete</code>. Rust wybiera trzecią drogę: każda wartość ma dokładnie jednego właściciela, a kompilator sprawdza w czasie kompilacji, kiedy dane można zwolnić. Nie ma ani przestojów GC, ani wycieków z zapomnianego zwolnienia.",
                "Ownership is how Rust manages memory. In garbage-collected languages a background mechanism cleans objects up; in C and C++ you must track <code>free</code> and <code>delete</code> yourself. Rust takes a third path: every value has exactly one owner, and the compiler verifies at compile time when data can be freed. There are no GC pauses and no leaks from a forgotten free."
              )),
              h(b("Trzy reguły", "The three rules")),
              list(
                b("Każda wartość w Rust ma <strong>dokładnie jednego właściciela</strong> (zmienną, pole struktury, element kolekcji).", "Every value in Rust has <strong>exactly one owner</strong> (a variable, a struct field, a collection element)."),
                b("W danym momencie może istnieć <strong>tylko jeden właściciel</strong>. Przypisanie wartości do innej zmiennej przenosi własność.", "There can be <strong>only one owner at a time</strong>. Assigning the value to another variable transfers ownership."),
                b("Gdy właściciel <strong>wychodzi z zakresu</strong>, wartość zostaje zwolniona (dla <code>String</code> wołane jest <code>drop</code>).", "When the owner <strong>goes out of scope</strong>, the value is dropped (for <code>String</code>, <code>drop</code> is called).")
              ),
              code("Rust", b("String: stos, sterta i własność", "String: stack, heap and ownership"), `fn main() {
    let s1 = String::from("ferris"); // s1 owns the heap buffer
    let s2 = s1;                     // ownership moves from s1 to s2

    // println!("{s1}");             // error[E0382]: borrow of moved value: s1

    let s3 = s2.clone();             // deep copy: s3 and s2 both own their buffers
    println!("{s2} and {s3}");

    {
        let inner = String::from("scoped");
        println!("{inner}");
    } // inner goes out of scope here; its buffer is freed

    // println!("{inner}");          // error[E0425]: cannot find value 'inner'
}`),
              p(b(
                "Zmienna <code>String</code> to mała struktura na stosie: wskaźnik do bufora, długość i pojemność. Same znaki leżą na stercie. Przypisanie <code>let s2 = s1;</code> kopiuje tę trójkę, ale <strong>nie</strong> danych na stercie. Gdyby obie zmienne były właścicielami, po wyjściu z zakresu bufor zostałby zwolniony dwa razy. Dlatego Rust unieważnia <code>s1</code> i nazywa to <strong>przeniesieniem</strong> (<em>move</em>). <code>clone()</code> jawnie kopiuje cały bufor na stercie — jest poprawny, ale bywa kosztowny.",
                "A <code>String</code> variable is a small struct on the stack: a pointer to the buffer, a length and a capacity. The characters themselves live on the heap. The assignment <code>let s2 = s1;</code> copies that triple but <strong>not</strong> the heap data. If both variables owned it, the buffer would be freed twice at scope exit. So Rust invalidates <code>s1</code> and calls this a <strong>move</strong>. <code>clone()</code> explicitly copies the whole heap buffer — correct, but sometimes expensive."
              )),
              h(b("Copy: typy, które się kopiują", "Copy: types that copy")),
              p(b(
                "Liczby całkowite, zmiennoprzecinkowe, <code>bool</code>, <code>char</code> oraz krotki złożone wyłącznie z takich typów implementują trait <code>Copy</code>. Dla nich przypisanie po prostu kopiuje bity i stara zmienna pozostaje użyteczna. <code>String</code>, <code>Vec&lt;T&gt;</code> i inne typy posiadające zasoby na stercie nie są <code>Copy</code>. Funkcja przyjmująca <code>String</code> przez wartość przejmuje własność — po wywołaniu argument w miejscu wywołania przepada, chyba że funkcja go zwróci.",
                "Integers, floats, <code>bool</code>, <code>char</code> and tuples built only from such types implement the <code>Copy</code> trait. For them assignment simply copies the bits and the original stays usable. <code>String</code>, <code>Vec&lt;T&gt;</code> and other types that own heap resources are not <code>Copy</code>. A function taking <code>String</code> by value takes ownership — after the call the argument at the call site is gone unless the function returns it."
              )),
              code("Rust", b("funkcja przejmująca własność", "a function taking ownership"), `fn shout(text: String) -> String {
    text.to_uppercase()
} // text is dropped here

fn main() {
    let message = String::from("hello, rust");
    let loud = shout(message);

    // println!("{message}"); // error[E0382]: message was moved into shout

    println!("{loud}");
}`),
              tip(b("Clone to nie odruch", "Clone is not a reflex"), b(
                "Kiedy kompilator mówi „value moved”, pierwsza myśl bywa: dodaj <code>.clone()</code>. Czasem to właściwe rozwiązanie, ale częściej funkcja powinna po prostu pożyczyć wartość przez <code>&amp;String</code> albo <code>&amp;str</code>. Zanim sklonujesz, zapytaj: czy funkcja naprawdę musi być nowym właścicielem danych?",
                "When the compiler says “value moved”, the first thought is often: add <code>.clone()</code>. Sometimes that is right, but more often the function should simply borrow the value through <code>&amp;String</code> or <code>&amp;str</code>. Before you clone, ask: does the function really need to become the new owner?"
              )),
              warn(b(
                "Przeniesienie w pętli potrafi zaskoczyć: jeśli w każdej iteracji przekazujesz tę samą zmienną <code>String</code> przez wartość, druga iteracja skończy się błędem <code>E0382</code>. Rozwiązaniem jest pożyczanie (<code>&amp;s</code>) albo <code>clone()</code>, jeśli naprawdę chcesz niezależnej kopii.",
                "Moves in loops can surprise you: if every iteration passes the same <code>String</code> by value, the second iteration fails with <code>E0382</code>. The fix is borrowing (<code>&amp;s</code>) or <code>clone()</code> if you genuinely want an independent copy."
              )),
              exercise(b("Kto tu jest właścicielem?", "Who owns it here?"), b(
                "Napisz program z dwiema funkcjami: <code>consume(text: String) -> usize</code> (zwraca długość, przejmuje własność) i <code>inspect(text: &amp;String) -> usize</code> (też zwraca długość, ale tylko pożycza). Wywołaj obie na jednym <code>String</code> i sprawdź, w którym miejscu kompilator odmawia dalszego użycia zmiennej.",
                "Write a program with two functions: <code>consume(text: String) -> usize</code> (returns the length, takes ownership) and <code>inspect(text: &amp;String) -> usize</code> (also returns the length but only borrows). Call both on one <code>String</code> and see where the compiler refuses further use of the variable."
              ),
                b("Program kompiluje się i wypisuje obie długości.", "The program compiles and prints both lengths."),
                b("Umiesz wskazać linię, w której własność przechodzi na funkcję consume.", "You can point to the line where ownership passes to consume."),
                b("Wywołanie consume zostało umieszczone po ostatnim użyciu zmiennej.", "The consume call comes after the last use of the variable."))
            ]),

          l("s3-02", b("Pożyczanie: referencje & i &mut", "Borrowing: & and &mut references"), 75, 70,
            b(
              "Jak pożyczać wartość bez odbierania własności, czym różni się referencja współdzielona od wyłącznej i jak czytać błędy borrow checkera.",
              "How to borrow a value without taking ownership, how shared and exclusive references differ, and how to read borrow checker errors."
            ), [
              lead(b(
                "Przekazywanie własności do funkcji tylko po to, żeby coś odczytać, byłoby męczące — funkcja musiałaby oddawać wartość z powrotem. Dlatego Rust ma <strong>pożyczanie</strong> (<em>borrowing</em>): funkcja dostaje referencję do wartości, używa jej przez chwilę i oddaje, a oryginalny właściciel zostaje ten sam.",
                "Passing ownership to a function just to read something would be tedious — the function would have to hand the value back. That is why Rust has <strong>borrowing</strong>: a function receives a reference to a value, uses it for a while and gives it back, while the original owner stays the same."
              )),
              code("Rust", b("referencje współdzielone", "shared references"), `fn word_count(text: &String) -> usize {
    text.split_whitespace().count()
}

fn main() {
    let sentence = String::from("rust makes ownership explicit");

    let n = word_count(&sentence); // borrow, do not move
    println!("'{sentence}' has {n} words");
    println!("still mine: {sentence}");
}`),
              p(b(
                "Znak <code>&amp;</code> tworzy <strong>referencję współdzieloną</strong>: możemy ją czytać, ale nie wolno przez nią zmieniać wartości. Referencja <code>&amp;mut</code> to <strong>referencja wyłączna</strong> — pozwala modyfikować wartość, ale w zamian wymaga, żeby nikt inny w tym czasie z niej nie korzystał. Obie są ważne tylko tak długo, jak długo żyje właściciel; Rust nie pozwoli utworzyć referencji wiszącej.",
                "The <code>&amp;</code> sigil creates a <strong>shared reference</strong>: you can read through it but must not modify the value. A <code>&amp;mut</code> reference is an <strong>exclusive reference</strong> — it allows mutation but demands that nobody else uses the value at the same time. Both are valid only while the owner lives; Rust will not let you create a dangling reference."
              )),
              h(b("Reguły pożyczania", "The borrowing rules")),
              list(
                b("W dowolnym momencie możesz mieć <strong>dowolną liczbę</strong> referencji współdzielonych <code>&amp;T</code> <em>albo</em> <strong>dokładnie jedną</strong> referencję wyłączną <code>&amp;mut T</code> — nigdy jednych i drugich naraz.", "At any moment you may have <strong>any number</strong> of shared <code>&amp;T</code> references <em>or</em> <strong>exactly one</strong> exclusive <code>&amp;mut T</code> reference — never both at once."),
                b("Referencje muszą zawsze wskazywać na poprawne dane — nie mogą wisieć po zakończeniu życia wartości.", "References must always point to valid data — they cannot outlive the value."),
                b("Zakres pożyczki kończy się na jej <strong>ostatnim użyciu</strong>, a nie na końcu bloku (non-lexical lifetimes).", "A borrow ends at its <strong>last use</strong>, not at the end of the block (non-lexical lifetimes).")
              ),
              code("Rust", b("współdzielenie albo wyłączność", "sharing or exclusivity"), `fn main() {
    let mut numbers = vec![1, 2, 3];

    let first = &numbers[0];       // shared borrow starts
    let second = &numbers[1];      // another shared borrow: fine
    println!("{first} {second}");  // last use of both shared borrows

    numbers.push(4);               // mutable borrow starts here: fine, shared borrows ended

    let last = numbers.last_mut(); // exclusive borrow
    if let Some(value) = last {
        *value += 10;              // mutate through the reference
    }
    println!("{numbers:?}");

    // let a = &numbers;           // shared borrow
    // let b = &mut numbers;       // error[E0502]: cannot borrow as mutable because it is also borrowed as immutable
    // println!("{a:?} {b:?}");
}`),
              p(b(
                "Dlaczego zasada „wiele <code>&amp;</code> albo jeden <code>&amp;mut</code>” ma sens? Wyobraź sobie, że jeden fragment kodu trzyma referencję do elementu wektora, a inny dodaje elementy, co może przenieść dane w pamięci. Współdzielona referencja wskazywałaby wtedy na zwolnioną pamięć. Kompilator odrzuca taki kod z góry — to właśnie <strong>data race</strong> i <strong>use-after-free</strong> wyłapane przed uruchomieniem.",
                "Why does “many <code>&amp;</code> or one <code>&amp;mut</code>” make sense? Imagine one piece of code holds a reference to a vector element while another pushes elements, which may reallocate the data. The shared reference would then point to freed memory. The compiler rejects that code up front — that is a <strong>data race</strong> and a <strong>use-after-free</strong> caught before the program runs."
              )),
              h(b("Wskaźnik do funkcji", "Pointers into functions")),
              p(b(
                "Funkcja, która ma coś tylko przeczytać, powinna przyjmować referencję: <code>&amp;T</code> dla odczytu albo <code>&amp;mut T</code>, gdy musi zmienić wartość. Jeśli funkcja zwraca referencję, musi ona pochodzić z danych, które żyją dłużej niż wynik — najczęściej z jednego z parametrów. Wrócimy do tego przy cyklu życia.",
                "A function that only needs to read should take a reference: <code>&amp;T</code> to read, or <code>&amp;mut T</code> when it must modify the value. If a function returns a reference, it must come from data that outlives the result — usually from one of its parameters. We will return to this with lifetimes."
              )),
              code("Rust", b("funkcja modyfikująca przez &mut", "a function mutating through &mut"), `fn add_exclamation(text: &mut String) {
    text.push('!');
}

fn main() {
    let mut greeting = String::from("hello");
    add_exclamation(&mut greeting);
    println!("{greeting}"); // hello!
}`),
              tip(b("Zawężaj zakres pożyczki", "Narrow the borrow's scope"), b(
                "Jeśli borrow checker protestuje przy dwóch pożyczkach, sprawdź, czy pierwsza musi być używana aż tak długo. Często pomaga domknięcie fragmentu w blok <code>{ ... }</code>, wcześniejsze policzenie wartości (np. <code>let len = v.len();</code>) albo zwrócenie nowej wartości zamiast trzymania referencji.",
                "If the borrow checker complains about two borrows, check whether the first one really has to live that long. Often it helps to wrap part of the code in a <code>{ ... }</code> block, compute a value earlier (e.g. <code>let len = v.len();</code>) or return a new value instead of holding a reference."
              )),
              warn(b(
                "Nie próbuj „oszukać” borrow checkera przez <code>clone()</code> w pętli, jeśli problemem jest projekt danych. Gdy funkcja potrzebuje jednocześnie czytać i zmieniać tę samą kolekcję, zwykle potrzebujesz innego podziału odpowiedzialności (np. zwrócenia indeksu, użycia <code>split_at_mut</code> albo zebrania wyników do nowego <code>Vec</code>).",
                "Do not try to “trick” the borrow checker with <code>clone()</code> in a loop when the real issue is data design. When code needs to read and mutate the same collection at once, you usually need a different split of responsibilities (e.g. return an index, use <code>split_at_mut</code>, or collect results into a new <code>Vec</code>)."
              )),
              exercise(b("Napraw trzy pożyczki", "Fix three borrows"), b(
                "Napisz program, w którym próbujesz: (1) utworzyć dwa <code>&amp;mut</code> do tego samego <code>Vec</code>, (2) zmienić <code>Vec</code>, gdy istnieje do niego <code>&amp;</code>, (3) zwrócić z funkcji referencję do lokalnej zmiennej. Za każdym razem przeczytaj pełny błąd, zapisz kod błędu i napraw program tak, żeby robił to samo bez łamania reguł.",
                "Write a program where you try to: (1) create two <code>&amp;mut</code> references to the same <code>Vec</code>, (2) mutate a <code>Vec</code> while a <code>&amp;</code> to it exists, (3) return a reference to a local variable from a function. Each time read the full error, note the error code and fix the program so it does the same thing without breaking the rules."
              ),
                b("Zapisałem/am kody błędów E0499, E0502 i E0515 (lub podobne) i rozumiem każdy z nich.", "I noted error codes E0499, E0502 and E0515 (or similar) and understand each one."),
                b("Poprawione wersje kompilują się i dają ten sam efekt.", "The fixed versions compile and produce the same effect."),
                b("Umiesz wyjaśnić, dlaczego oryginalny kod był niebezpieczny.", "You can explain why the original code was unsafe."))
            ])
        ]
      },
      {
        title: b("Tekst, plastry i cykl życia", "Text, slices and lifetimes"),
        lessons: [
          l("s3-03", b("String, &str i plastry", "String, &str and slices"), 65, 70,
            b(
              "Dwa typy tekstowe, plastry tablic i napisów oraz to, dlaczego funkcje powinny przyjmować &str.",
              "The two string types, array and string slices, and why functions should accept &str."
            ), [
              lead(b(
                "Rust rozróżnia <strong>posiadany</strong> tekst <code>String</code> od <strong>pożyczonego</strong> fragmentu <code>&amp;str</code>. Podobnie jak <code>&amp;String</code> jest referencją do całego napisu, tak <code>&amp;str</code> może wskazywać na cały tekst albo tylko na jego wycinek. Z tego samego pomysłu rodzą się <strong>plastry</strong> (<em>slices</em>) tablic i wektorów: <code>&amp;[T]</code>.",
                "Rust distinguishes <strong>owned</strong> text <code>String</code> from a <strong>borrowed</strong> fragment <code>&amp;str</code>. Just as <code>&amp;String</code> references a whole string, <code>&amp;str</code> can point at the whole text or just a piece of it. The same idea gives us <strong>slices</strong> of arrays and vectors: <code>&amp;[T]</code>."
              )),
              code("Rust", b("plastry napisu i tablicy", "string and array slices"), `fn main() {
    let text = String::from("hello world");

    let hello: &str = &text[0..5];   // bytes 0..5
    let world: &str = &text[6..];    // from byte 6 to the end

    println!("{hello} / {world}");

    let values = [10, 20, 30, 40, 50];
    let middle: &[i32] = &values[1..4]; // [20, 30, 40]
    println!("{middle:?}");
}`),
              h(b("Funkcja przyjmująca &str", "A function taking &str")),
              p(b(
                "Funkcja <code>first_word(&amp;str) -> &amp;str</code> przyjmuje dowolny pożyczony tekst: literał, cały <code>String</code> (dzięki automatycznej koercji <code>&amp;String</code> → <code>&amp;str</code>) albo plaster innego napisu. W parametrach prawie zawsze pisz <code>&amp;str</code>, a nie <code>&amp;String</code> — zyskasz elastyczność bez utraty bezpieczeństwa. Zwrócona referencja jest ważna tak długo, jak ważny jest wejściowy tekst.",
                "The function <code>first_word(&amp;str) -> &amp;str</code> accepts any borrowed text: a literal, a whole <code>String</code> (through the automatic <code>&amp;String</code> → <code>&amp;str</code> coercion) or a slice of another string. In parameters write <code>&amp;str</code>, not <code>&amp;String</code> — you gain flexibility without losing safety. The returned reference is valid as long as the input text is."
              )),
              code("Rust", b("pierwsze słowo jako plaster", "the first word as a slice"), `fn first_word(text: &str) -> &str {
    match text.find(' ') {
        Some(index) => &text[..index],
        None => text,
    }
}

fn main() {
    let owned = String::from("ownership is a feature");
    let first = first_word(&owned);
    println!("{first}"); // ownership

    // owned.clear(); // error[E0502]: cannot borrow 'owned' as mutable because it is also borrowed as immutable
    println!("{first}"); // last use of the borrow
    owned.clear();       // now it is fine
}`),
              p(b(
                "Ten przykład pokazuje, po co istnieją plastry. Gdyby <code>first_word</code> zwracało indeks, po wyczyszczeniu <code>owned</code> indeks wskazywałby w pustkę. Ponieważ zwraca plaster powiązany z napisem, borrow checker nie pozwoli zmodyfikować <code>owned</code>, dopóki plaster <code>first</code> jest używany. Błąd znika dopiero po ostatnim użyciu plastra.",
                "This example shows why slices exist. If <code>first_word</code> returned an index, clearing <code>owned</code> would leave a stale index. Because it returns a slice tied to the string, the borrow checker will not let you modify <code>owned</code> while the slice <code>first</code> is used. The error disappears only after the slice's last use."
              )),
              h(b("Tekst to bajty w UTF-8", "Text is UTF-8 bytes")),
              p(b(
                "Rust przechowuje napisy w UTF-8, więc długość w bajtach (<code>len()</code>) nie musi równać się liczbie znaków (<code>chars().count()</code>). Nie możesz indeksować <code>String</code> przez <code>s[0]</code>, bo jeden znak może zajmować od 1 do 4 bajtów. Plaster <code>&amp;s[a..b]</code> działa na bajtach i <strong>spanikuje</strong>, jeśli trafisz w środek znaku — używaj <code>chars()</code>, <code>char_indices()</code> albo <code>get(a..b)</code>, które zwraca <code>Option</code>.",
                "Rust stores strings as UTF-8, so the byte length (<code>len()</code>) need not match the character count (<code>chars().count()</code>). You cannot index a <code>String</code> as <code>s[0]</code>, because one character may take 1 to 4 bytes. The slice <code>&amp;s[a..b]</code> works on bytes and <strong>panics</strong> if it lands inside a character — use <code>chars()</code>, <code>char_indices()</code> or <code>get(a..b)</code>, which returns an <code>Option</code>."
              )),
              code("Rust", b("bajty kontra znaki", "bytes versus characters"), `fn main() {
    let word = String::from("żółć");
    println!("bytes: {}, chars: {}", word.len(), word.chars().count());

    let maybe = word.get(0..2); // cutting inside a multi-byte char
    println!("{maybe:?}");      // None - no panic

    for (i, ch) in word.char_indices() {
        println!("{i}: {ch}");
    }
}`),
              tip(b("Parametry: &str, zwroty: String", "Parameters: &str, returns: String"), b(
                "Przyjmuj <code>&amp;str</code> (albo bardziej ogólnie <code>impl AsRef&lt;str&gt;</code>, gdy potrzebujesz elastyczności), a zwracaj <code>String</code>, jeśli funkcja tworzy nowy tekst. Literały w kodzie mają typ <code>&amp;'static str</code> — żyją przez cały program.",
                "Accept <code>&amp;str</code> (or, more generally, <code>impl AsRef&lt;str&gt;</code> when you need flexibility) and return <code>String</code> when the function creates new text. String literals in code have type <code>&amp;'static str</code> — they live for the whole program."
              )),
              warn(b(
                "Cięcie napisu <code>&amp;s[0..1]</code> na tekście takim jak <code>„żółć”</code> wywoła panikę, bo pierwszy znak zajmuje dwa bajty. Jeśli granice pochodzą z danych użytkownika, używaj <code>get</code> i obsługuj <code>None</code> zamiast polegać na panice.",
                "Slicing a string like <code>&amp;s[0..1]</code> on text such as <code>“żółć”</code> panics because the first character takes two bytes. If the boundaries come from user data, use <code>get</code> and handle <code>None</code> instead of relying on a panic."
              )),
              exercise(b("Plastry w praktyce", "Slices in practice"), b(
                "Napisz funkcję <code>longest_word(text: &amp;str) -> &amp;str</code>, która zwraca najdłuższe słowo w tekście (przy remisie pierwsze). Następnie napisz funkcję <code>trim_ends(values: &amp;[i32]) -> &amp;[i32]</code>, która usuwa pierwszy i ostatni element plastra. Przetestuj obie w <code>main</code> na tekście z polskimi znakami.",
                "Write a function <code>longest_word(text: &amp;str) -> &amp;str</code> that returns the longest word in the text (first one on ties). Then write <code>trim_ends(values: &amp;[i32]) -> &amp;[i32]</code> that removes the first and last element of a slice. Test both in <code>main</code> with text containing non-ASCII characters."
              ),
                b("longest_word zwraca plaster oryginalnego napisu, nie nowy String.", "longest_word returns a slice of the original string, not a new String."),
                b("trim_ends działa dla tablicy i dla Vec (przez &v[..]).", "trim_ends works for an array and for a Vec (via &v[..])."),
                b("Program kompiluje się bez ostrzeżeń clippy.", "The program compiles without clippy warnings."))
            ]),

          l("s3-04", b("Cykl życia: pierwsze spotkanie", "Lifetimes: a first encounter"), 70, 75,
            b(
              "Czym są adnotacje 'a, czego nie robią, jak działają reguły elizji i kiedy struktura może trzymać referencję.",
              "What 'a annotations are, what they do not do, how elision rules work and when a struct can hold a reference."
            ), [
              lead(b(
                "Cykl życia (<em>lifetime</em>) brzmi groźnie, ale to tylko <strong>nazwa zakresu, w którym referencja jest ważna</strong>. Każda referencja ma jakiś cykl życia — przez większość czasu kompilator wylicza go sam. Adnotacje <code>'a</code> pojawiają się dopiero wtedy, gdy trzeba powiedzieć, jak długo żyje zwracana referencja względem argumentów.",
                "A lifetime sounds intimidating, but it is only <strong>the name of the scope in which a reference is valid</strong>. Every reference has a lifetime — most of the time the compiler works it out itself. Annotations like <code>'a</code> appear only when you must state how long a returned reference lives relative to the arguments."
              )),
              code("Rust", b("funkcja, która nie skompiluje się bez adnotacji", "a function that will not compile without an annotation"), `// error[E0106]: missing lifetime specifier
// fn longest(x: &str, y: &str) -> &str {

fn longest<'a>(x: &'a str, y: &'a str) -> &str {
    if x.len() >= y.len() { x } else { y }
}

fn main() {
    let first = String::from("ownership");
    let second = String::from("borrowing is next");

    let result = longest(&first, &second);
    println!("longer: {result}");
}`),
              p(b(
                "Zapis <code>&lt;'a&gt;</code> mówi: „istnieje pewien zakres <code>'a</code>, w którym oba argumenty są ważne, i zwrócona referencja jest ważna najwyżej tak długo”. Adnotacja <strong>nie wydłuża</strong> życia danych i nie zmienia kodu maszynowego — to kontrakt sprawdzany przez kompilator. Jeśli spróbujesz zwrócić referencję do zmiennej lokalnej, żadne <code>'a</code> nie pomoże, bo dane znikają na końcu funkcji.",
                "The notation <code>&lt;'a&gt;</code> says: “there is some scope <code>'a</code> in which both arguments are valid, and the returned reference is valid for at most that long”. The annotation <strong>does not extend</strong> how long data lives and changes no machine code — it is a contract checked by the compiler. If you try to return a reference to a local variable, no <code>'a</code> will help, because the data disappears at the end of the function."
              )),
              h(b("Reguły elizji", "Elision rules")),
              p(b(
                "Większość funkcji nie potrzebuje jawnych cykli życia, bo kompilator stosuje trzy reguły <strong>elizji</strong>. (1) Każdy parametr będący referencją dostaje własny, odrębny cykl życia. (2) Jeśli jest dokładnie jeden parametr-referencja, cykl życia wyniku jest z nim wiązany. (3) Jeśli jednym z parametrów jest <code>&amp;self</code> lub <code>&amp;mut self</code>, cykl życia wyniku jest wiązany z <code>self</code>. Dlatego <code>first_word(text: &amp;str) -> &amp;str</code> działa bez adnotacji.",
                "Most functions need no explicit lifetimes because the compiler applies three <strong>elision</strong> rules. (1) Each reference parameter gets its own distinct lifetime. (2) If there is exactly one reference parameter, the output lifetime is tied to it. (3) If one parameter is <code>&amp;self</code> or <code>&amp;mut self</code>, the output lifetime is tied to <code>self</code>. That is why <code>first_word(text: &amp;str) -> &amp;str</code> works without annotations."
              )),
              code("Rust", b("wiele wejść, jedno wyjście", "multiple inputs, one output"), `// Only x can be returned, so only x's lifetime matters.
fn pick_first<'a>(x: &'a str, _y: &str) -> &'a str {
    x
}

// A struct can hold a reference if it declares a lifetime.
struct Excerpt<'a> {
    part: &'a str,
}

fn main() {
    let novel = String::from("Call me Ishmael. Some years ago...");
    let excerpt = Excerpt { part: pick_first(&novel, "ignored") };
    println!("{}", excerpt.part);
}`),
              p(b(
                "Struktura <code>Excerpt&lt;'a&gt;</code> przechowuje referencję do tekstu, który musi żyć dłużej niż sama struktura. Nie możesz więc utworzyć <code>Excerpt</code> wskazującego na tymczasowy <code>String</code>, który zostanie zwolniony na końcu bieżącej instrukcji. Cykl życia <code>'static</code> oznacza dane żyjące przez cały program — mają go literały napisowe (<code>&amp;'static str</code>).",
                "The struct <code>Excerpt&lt;'a&gt;</code> holds a reference to text that must outlive the struct itself. You therefore cannot create an <code>Excerpt</code> pointing at a temporary <code>String</code> that is dropped at the end of the current statement. The lifetime <code>'static</code> means data that lives for the whole program — string literals have it (<code>&amp;'static str</code>)."
              )),
              tip(b("Najpierw pisz bez adnotacji", "Write without annotations first"), b(
                "Nie dodawaj <code>'a</code> na zapas. Napisz funkcję i pozwól kompilatorowi zasugerować adnotację, jeśli naprawdę jest potrzebna. W 90% przypadków reguły elizji wystarczą, a nadmiarowe cykle życia tylko zaciemniają kod.",
                "Do not add <code>'a</code> preemptively. Write the function and let the compiler suggest an annotation if one is truly needed. In 90% of cases the elision rules suffice, and redundant lifetimes only obscure the code."
              )),
              warn(b(
                "Adnotacja cyklu życia nie jest sposobem na naprawienie błędu „returns a value referencing data owned by the current function”. Ten błąd oznacza, że zwracasz referencję do czegoś, co zaraz zniknie — rozwiązaniami są zwrócenie <code>String</code> (posiadanej wartości), przyjęcie referencji z zewnątrz albo przechowywanie danych w strukturze-właścicielu.",
                "A lifetime annotation is not a way to fix “returns a value referencing data owned by the current function”. That error means you return a reference to something about to disappear — the fixes are returning an owned <code>String</code>, accepting an outside reference, or storing data in an owning struct."
              )),
              exercise(b("Adnotuj i uzasadnij", "Annotate and justify"), b(
                "Napisz funkcję <code>first_line(text: &amp;str) -> &amp;str</code> zwracającą tekst do pierwszego znaku nowej linii. Napisz drugą: <code>better<'a>(a: &'a str, b: &'a str) -> &'a str</code>, która zwraca dłuższy napis. Utwórz strukturę <code>Line<'a></code> przechowującą wynik i użyj jej w <code>main</code>.",
                "Write <code>first_line(text: &amp;str) -> &amp;str</code> returning the text up to the first newline. Write another: <code>better<'a>(a: &'a str, b: &'a str) -> &'a str</code> returning the longer string. Create a struct <code>Line<'a></code> holding the result and use it in <code>main</code>."
              ),
                b("Rozumiem, dlaczego first_line nie potrzebuje jawnego 'a, a better potrzebuje.", "I understand why first_line needs no explicit 'a while better does."),
                b("Struktura Line<'a> kompiluje się i jest używana w main.", "The struct Line<'a> compiles and is used in main."),
                b("Umiesz wyjaśnić, co się stanie, gdy napis wejściowy zostanie zwolniony przed Line.", "You can explain what happens if the input string is dropped before Line."))
            ])
        ]
      }
    ],
    project: {
      title: b("Projekt kursu: analizator tekstu na referencjach", "Course project: a text analyser built on references"),
      text: b(
        "Zbuduj program <code>text_stats</code>, który wczytuje tekst z pliku podanego jako argument i wypisuje: liczbę słów, najdłuższe słowo, pierwsze zdanie oraz listę unikalnych słów. Funkcje analizujące mają przyjmować <code>&amp;str</code> i zwracać plastry, bez niepotrzebnego klonowania tekstu.",
        "Build a <code>text_stats</code> program that reads text from a file passed as an argument and prints: word count, the longest word, the first sentence and a list of unique words. Analysis functions must accept <code>&amp;str</code> and return slices without needless cloning."
      ),
      checklist: [
        b("Co najmniej trzy funkcje przyjmują &str i zwracają &str lub &[&str].", "At least three functions accept &str and return &str or &[&str]."),
        b("Tekst jest wczytywany raz i tylko pożyczany w funkcjach.", "The text is read once and only borrowed inside functions."),
        b("Program radzi sobie z polskimi znakami i pustym plikiem.", "The program copes with non-ASCII characters and an empty file."),
        b("cargo clippy -- -D warnings przechodzi czysto.", "cargo clippy -- -D warnings passes cleanly.")
      ]
    }
  });
})();
