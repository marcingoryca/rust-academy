/* FERRO — kurs 05: Kolekcje, iteratory i domknięcia / Collections, iterators and closures */
(function () {
  const { b, p, h, lead, list, steps, tip, warn, note, code, exercise, l, c } = window.WD;

  c({
    id: "kolekcje",
    title: b("Kolekcje, iteratory i domknięcia", "Collections, iterators and closures"),
    subtitle: b("Vec, String, HashMap, iteratory, adaptory i domknięcia w codziennej pracy.", "Vec, String, HashMap, iterators, adapters and closures in everyday work."),
    level: "mid",
    hours: 4,
    palette: ["#c2410c", "#0d9488"],
    motif: "collections",
    icon: "grid",
    description: b(
      "Kolekcje to codzienna twarz Rusta: bezpieczne mutacje, jawne koszty i iteratory, które czyta się jak opis problemu. Kurs prowadzi od <code>Vec</code> i tekstu UTF-8 przez mapy po domknięcia i leniwe łańcuchy iteratorów — z kodem, który możesz od razu wkleić do własnego projektu cargo.",
      "Collections are the everyday face of Rust: safe mutation, explicit costs and iterators that read like a description of the problem. The course goes from <code>Vec</code> and UTF-8 text through maps to closures and lazy iterator chains — with code you can paste straight into your own cargo project."
    ),
    outcomes: [
      b("Dobierasz <code>Vec</code>, <code>String</code>, <code>HashMap</code> lub <code>BTreeMap</code> do zadania i znasz ich koszty.", "You choose <code>Vec</code>, <code>String</code>, <code>HashMap</code> or <code>BTreeMap</code> for the job and know their costs."),
      b("Bezpiecznie modyfikujesz i przeszukujesz kolekcje, świadomie wybierając między indeksowaniem a <code>get</code>.", "You safely modify and query collections, consciously choosing between indexing and <code>get</code>."),
      b("Pracujesz z tekstem UTF-8 bez błędów wynikających z indeksowania bajtów.", "You work with UTF-8 text without bugs caused by byte indexing."),
      b("Budujesz łańcuchy iteratorów i domknięcia <code>Fn</code>/<code>FnMut</code>/<code>FnOnce</code> zamiast ręcznych pętli.", "You build iterator chains and <code>Fn</code>/<code>FnMut</code>/<code>FnOnce</code> closures instead of hand-written loops.")
    ],
    modules: [
      {
        title: b("Dane w praktyce: wektory i tekst", "Data in practice: vectors and text"),
        lessons: [
          l("s5-01", b("Vec&lt;T&gt;: dynamiczna tablica", "Vec&lt;T&gt;: the growable array"), 60, 65,
            b("Tworzenie, dodawanie i usuwanie elementów, bezpieczny dostęp, iteracja oraz porządkowanie danych w wektorze.", "Creating, adding and removing elements, safe access, iteration and keeping data in order inside a vector."), [
              lead(b(
                "<code>Vec&lt;T&gt;</code> to najczęściej używana kolekcja w Rust: ciągły fragment pamięci na stercie, który rośnie i kurczy się w czasie działania programu. Wektor jest właścicielem swoich elementów — gdy przestaje istnieć, zwalnia je razem z całym buforem.",
                "<code>Vec&lt;T&gt;</code> is the most frequently used collection in Rust: a contiguous chunk of heap memory that grows and shrinks at runtime. A vector owns its elements — when it goes out of scope, it frees them together with the whole buffer."
              )),
              p(b(
                "Nowy wektor tworzysz przez <code>Vec::new()</code>, makro <code>vec![]</code> albo <code>Vec::with_capacity(n)</code>. Typ elementu zwykle wynika z późniejszego <code>push</code> lub z adnotacji. Wektor trzyma trzy wartości: wskaźnik na bufor, długość (<code>len</code>) i pojemność (<code>capacity</code>). Dopóki <code>len</code> mieści się w <code>capacity</code>, <code>push</code> jest tanie; po przekroczeniu pojemności wektor alokuje większy bufor (zwykle dwukrotnie) i przenosi do niego elementy. Dzięki temu <code>push</code> ma zamortyzowany koszt O(1), a <code>with_capacity</code> pozwala uniknąć niepotrzebnych realokacji, gdy znasz liczbę elementów z góry.",
                "You create a vector with <code>Vec::new()</code>, the <code>vec![]</code> macro or <code>Vec::with_capacity(n)</code>. The element type usually follows from a later <code>push</code> or from an annotation. A vector keeps three values: a pointer to the buffer, the length (<code>len</code>) and the capacity (<code>capacity</code>). As long as <code>len</code> fits within <code>capacity</code>, <code>push</code> is cheap; once capacity is exceeded, the vector allocates a larger buffer (usually twice as big) and moves the elements into it. That gives <code>push</code> an amortised O(1) cost, and <code>with_capacity</code> lets you avoid needless reallocations when you know the number of elements upfront."
              )),
              h(b("Indeks czy get?", "Index or get?")),
              p(b(
                "Do elementu możesz dostać się przez <code>v[i]</code> albo <code>v.get(i)</code>. Indeksowanie zwraca wartość bezpośrednio, ale przy błędnym indeksie panikuje. <code>get</code> zwraca <code>Option&lt;&amp;T&gt;</code> — <code>None</code> zamiast paniki. Sięgaj po <code>v[i]</code>, gdy indeks jest bezpieczny z konstrukcji (np. pochodzi z <code>0..v.len()</code>), a po <code>get</code>, gdy pochodzi z zewnątrz: z pliku, od użytkownika lub z obliczeń, które mogą dać wartość spoza zakresu. Do pierwszego i ostatniego elementu służą też <code>first()</code> i <code>last()</code>, obie zwracające <code>Option</code>.",
                "You can reach an element through <code>v[i]</code> or <code>v.get(i)</code>. Indexing returns the value directly but panics on an invalid index. <code>get</code> returns <code>Option&lt;&amp;T&gt;</code> — <code>None</code> instead of a panic. Reach for <code>v[i]</code> when the index is safe by construction (for example, it comes from <code>0..v.len()</code>), and for <code>get</code> when it comes from outside: a file, the user or a calculation that might land out of bounds. <code>first()</code> and <code>last()</code> also return <code>Option</code> for the first and last elements."
              )),
              code("Rust", b("tworzenie, push, pop i get", "creating, push, pop and get"), `fn main() {
    let mut scores: Vec<i32> = Vec::with_capacity(4);
    scores.push(10);
    scores.push(25);
    scores.push(7);

    println!("len={} cap={}", scores.len(), scores.capacity()); // 3 4

    scores[0] += 5; // index 0 is guaranteed to exist here
    let last = scores.pop(); // Some(7)
    let second = scores.get(1).copied(); // Some(25)
    let missing = scores.get(99); // None

    println!("{:?} {:?} {:?}", last, second, missing);
    println!("{:?}", scores); // [15, 25]
}`),
              list(
                b("<strong>Dodawanie i usuwanie:</strong> <code>push</code>, <code>pop</code>, <code>insert(i, x)</code> i <code>remove(i)</code>. <code>insert</code> i <code>remove</code> przesuwają elementy (O(n)); <code>swap_remove(i)</code> usuwa w O(1), ale wstawia na zwolnione miejsce ostatni element, zmieniając kolejność.", "<strong>Adding and removing:</strong> <code>push</code>, <code>pop</code>, <code>insert(i, x)</code> and <code>remove(i)</code>. <code>insert</code> and <code>remove</code> shift elements (O(n)); <code>swap_remove(i)</code> removes in O(1) but puts the last element into the gap, changing the order."),
                b("<strong>Filtrowanie i porządkowanie:</strong> <code>retain(|x| ...)</code> usuwa elementy bez zmiany kolejności pozostałych, <code>sort()</code> wymaga <code>Ord</code>, a <code>sort_by</code> i <code>sort_by_key</code> przyjmują domknięcie lub funkcję klucza.", "<strong>Filtering and ordering:</strong> <code>retain(|x| ...)</code> removes elements without changing the order of the rest, <code>sort()</code> requires <code>Ord</code>, while <code>sort_by</code> and <code>sort_by_key</code> take a closure or a key function."),
                b("<strong>Masowe usuwanie:</strong> <code>drain(range)</code> zabiera zakres elementów jako iterator i zostawia pojemność bufora, <code>clear()</code> opróżnia cały wektor, a <code>extend(iter)</code> dołącza kolejne elementy.", "<strong>Bulk removal:</strong> <code>drain(range)</code> takes a range of elements out as an iterator and keeps the buffer capacity, <code>clear()</code> empties the whole vector, and <code>extend(iter)</code> appends more elements."),
                b("<strong>Krótkie sprawdzenia:</strong> <code>contains(&amp;x)</code>, <code>is_empty()</code>, <code>len()</code>, a do dzielenia na kawałki służą <code>chunks(n)</code> i <code>windows(n)</code>.", "<strong>Quick checks:</strong> <code>contains(&amp;x)</code>, <code>is_empty()</code>, <code>len()</code>, while <code>chunks(n)</code> and <code>windows(n)</code> split the data into pieces.")
              ),
              code("Rust", b("iteracja, sortowanie, retain i drain", "iteration, sorting, retain and drain"), `fn main() {
    let mut v = vec![5, 2, 8, 2, 9];

    for x in &v {
        print!("{x} ");
    }
    println!();

    for x in &mut v {
        *x *= 10;
    }
    v.sort();
    v.dedup();
    v.retain(|x| *x <= 80);

    let removed: Vec<i32> = v.drain(..2).collect();
    println!("removed={:?} left={:?}", removed, v);
}`),
              warn(b(
                "Z indeksu nie da się przenieść wartości: <code>let s = v[0];</code> dla <code>Vec&lt;String&gt;</code> kończy się błędem kompilacji. Użyj <code>&amp;v[0]</code>, <code>v.remove(0)</code>, <code>v.swap_remove(0)</code> albo <code>v.into_iter()</code>. Każdy <code>String</code> w wektorze jest osobnym buforem na stercie, więc <code>v.clone()</code> kopiuje wszystkie napisy. Wewnętrznie <code>Vec</code> używa surowych wskaźników i <code>unsafe</code>, ale na zewnątrz oferuje bezpieczny interfejs: sprawdza granice przy indeksowaniu i pilnuje własności przy każdej mutacji.",
                "You cannot move a value out through an index: <code>let s = v[0];</code> on a <code>Vec&lt;String&gt;</code> fails to compile. Use <code>&amp;v[0]</code>, <code>v.remove(0)</code>, <code>v.swap_remove(0)</code> or <code>v.into_iter()</code>. Every <code>String</code> in the vector is a separate heap buffer, so <code>v.clone()</code> copies all the strings. Internally <code>Vec</code> uses raw pointers and <code>unsafe</code>, but it exposes a safe interface: it checks bounds on indexing and enforces ownership on every mutation."
              )),
              exercise(b("Kolejka pomiarów", "A queue of readings"), b(
                "Utwórz w swoim projekcie <code>Vec&lt;i32&gt;</code> z rezerwą (<code>with_capacity</code>), dodaj osiem odczytów, odrzuć wartości spoza zakresu 0–100 przez <code>retain</code>, posortuj i wypisz elementy z numerami za pomocą <code>enumerate</code>. Na koniec przenieś pierwsze trzy elementy do nowego wektora przez <code>drain(..3).collect()</code> i wypisz oba wektory. Sprawdź, czy <code>cargo clippy</code> nie zgłasza ostrzeżeń.",
                "In your own project, create a <code>Vec&lt;i32&gt;</code> with reserved capacity (<code>with_capacity</code>), add eight readings, drop values outside the 0–100 range with <code>retain</code>, sort the vector and print the elements with numbers using <code>enumerate</code>. Then move the first three elements into a new vector with <code>drain(..3).collect()</code> and print both vectors. Check that <code>cargo clippy</code> reports no warnings."
              ),
                b("Wektor rezerwuje pojemność i wypisuje <code>len</code> oraz <code>capacity</code>", "The vector reserves capacity and prints <code>len</code> and <code>capacity</code>"),
                b("Wartości spoza zakresu są usunięte przez <code>retain</code>, a wynik posortowany", "Out-of-range values are removed by <code>retain</code> and the result is sorted"),
                b("Elementy przeniesione przez <code>drain(..3)</code> trafiają do osobnego wektora", "Elements moved by <code>drain(..3)</code> end up in a separate vector"))
            ]),

          l("s5-02", b("String i &str: tekst w UTF-8", "String and &str: text in UTF-8"), 60, 65,
            b("Różnica między String a &str, modyfikacja tekstu, iteracja po znakach, wyszukiwanie fragmentów i parsowanie.", "The difference between String and &str, modifying text, iterating over characters, finding fragments and parsing."), [
              lead(b(
                "Rust trzyma tekst jako poprawnie zakodowane UTF-8. <code>String</code> to właściciel bufora na stercie, który może rosnąć, a <code>&amp;str</code> to pożyczony wycinek cudzego tekstu — literał, fragment <code>String</code> albo widok na dane w pamięci statycznej. Zrozumienie tej pary to klucz do pracy z tekstem bez zbędnych alokacji.",
                "Rust stores text as valid UTF-8. <code>String</code> owns a growable heap buffer, while <code>&amp;str</code> is a borrowed slice of someone else's text — a literal, a piece of a <code>String</code> or a view into static data. Understanding this pair is the key to working with text without needless allocations."
              )),
              p(b(
                "W parametrach funkcji przyjmuj <code>&amp;str</code>, a nie <code>&amp;String</code>: <code>&amp;String</code> samo zamieni się w <code>&amp;str</code> (deref coercion), więc funkcja przyjmie też literały i wycinki. Zwracaj <code>String</code>, gdy tworzysz nowy tekst, i przechowuj <code>String</code> w strukturach. Tekst modyfikujesz przez <code>push_str</code> (dopisuje <code>&amp;str</code>), <code>push</code> (dopisuje <code>char</code>) oraz <code>insert</code>/<code>insert_str</code>. Do sklejania użyj <code>format!</code> — operator <code>+</code> działa, ale przejmuje na własność lewy operand (<code>String + &amp;str</code>), więc rzadko jest wygodny poza prostym dopisaniem.",
                "In function parameters take <code>&amp;str</code>, not <code>&amp;String</code>: <code>&amp;String</code> automatically coerces to <code>&amp;str</code> (deref coercion), so the function also accepts literals and slices. Return <code>String</code> when you create new text, and store <code>String</code> in structs. You modify text with <code>push_str</code> (appends <code>&amp;str</code>), <code>push</code> (appends a <code>char</code>) and <code>insert</code>/<code>insert_str</code>. To join pieces use <code>format!</code> — the <code>+</code> operator works but takes ownership of its left operand (<code>String + &amp;str</code>), so it is rarely convenient beyond a simple append."
              )),
              code("Rust", b("tworzenie, modyfikacja i format!", "creating, modifying and format!"), `fn normalize(input: &str) -> String {
    input.trim().to_lowercase()
}

fn main() {
    let mut title = String::from("  Rust");
    title.push_str(" Academy ");
    title.push('!');

    let cleaned = normalize(&title); // &String coerces to &str
    let joined = format!("{cleaned}-{}", 2026);
    println!("{cleaned} | {joined}");
}`),
              h(b("UTF-8: bajty, znaki i brak indeksowania", "UTF-8: bytes, characters and no indexing")),
              p(b(
                "Rust nie pozwala pisać <code>s[0]</code>, bo jeden znak Unicode może zajmować od 1 do 4 bajtów, a indeks bajtowy nie wskazywałby jednoznacznie znaku. <code>s.len()</code> zwraca liczbę bajtów, a nie znaków — <code>s.chars().count()</code> liczy wartości <code>char</code> (scalar values). Wycinek <code>&amp;s[a..b]</code> jest dozwolony tylko wtedy, gdy <code>a</code> i <code>b</code> wypadają na granicy znaku; inaczej program panikuje. Pamiętaj też, że <code>char</code> to nie to samo co „znak widziany przez użytkownika”: litera z akcentem może być złożeniem kilku wartości <code>char</code>, a emoji z modyfikatorem zajmuje kilka. Do dzielenia na grafemy (grapheme clusters) służy zewnętrzny crate <code>unicode-segmentation</code> i metoda <code>graphemes(true)</code>.",
                "Rust does not let you write <code>s[0]</code>, because a single Unicode character can take 1 to 4 bytes and a byte index would not point unambiguously at a character. <code>s.len()</code> returns the number of bytes, not characters — <code>s.chars().count()</code> counts <code>char</code> values (Unicode scalar values). A slice <code>&amp;s[a..b]</code> is allowed only when <code>a</code> and <code>b</code> fall on character boundaries; otherwise the program panics. Remember also that a <code>char</code> is not the same as a “user-perceived character”: an accented letter may be a combination of several <code>char</code> values, and an emoji with a modifier spans multiple. To split into grapheme clusters, use the external <code>unicode-segmentation</code> crate and its <code>graphemes(true)</code> method."
              )),
              code("Rust", b("chars, bytes i parse", "chars, bytes and parse"), `fn main() {
    let text = "zażółć gęślą jaźń";

    println!("bytes={} chars={}", text.len(), text.chars().count());

    let reversed: String = text.chars().rev().collect();
    let non_ascii = text.bytes().any(|b| b >= 128);
    for (i, ch) in text.chars().enumerate().take(4) {
        print!("{i}:{ch} ");
    }
    println!("| {reversed} | non-ascii={non_ascii}");

    let total: i32 = "10, 20, 30"
        .split(',')
        .map(|part| part.trim().parse::<i32>().unwrap_or(0))
        .sum();
    println!("total={total}");
}`),
              list(
                b("<strong>Porządkowanie:</strong> <code>trim</code>, <code>trim_start</code>, <code>trim_end</code> usuwają białe znaki, a <code>to_lowercase</code> i <code>to_uppercase</code> zwracają nowy <code>String</code> (uwzględniając znaki spoza ASCII).", "<strong>Trimming and case:</strong> <code>trim</code>, <code>trim_start</code>, <code>trim_end</code> strip whitespace, while <code>to_lowercase</code> and <code>to_uppercase</code> return a new <code>String</code> (handling non-ASCII characters too)."),
                b("<strong>Dzielenie:</strong> <code>split(sep)</code> i <code>split_once(sep)</code> dzielą po separatorze, <code>split_whitespace()</code> radzi sobie z dowolnymi ciągami spacji, a <code>lines()</code> dzieli tekst na wiersze bez końcówek <code>\\r\\n</code> i <code>\\n</code>.", "<strong>Splitting:</strong> <code>split(sep)</code> and <code>split_once(sep)</code> split on a separator, <code>split_whitespace()</code> copes with any run of whitespace, and <code>lines()</code> splits text into lines without <code>\\r\\n</code> or <code>\\n</code> endings."),
                b("<strong>Wyszukiwanie i podmiana:</strong> <code>contains</code>, <code>starts_with</code>, <code>ends_with</code>, <code>find</code>, <code>strip_prefix</code> oraz <code>replace(from, to)</code>, które zwraca nowy <code>String</code>.", "<strong>Searching and replacing:</strong> <code>contains</code>, <code>starts_with</code>, <code>ends_with</code>, <code>find</code>, <code>strip_prefix</code> and <code>replace(from, to)</code>, which returns a new <code>String</code>."),
                b("<strong>Parsowanie:</strong> <code>parse::&lt;T&gt;()</code> zwraca <code>Result&lt;T, T::Err&gt;</code> i korzysta z traitów <code>FromStr</code> — działa dla liczb, <code>bool</code>, <code>char</code>, adresów IP i typów z <code>derive(EnumString)</code> w bibliotekach zewnętrznych.", "<strong>Parsing:</strong> <code>parse::&lt;T&gt;()</code> returns <code>Result&lt;T, T::Err&gt;</code> and relies on the <code>FromStr</code> trait — it works for numbers, <code>bool</code>, <code>char</code>, IP addresses and types with <code>derive(EnumString)</code> from external crates.")
              ),
              warn(b(
                "Wycinek <code>&amp;s[0..1]</code> skompiluje się, ale panikuje w czasie działania, gdy koniec zakresu wypada w środku znaku UTF-8 — dlatego wycinaj fragmenty przez <code>split</code>, <code>strip_prefix</code> lub iteratory po <code>chars</code>. Pamiętaj też, że <code>a + &amp;b</code> przenosi <code>a</code>: po tej operacji oryginalny <code>String</code> nie jest już dostępny. Do sklejania wielu części używaj <code>format!</code>, a wynik <code>parse</code> obsługuj jawnie — <code>unwrap</code> na danych od użytkownika to proszenie się o panikę.",
                "The slice <code>&amp;s[0..1]</code> will compile but panics at runtime when the end of the range falls inside a UTF-8 character — so cut fragments with <code>split</code>, <code>strip_prefix</code> or iterators over <code>chars</code>. Remember also that <code>a + &amp;b</code> moves <code>a</code>: after that operation the original <code>String</code> is no longer available. Use <code>format!</code> to join several pieces, and handle the <code>parse</code> result explicitly — calling <code>unwrap</code> on user input is asking for a panic."
              )),
              exercise(b("Normalizator i parser", "Normaliser and parser"), b(
                "Napisz funkcję <code>fn normalize(input: &amp;str) -&gt; String</code>, która usuwa białe znaki z brzegów, zamienia tekst na małe litery i skleja wielokrotne spacje w pojedyncze. Dodaj funkcję <code>fn parse_scores(input: &amp;str) -&gt; Vec&lt;i32&gt;</code>, która dzieli tekst po przecinkach i pomija błędne fragmenty (np. przez <code>filter_map</code>). Wypisz długość w bajtach i liczbie znaków oraz odwrócony tekst.",
                "Write a function <code>fn normalize(input: &amp;str) -&gt; String</code> that trims whitespace from both ends, lowercases the text and collapses repeated spaces into single ones. Add a function <code>fn parse_scores(input: &amp;str) -&gt; Vec&lt;i32&gt;</code> that splits the text on commas and skips invalid pieces (for example with <code>filter_map</code>). Print the length in bytes and in characters, plus the reversed text."
              ),
                b("Obie funkcje przyjmują <code>&amp;str</code> i działają dla tekstu z polskimi znakami", "Both functions take <code>&amp;str</code> and work with non-ASCII text"),
                b("Normalizacja korzysta z <code>trim</code>, <code>split_whitespace</code> i <code>join</code>", "Normalisation uses <code>trim</code>, <code>split_whitespace</code> and <code>join</code>"),
                b("Błędne fragmenty nie panikują, a program wypisuje statystyki bajtów i znaków", "Invalid pieces do not panic and the program prints byte and character statistics"))
            ])
        ]
      },
      {
        title: b("Mapy, iteratory i domknięcia", "Maps, iterators and closures"),
        lessons: [
          l("s5-03", b("HashMap i BTreeMap: liczenie i wyszukiwanie", "HashMap and BTreeMap: counting and lookup"), 60, 70,
            b("Mapy par klucz–wartość: wstawianie, odczyt przez entry, iteracja oraz wybór między HashMap a BTreeMap.", "Key–value maps: inserting, reading through entry, iteration and choosing between HashMap and BTreeMap."), [
              lead(b(
                "Mapy przechowują pary klucz–wartość i pozwalają odpowiadać na pytanie „co jest pod tym kluczem?” bez przeszukiwania całej kolekcji. Standardowa biblioteka daje dwie główne implementacje: <code>HashMap&lt;K, V&gt;</code> opartą na haszowaniu i <code>BTreeMap&lt;K, V&gt;</code> opartą na posortowanym drzewie B. Obie są w module <code>std::collections</code> i obie są właścicielami swoich kluczy i wartości.",
                "Maps store key–value pairs and answer the question “what is under this key?” without scanning the whole collection. The standard library provides two main implementations: <code>HashMap&lt;K, V&gt;</code> based on hashing and <code>BTreeMap&lt;K, V&gt;</code> based on a sorted B-tree. Both live in <code>std::collections</code> and both own their keys and values."
              )),
              h(b("Wstawianie, odczyt i API entry", "Inserting, reading and the entry API")),
              p(b(
                "<code>insert(key, value)</code> wstawia parę i zwraca <code>Option&lt;V&gt;</code> z poprzednią wartością, jeśli klucz już istniał. <code>get(&amp;key)</code> zwraca <code>Option&lt;&amp;V&gt;</code>, a <code>get_mut</code> pozwala zmienić wartość w miejscu. Zapis <code>map[&amp;key]</code> istnieje, ale panikuje przy braku klucza — w kodzie produkcyjnym prawie zawsze chcesz <code>get</code> albo <code>entry</code>. <code>entry(key)</code> wchodzi do mapy raz, zwracając <code>Entry</code>, na którym <code>or_insert(default)</code> wstawia wartość tylko wtedy, gdy klucza brakuje, i zwraca <code>&amp;mut V</code>. Dzięki temu licznik buduje się jednym wyrażeniem: <code>*map.entry(k).or_insert(0) += 1;</code>, bez podwójnego wyszukiwania klucza.",
                "<code>insert(key, value)</code> inserts a pair and returns <code>Option&lt;V&gt;</code> with the previous value if the key already existed. <code>get(&amp;key)</code> returns <code>Option&lt;&amp;V&gt;</code>, and <code>get_mut</code> lets you change the value in place. The <code>map[&amp;key]</code> syntax exists but panics when the key is missing — in production code you almost always want <code>get</code> or <code>entry</code>. <code>entry(key)</code> looks the key up once and returns an <code>Entry</code>; <code>or_insert(default)</code> on it inserts a value only when the key is absent and returns <code>&amp;mut V</code>. That lets you build a counter in one expression: <code>*map.entry(k).or_insert(0) += 1;</code>, without hashing the key twice."
              )),
              code("Rust", b("magazyn części i API entry", "parts stock and the entry API"), `use std::collections::HashMap;

fn main() {
    let mut stock: HashMap<String, u32> = HashMap::new();
    stock.insert(String::from("bolt"), 12);
    stock.insert(String::from("nut"), 40);

    // insert returns the previous value, if any
    let old = stock.insert(String::from("bolt"), 15);
    println!("previous: {:?}", old); // Some(12)

    *stock.entry(String::from("washer")).or_insert(0) += 4;
    *stock.entry(String::from("nut")).or_insert(0) += 5;

    if let Some(qty) = stock.get_mut("bolt") {
        *qty -= 3;
    }
    println!("bolt: {:?}", stock.get("bolt")); // Some(&12)
    println!("gear: {:?}", stock.get("gear")); // None
}`),
              h(b("HashMap czy BTreeMap?", "HashMap or BTreeMap?")),
              list(
                b("<strong>HashMap</strong> liczy hash klucza i trzyma wartości w tablicy kubełków. Średnio <code>insert</code> i <code>get</code> są O(1), ale kolejność iteracji jest zależna od haszy i losowego ziarna — nie zakładaj jej w testach ani w komunikatach. Wymaga <code>K: Eq + Hash</code>.", "<strong>HashMap</strong> hashes the key and keeps values in a bucket table. On average <code>insert</code> and <code>get</code> are O(1), but iteration order depends on hashes and a random seed — never rely on it in tests or output. It requires <code>K: Eq + Hash</code>."),
                b("<strong>BTreeMap</strong> trzyma klucze posortowane i porównuje je przez <code>Ord</code>. Operacje są O(log n), za to iteracja idzie w kolejności rosnącej, a <code>range('a'..'m')</code> szybko zwraca iterator po przedziale kluczy. Wymaga <code>K: Ord</code>.", "<strong>BTreeMap</strong> keeps keys sorted and compares them through <code>Ord</code>. Operations are O(log n), but iteration runs in ascending order and <code>range('a'..'m')</code> quickly iterates over a key interval. It requires <code>K: Ord</code>."),
                b("<strong>Haszowanie:</strong> domyślny hasher <code>HashMap</code> to SipHash-1-3 z losowym ziarnem — odporny na ataki HashDoS, ale nie najszybszy. Na gorących ścieżkach porównaj wyniki z crate'ami <code>ahash</code> lub <code>rustc-hash</code> (<code>FxHashMap</code>), zamiast od razu pisać własny hasher.", "<strong>Hashing:</strong> the default <code>HashMap</code> hasher is SipHash-1-3 with a random seed — resistant to HashDoS attacks but not the fastest. On hot paths, benchmark against the <code>ahash</code> or <code>rustc-hash</code> crates (<code>FxHashMap</code>) instead of writing a custom hasher straight away."),
                b("<strong>Zbiory:</strong> <code>HashSet&lt;T&gt;</code> i <code>BTreeSet&lt;T&gt;</code> to te same struktury bez wartości — używaj ich wszędzie tam, gdzie liczysz się z obecnością elementu, a nie z przypisaną do niego wartością.", "<strong>Sets:</strong> <code>HashSet&lt;T&gt;</code> and <code>BTreeSet&lt;T&gt;</code> are the same structures without values — use them whenever you care about membership, not about a value attached to an element.")
              ),
              code("Rust", b("liczenie słów z BTreeMap", "word counting with BTreeMap"), `use std::collections::BTreeMap;

fn main() {
    let text = "the quick brown fox jumps over the lazy dog the fox";
    let mut counts: BTreeMap<&str, u32> = BTreeMap::new();

    for word in text.split_whitespace() {
        *counts.entry(word).or_insert(0) += 1;
    }

    // BTreeMap iterates in sorted key order
    for (word, count) in &counts {
        println!("{word:>6}: {count}");
    }

    let top = counts.iter().max_by_key(|(_, count)| **count);
    println!("top: {:?}", top); // Some(("the", 3))
}`),
              warn(b(
                "<code>map[&amp;key]</code> panikuje, gdy klucza nie ma — używaj <code>get</code>, <code>get_mut</code> albo <code>entry</code>. Kolejność iteracji <code>HashMap</code> zmienia się między uruchomieniami, więc sortuj wyniki przed wypisaniem lub użyj <code>BTreeMap</code>. Pamiętaj o wymaganiach klucza: <code>HashMap</code> potrzebuje <code>Eq + Hash</code> (dlatego <code>f64</code> nie może być kluczem bez opakowania), a <code>BTreeMap</code> — <code>Ord</code>. Wstawianie przez <code>entry().or_insert()</code> jest też szybsze niż <code>contains_key</code> w parze z <code>insert</code>, bo klucz jest haszowany tylko raz.",
                "<code>map[&amp;key]</code> panics when the key is missing — use <code>get</code>, <code>get_mut</code> or <code>entry</code>. <code>HashMap</code> iteration order changes between runs, so sort the results before printing or use <code>BTreeMap</code>. Keep key requirements in mind: <code>HashMap</code> needs <code>Eq + Hash</code> (which is why <code>f64</code> cannot be a key without a wrapper), while <code>BTreeMap</code> needs <code>Ord</code>. Inserting through <code>entry().or_insert()</code> is also faster than <code>contains_key</code> followed by <code>insert</code>, because the key is hashed only once."
              )),
              exercise(b("Ranking słów", "Word ranking"), b(
                "Wczytaj do programu przykładowy tekst (literał lub plik). Zamień go na małe litery, usuń interpunkcję z brzegów słów (np. przez <code>trim_matches</code> z predykatem na <code>char</code>) i policz wystąpienia w <code>HashMap&lt;String, u32&gt;</code> z <code>entry().or_insert(0)</code>. Wypisz trzy najczęstsze słowa (przy remisie alfabetycznie), a potem pełną listę unikalnych słów posortowaną alfabetycznie — możesz użyć <code>BTreeMap</code> albo posortować <code>Vec</code> par.",
                "Load a sample text into your program (a literal or a file). Lowercase it, strip punctuation from word edges (for example with <code>trim_matches</code> and a <code>char</code> predicate) and count occurrences in a <code>HashMap&lt;String, u32&gt;</code> using <code>entry().or_insert(0)</code>. Print the three most frequent words (ties broken alphabetically), then the full list of unique words in alphabetical order — you can use a <code>BTreeMap</code> or sort a <code>Vec</code> of pairs."
              ),
                b("Licznik używa <code>HashMap</code> i <code>entry().or_insert(0)</code>", "The counter uses a <code>HashMap</code> and <code>entry().or_insert(0)</code>"),
                b("Wielkość liter i interpunkcja nie rozdzielają tego samego słowa", "Letter case and punctuation do not split the same word"),
                b("Program wypisuje top 3 z remisami oraz alfabetyczną listę wszystkich słów", "The program prints the top 3 with tie-breaking and an alphabetical list of all words"))
            ]),

          l("s5-04", b("Iteratory i domknięcia", "Iterators and closures"), 70, 75,
            b("Leniwe przetwarzanie sekwencji: iter, iter_mut i into_iter, adaptery, konsumentory oraz domknięcia Fn, FnMut i FnOnce.", "Lazy sequence processing: iter, iter_mut and into_iter, adapters, consumers and Fn, FnMut and FnOnce closures."), [
              lead(b(
                "Iteratory to wspólny język kolekcji w Rust. Każda kolekcja zamienia się w iterator, a łańcuch adapterów opisuje przetwarzanie danych bez ręcznych liczników i indeksów. Domknięcia (<code>|x| ...</code>) to anonimowe funkcje, które przechwytują zmienne z otoczenia — bez nich adaptery byłyby znacznie mniej wygodne. Razem tworzą styl, w którym intencja jest widoczna od pierwszego czytania.",
                "Iterators are the shared language of collections in Rust. Every collection turns into an iterator, and a chain of adapters describes data processing without manual counters and indices. Closures (<code>|x| ...</code>) are anonymous functions that capture variables from their environment — without them adapters would be far less convenient. Together they create a style where the intent is visible on the first read."
              )),
              h(b("Trzy sposoby iteracji", "Three ways to iterate")),
              p(b(
                "Kolekcja udostępnia trzy iteratory: <code>iter()</code> daje <code>&amp;T</code>, <code>iter_mut()</code> daje <code>&amp;mut T</code>, a <code>into_iter()</code> przejmuje kolekcję i zwraca <code>T</code> przez wartość. Pętla <code>for x in &amp;v</code> to skrót na <code>iter()</code>, <code>for x in &amp;mut v</code> — na <code>iter_mut()</code>, a <code>for x in v</code> — na <code>into_iter()</code>. Wszystkie iteratory implementują trait <code>Iterator</code>, którego jedyną wymaganą metodą jest <code>next(&amp;mut self) -&gt; Option&lt;Self::Item&gt;</code>. Adaptery budują nowy iterator i nic nie liczą, dopóki nie wywołasz konsumentora — to właśnie leniwość iteratorów.",
                "A collection offers three iterators: <code>iter()</code> yields <code>&amp;T</code>, <code>iter_mut()</code> yields <code>&amp;mut T</code>, and <code>into_iter()</code> takes the collection over and yields <code>T</code> by value. The loop <code>for x in &amp;v</code> is shorthand for <code>iter()</code>, <code>for x in &amp;mut v</code> for <code>iter_mut()</code>, and <code>for x in v</code> for <code>into_iter()</code>. Every iterator implements the <code>Iterator</code> trait, whose only required method is <code>next(&amp;mut self) -&gt; Option&lt;Self::Item&gt;</code>. Adapters build a new iterator and compute nothing until you call a consumer — that is the laziness of iterators."
              )),
              code("Rust", b("leniwy łańcuch adapterów", "a lazy adapter chain"), `fn main() {
    let numbers = vec![1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

    // Adapters are lazy: nothing runs until a consumer is called
    let pipeline = numbers
        .iter()
        .filter(|n| **n % 2 == 0)
        .map(|n| *n * *n)
        .take(3);

    let squares: Vec<i32> = pipeline.collect();
    println!("{:?}", squares); // [4, 16, 36]

    let total: i32 = numbers.iter().filter(|n| **n % 2 == 0).map(|n| *n * 10).sum();
    println!("total={total}"); // 300
}`),
              h(b("Adaptery, konsumentory i domknięcia", "Adapters, consumers and closures")),
              list(
                b("<strong>Adaptery</strong> zwracają nowy iterator: <code>map</code> przekształca element, <code>filter</code> zatrzymuje te, dla których predykat jest prawdziwy, <code>filter_map</code> łączy filtrowanie z mapowaniem (np. rozpakowuje <code>Option</code>), <code>flat_map</code> spłaszcza zagnieżdżone sekwencje. <code>zip</code> łączy dwie sekwencje w pary, <code>enumerate</code> dokłada indeks, <code>chain</code> skleja iteratory, <code>take</code> i <code>skip</code> wycinają początek, a <code>rev</code>, <code>cloned</code> i <code>copied</code> zmieniają sposób widzenia elementów.", "<strong>Adapters</strong> return a new iterator: <code>map</code> transforms an element, <code>filter</code> keeps those for which the predicate is true, <code>filter_map</code> combines filtering and mapping (for example, unwrapping an <code>Option</code>), <code>flat_map</code> flattens nested sequences. <code>zip</code> pairs up two sequences, <code>enumerate</code> adds an index, <code>chain</code> concatenates iterators, <code>take</code> and <code>skip</code> cut the beginning, and <code>rev</code>, <code>cloned</code> and <code>copied</code> change how elements are seen."),
                b("<strong>Konsumentory</strong> uruchamiają iterację i zwracają wynik: <code>collect</code> buduje kolekcję (docelowy typ wynika z adnotacji lub <code>collect::&lt;Vec&lt;_&gt;&gt;()</code>), <code>sum</code> i <code>product</code> liczą sumę i iloczyn, <code>fold</code> zwija sekwencję z akumulatorem, <code>count</code> liczy elementy, a <code>find</code>, <code>position</code>, <code>any</code> i <code>all</code> kończą pracę, gdy tylko znają odpowiedź.", "<strong>Consumers</strong> drive the iteration and return a value: <code>collect</code> builds a collection (the target type comes from an annotation or <code>collect::&lt;Vec&lt;_&gt;&gt;()</code>), <code>sum</code> and <code>product</code> compute the sum and product, <code>fold</code> folds the sequence with an accumulator, <code>count</code> counts elements, while <code>find</code>, <code>position</code>, <code>any</code> and <code>all</code> stop as soon as they know the answer."),
                b("<strong>Leniwość w praktyce:</strong> <code>numbers.iter().map(|n| println!(\"{n}\"));</code> nic nie wypisze, dopóki wynik nie zostanie skonsumowany — kompilator ostrzeże o nieużywanym iteratorze (<code>unused_must_use</code>). Za to łańcuch <code>map</code> i <code>filter</code> kompiluje się do pętli o tej samej wydajności co ręczna — to tzw. <em>zero-cost abstraction</em>.", "<strong>Laziness in practice:</strong> <code>numbers.iter().map(|n| println!(\"{n}\"));</code> prints nothing until the result is consumed — the compiler warns about an unused iterator (<code>unused_must_use</code>). On the other hand, a chain of <code>map</code> and <code>filter</code> compiles down to a loop as fast as a hand-written one — a <em>zero-cost abstraction</em>.")
              ),
              code("Rust", b("domknięcie przechwytujące zmienne", "a closure capturing variables"), `fn main() {
    let threshold = 15;
    let mut seen = 0;
    let kept: Vec<i32>;
    {
        let mut track = |x: i32| {
            seen += 1; // mutable borrow of seen
            x > threshold
        };
        kept = vec![5, 20, 8, 30, 12]
            .into_iter()
            .filter(|x| track(*x))
            .collect();
    }
    println!("kept={:?} checked={}", kept, seen); // [20, 30] 5

    let mut words = vec![String::from("pear"), String::from("fig"), String::from("apple")];
    words.sort_by_key(|w| w.len());
    println!("{:?}", words); // ["fig", "pear", "apple"]
}`),
              tip(b("Fn, FnMut czy FnOnce?", "Fn, FnMut or FnOnce?"), b(
                "Domknięcie implementuje <code>Fn</code>, gdy tylko czyta przechwycone wartości, <code>FnMut</code>, gdy je modyfikuje, a <code>FnOnce</code>, gdy przenosi lub zużywa przechwycone wartości. Słowo <code>move</code> przed listą parametrów przenosi własność przechwyconych zmiennych do domknięcia — jest potrzebne, gdy domknięcie ma żyć dłużej niż bieżąca funkcja, np. w <code>thread::spawn</code> albo w zwracanym iteratorze. Funkcje przyjmujące domknięcie wybierają najsłabszy wystarczający trait: <code>Fn</code> można użyć tam, gdzie wymagane jest <code>FnMut</code> lub <code>FnOnce</code>, ale nie odwrotnie.",
                "A closure implements <code>Fn</code> when it only reads captured values, <code>FnMut</code> when it modifies them, and <code>FnOnce</code> when it moves or consumes captured values. The <code>move</code> keyword before the parameter list moves ownership of captured variables into the closure — it is needed when the closure must outlive the current function, for example in <code>thread::spawn</code> or in a returned iterator. Functions that take a closure choose the weakest sufficient trait: <code>Fn</code> can be used where <code>FnMut</code> or <code>FnOnce</code> is required, but not the other way around."
              )),
              exercise(b("Raport z iteracji", "Iteration report"), b(
                "Dana jest lista <code>Vec&lt;(String, f64)&gt;</code> z nazwami produktów i cenami netto. Bez ręcznych pętli: odfiltruj produkty droższe niż próg trzymany w zmiennej (domknięcie przechwytuje próg), przelicz ceny na brutto (<code>* 1.23</code>), posortuj malejąco po cenie, weź trzy pierwsze, wypisz je z numerami przez <code>enumerate</code>. Osobno policz łączną wartość przez <code>fold</code> oraz sprawdź przez <code>any</code> i <code>all</code>, czy istnieje produkt droższy niż 100 i czy wszystkie są tańsze niż 500.",
                "You are given a <code>Vec&lt;(String, f64)&gt;</code> of product names and net prices. Without manual loops: filter out products cheaper than a threshold held in a variable (a closure captures the threshold), convert prices to gross (<code>* 1.23</code>), sort descending by price, take the first three and print them with numbers using <code>enumerate</code>. Separately, compute the total value with <code>fold</code> and check with <code>any</code> and <code>all</code> whether any product costs more than 100 and whether all of them cost less than 500."
              ),
                b("Przetwarzanie to jeden łańcuch adapterów zakończony konsumentorem", "Processing is a single adapter chain finished by a consumer"),
                b("Co najmniej jedno domknięcie przechwytuje zmienną z otoczenia, a <code>enumerate</code> numeruje wynik", "At least one closure captures a variable from the environment and <code>enumerate</code> numbers the output"),
                b("<code>fold</code>, <code>any</code> i <code>all</code> zwracają poprawne wyniki dla danych testowych", "<code>fold</code>, <code>any</code> and <code>all</code> return correct results for the test data"))
            ])
        ]
      }
    ],
    project: {
      title: b("Projekt: analizator tekstu", "Project: text analyzer"),
      text: b(
        "Zbuduj program linii poleceń, który wczytuje tekst z pliku (lub ze standardowego wejścia) i przygotowuje raport: liczbę słów i znaków, najczęstsze słowa, najdłuższe słowo oraz listę unikalnych słów w kolejności alfabetycznej. Znormalizuj tekst (trim, małe litery, interpunkcja), użyj <code>HashMap</code> z API <code>entry</code> do zliczania, a <code>BTreeMap</code> lub sortowania do raportu. Całość oprzyj na iteratorach i domknięciach, bez ręcznych pętli z indeksami.",
        "Build a command-line program that reads text from a file (or standard input) and produces a report: word and character counts, the most frequent words, the longest word and a list of unique words in alphabetical order. Normalise the text (trim, lowercase, punctuation), use a <code>HashMap</code> with the <code>entry</code> API for counting and a <code>BTreeMap</code> or sorting for the report. Build everything on iterators and closures, without manual index loops."
      ),
      checklist: [
        b("Program wczytuje tekst i normalizuje słowa (małe litery, bez interpunkcji).", "The program reads text and normalises words (lowercase, no punctuation)."),
        b("Zliczanie używa <code>HashMap</code> i <code>entry().or_insert(0)</code>, a raport sortuje wyniki.", "Counting uses a <code>HashMap</code> and <code>entry().or_insert(0)</code>, and the report sorts the results."),
        b("Raport zawiera top 5 słów, najdłuższe słowo i listę unikalnych słów posortowaną alfabetycznie.", "The report includes the top 5 words, the longest word and an alphabetically sorted list of unique words."),
        b("<code>cargo clippy -- -D warnings</code> i <code>cargo fmt --check</code> przechodzą bez uwag.", "<code>cargo clippy -- -D warnings</code> and <code>cargo fmt --check</code> pass cleanly.")
      ]
    }
  });
})();
