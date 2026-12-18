/* FERRO — kurs 08: Współbieżność i async / Concurrency and async */
(function () {
  const { b, p, h, lead, list, steps, tip, warn, note, code, exercise, l, c } = window.WD;

  c({
    id: "wspolbieznosc",
    title: b("Współbieżność i async", "Concurrency and async"),
    subtitle: b("Wątki, Send/Sync, kanały, Mutex, Arc, async/await i Tokio.", "Threads, Send/Sync, channels, Mutex, Arc, async/await and Tokio."),
    level: "advanced",
    hours: 6,
    palette: ["#0f766e", "#f59e0b"],
    motif: "threads",
    icon: "zap",
    description: b(
      "Kurs prowadzi od <code>std::thread</code> i typów <code>Send</code>/<code>Sync</code> przez kanały i współdzielony stan, po async/await, Tokio i świadomy wybór narzędzia. Po drodze poznasz zakleszczenia, poisoning, <code>thread::scope</code>, <code>select!</code>, <code>spawn_blocking</code> i <code>rayon</code>, żeby równoległość była poprawna, a nie tylko szybsza. Każde ćwiczenie wykonujesz w lokalnym projekcie Cargo.",
      "This course goes from <code>std::thread</code> and the <code>Send</code>/<code>Sync</code> traits through channels and shared state to async/await, Tokio and choosing the right tool deliberately. Along the way you meet deadlocks, poisoning, <code>thread::scope</code>, <code>select!</code>, <code>spawn_blocking</code> and <code>rayon</code>, so that concurrency is correct and not merely faster. Every exercise is done in your local Cargo project."
    ),
    outcomes: [
      b("Wybierasz wątki, kanały, <code>rayon</code> albo Tokio na podstawie profilu obciążenia (CPU czy I/O).", "You choose threads, channels, <code>rayon</code> or Tokio based on the workload profile (CPU or I/O)."),
      b("Bezpiecznie dzielisz stan przez <code>Arc&lt;Mutex&lt;T&gt;&gt;</code>, atomiki lub kanały i rozumiesz <code>Send</code>/<code>Sync</code>.", "You share state safely through <code>Arc&lt;Mutex&lt;T&gt;&gt;</code>, atomics or channels, and you understand <code>Send</code>/<code>Sync</code>."),
      b("Piszesz kod async z timeoutami i anulowaniem, który nie blokuje runtime'u.", "You write async code with timeouts and cancellation that does not block the runtime.")
    ],
    modules: [
      {
        title: b("Wątki, kanały i pamięć współdzielona", "Threads, channels and shared memory"),
        lessons: [
          l("s8-01", b("Wątki i Send/Sync", "Threads and Send/Sync"), 80, 75,
            b("<code>thread::spawn</code>, <code>join</code>, domknięcia <code>move</code>, <code>Arc&lt;T&gt;</code> i to, co kompilator gwarantuje między wątkami.", "<code>thread::spawn</code>, <code>join</code>, <code>move</code> closures, <code>Arc&lt;T&gt;</code> and what the compiler guarantees across threads."), [
              lead(b(
                "Wątki w Rust są tak samo prawdziwe jak w C: <code>std::thread::spawn</code> tworzy wątek systemowy, a <code>join</code> czeka na jego wynik. Różnica leży w typach: kompilator sprawdza, czy dane przekazywane między wątkami są bezpieczne, korzystając z cech <code>Send</code> i <code>Sync</code>. Dzięki temu wyścigi danych są błędem kompilacji, a nie rzadkim crashem.",
                "Threads in Rust are as real as in C: <code>std::thread::spawn</code> creates an operating-system thread and <code>join</code> waits for its result. The difference is in the types: the compiler checks whether data passed between threads is safe, using the <code>Send</code> and <code>Sync</code> traits. As a result, data races are compile errors rather than rare crashes."
              )),
              h(b("Tworzenie i łączenie wątków", "Spawning and joining threads")),
              p(b(
                "<code>thread::spawn</code> przyjmuje domknięcie <code>FnOnce() -&gt; T + Send + 'static</code> i zwraca <code>JoinHandle&lt;T&gt;</code>. Wymóg <code>'static</code> wynika z tego, że zwykły wątek może żyć dłużej niż funkcja, która go stworzyła — nie może więc pożyczać jej lokalnych zmiennych. Dlatego domknięcie zwykle opatrujemy <code>move</code>, przenosząc do niego dane. <code>handle.join()</code> blokuje do zakończenia wątku i zwraca <code>Result&lt;T, Box&lt;dyn Any + Send&gt;&gt;</code>: <code>Ok</code> z wynikiem albo <code>Err</code> z ładunkiem paniki. Od Rusta 1.63 istnieje <code>thread::scope</code>: wątki potomne mogą pożyczać dane ze stosu, a wszystkie muszą zakończyć się przed wyjściem z zakresu.",
                "<code>thread::spawn</code> takes an <code>FnOnce() -&gt; T + Send + 'static</code> closure and returns a <code>JoinHandle&lt;T&gt;</code>. The <code>'static</code> requirement comes from the fact that a plain thread may outlive the function that spawned it — so it cannot borrow that function's local variables. That is why the closure is usually marked <code>move</code>, transferring data into it. <code>handle.join()</code> blocks until the thread finishes and returns <code>Result&lt;T, Box&lt;dyn Any + Send&gt;&gt;</code>: <code>Ok</code> with the result or <code>Err</code> with the panic payload. Since Rust 1.63 there is <code>thread::scope</code>: child threads may borrow stack data, and all of them must finish before the scope returns."
              )),
              code("Rust", b("cztery wątki i wyniki z join", "four threads and results from join"), `use std::thread;
use std::time::Duration;

fn main() {
    let handles: Vec<_> = (1..=4)
        .map(|id| {
            thread::spawn(move || {
                thread::sleep(Duration::from_millis(50 * id));
                println!("worker {id} finished");
                id * 10
            })
        })
        .collect();

    let mut total = 0;
    for handle in handles {
        total += handle.join().expect("worker panicked");
    }
    println!("total = {total}");
}`),
              h(b("<code>Send</code> i <code>Sync</code> bez magii", "<code>Send</code> and <code>Sync</code> without magic")),
              p(b(
                "<code>Send</code> to znacznik: „własność tej wartości można przenieść do innego wątku”. <code>Sync</code> znaczy: „<code>&amp;T</code> można bezpiecznie współdzielić między wątkami”. To cechy automatyczne (auto traits): kompilator implementuje je sam, jeśli wszystkie pola typu je spełniają. Większość typów jest <code>Send + Sync</code>; wyjątkami są m.in. <code>Rc&lt;T&gt;</code> (nie jest ani <code>Send</code>, ani <code>Sync</code>), <code>RefCell&lt;T&gt;</code> (jest <code>Send</code> dla <code>T: Send</code>, ale nie <code>Sync</code>) oraz surowe wskaźniki. <code>Arc&lt;T&gt;</code> jest <code>Send + Sync</code> tylko wtedy, gdy <code>T: Send + Sync</code>, i sam z siebie daje wyłącznie współdzielony odczyt — do mutacji potrzebuje <code>Mutex</code>, <code>RwLock</code> albo atomika. Ręczne implementowanie <code>Send</code>/<code>Sync</code> wymaga <code>unsafe</code> i jest rzadko potrzebne.",
                "<code>Send</code> is a marker: “ownership of this value can be transferred to another thread”. <code>Sync</code> means: “<code>&amp;T</code> can be shared safely between threads”. They are auto traits: the compiler implements them automatically if all fields of the type satisfy them. Most types are <code>Send + Sync</code>; exceptions include <code>Rc&lt;T&gt;</code> (neither <code>Send</code> nor <code>Sync</code>), <code>RefCell&lt;T&gt;</code> (<code>Send</code> for <code>T: Send</code>, but not <code>Sync</code>) and raw pointers. <code>Arc&lt;T&gt;</code> is <code>Send + Sync</code> only when <code>T: Send + Sync</code>, and on its own it gives shared read access only — mutation needs a <code>Mutex</code>, <code>RwLock</code> or atomic. Implementing <code>Send</code>/<code>Sync</code> by hand requires <code>unsafe</code> and is rarely needed."
              )),
              code("Rust", b("Arc między wątkami i thread::scope", "Arc across threads and thread::scope"), `use std::sync::Arc;
use std::thread;

fn main() {
    let shared = Arc::new(vec![10, 20, 30, 40]);
    let mut handles = Vec::new();
    for chunk in shared.chunks(2) {
        let slice: Arc<[i32]> = Arc::from(chunk);
        handles.push(thread::spawn(move || slice.iter().sum::<i32>()));
    }
    let total: i32 = handles.into_iter().map(|h| h.join().unwrap()).sum();
    println!("total = {total}, strong = {}", Arc::strong_count(&shared));

    let mut local = vec![1, 2, 3];
    thread::scope(|scope| {
        scope.spawn(|| local.push(4));
    });
    println!("local = {local:?}");
}`),
              warn(b(
                "<code>Rc</code> i <code>RefCell</code> mają ograniczony zasięg. Próba przeniesienia <code>Rc&lt;T&gt;</code> do <code>thread::spawn</code> kończy się błędem <code>E0277</code> („<code>Rc&lt;...&gt; cannot be sent between threads safely</code>”), bo licznik nie jest atomowy. <code>RefCell&lt;T&gt;</code> możesz przenieść do jednego wątku, ale nie możesz współdzielić <code>&amp;RefCell&lt;T&gt;</code> między wątkami — nie jest <code>Sync</code>. Do współdzielonego stanu użyj <code>Arc&lt;Mutex&lt;T&gt;&gt;</code> albo kanałów. Pamiętaj też, że <code>move</code> w domknięciu przenosi zmienną, więc po <code>spawn</code> nie użyjesz oryginału — klonuj <code>Arc</code> przed każdym wątkiem.",
                "<code>Rc</code> and <code>RefCell</code> have a limited reach. Trying to move <code>Rc&lt;T&gt;</code> into <code>thread::spawn</code> fails with <code>E0277</code> (“<code>Rc&lt;...&gt; cannot be sent between threads safely</code>”) because the counter is not atomic. You can move <code>RefCell&lt;T&gt;</code> into one thread, but you cannot share <code>&amp;RefCell&lt;T&gt;</code> between threads — it is not <code>Sync</code>. For shared state use <code>Arc&lt;Mutex&lt;T&gt;&gt;</code> or channels. Remember also that <code>move</code> in a closure transfers the variable, so after <code>spawn</code> you cannot use the original — clone the <code>Arc</code> before each thread."
              )),
              exercise(b("Map-reduce na wątkach", "Map-reduce on threads"), b(
                "W projekcie Cargo (<code>cargo new thread-sum</code>) policz sumę kwadratów liczb od 1 do 100 000 na dwa sposoby: przez <code>thread::scope</code> z pożyczonymi wycinkami oraz przez <code>Arc&lt;Vec&lt;u64&gt;&gt;</code> i <code>thread::spawn</code> z domknięciem <code>move</code>. Obsłuż <code>join()</code> jako <code>Result</code>, wypisując błąd, gdy wątek panikuje. Sprawdź, czy oba wyniki są identyczne.",
                "In a Cargo project (<code>cargo new thread-sum</code>), compute the sum of squares from 1 to 100 000 in two ways: with <code>thread::scope</code> borrowing slices, and with <code>Arc&lt;Vec&lt;u64&gt;&gt;</code> and <code>thread::spawn</code> using a <code>move</code> closure. Handle <code>join()</code> as a <code>Result</code>, printing an error when a thread panics. Check that both results are identical."
              ),
                b("Działają oba warianty: <code>thread::scope</code> z pożyczonym wycinkiem oraz <code>Arc&lt;Vec&lt;u64&gt;&gt;</code> z <code>move</code>.", "Both variants work: <code>thread::scope</code> with a borrowed slice and <code>Arc&lt;Vec&lt;u64&gt;&gt;</code> with <code>move</code>."),
                b("Program nie wywołuje <code>unwrap()</code> na wyniku <code>join()</code> albo jawnie wypisuje błąd wątku zamiast panikować.", "The program does not silently unwrap the <code>join()</code> result, or it explicitly prints the thread error instead of panicking."),
                b("Komentarz wyjaśnia, dlaczego <code>Rc</code> się nie skompiluje, a <code>Arc</code> tak.", "A comment explains why <code>Rc</code> would not compile while <code>Arc</code> does.")
              )
            ]),

          l("s8-02", b("Kanały i stan współdzielony", "Channels and shared state"), 85, 75,
            b("<code>mpsc</code>, <code>Arc&lt;Mutex&lt;T&gt;&gt;</code>, <code>RwLock</code>, atomiki i unikanie zakleszczeń.", "<code>mpsc</code>, <code>Arc&lt;Mutex&lt;T&gt;&gt;</code>, <code>RwLock</code>, atomics and avoiding deadlocks."), [
              lead(b(
                "Współbieżność można zorganizować na dwa sposoby: przekazywać wiadomości kanałami albo współdzielić pamięć przez blokady i atomiki. Rust pozwala na oba, ale typ systemu wymusza jawne koszty: kanał mówi, kto jest właścicielem danych po wysłaniu, a <code>Mutex</code> pokazuje, gdzie dane są chronione. Dobry projekt wybiera jeden model dla danego fragmentu stanu, zamiast mieszać oba bez powodu.",
                "Concurrency can be organised in two ways: passing messages through channels, or sharing memory through locks and atomics. Rust allows both, but the type system makes the costs explicit: a channel shows who owns data after sending, and a <code>Mutex</code> shows where data is protected. A good design picks one model for a given piece of state instead of mixing both without reason."
              )),
              h(b("Kanały <code>mpsc</code>", "<code>mpsc</code> channels")),
              p(b(
                "<code>std::sync::mpsc::channel()</code> zwraca parę <code>(Sender&lt;T&gt;, Receiver&lt;T&gt;)</code>: wielu producentów, jeden konsument. <code>Sender</code> można klonować, <code>Receiver</code> nie. <code>send</code> zwraca <code>Result</code>, bo odbiorca mógł już zniknąć; <code>recv</code> blokuje, <code>try_recv</code> nie blokuje, a <code>recv_timeout</code> czeka ograniczony czas. Kanał zamyka się, gdy znikną wszyscy nadawcy — wtedy pętla <code>for msg in rx</code> kończy się naturalnie. Kanał standardowy jest nieograniczony; <code>sync_channel(n)</code> narzuca ograniczenie i backpressure. Do wielu konsumentów lub wariantu broadcast użyj <code>crossbeam-channel</code> albo kanałów Tokio (o nich w lekcji o async).",
                "<code>std::sync::mpsc::channel()</code> returns a pair <code>(Sender&lt;T&gt;, Receiver&lt;T&gt;)</code>: many producers, one consumer. <code>Sender</code> can be cloned, <code>Receiver</code> cannot. <code>send</code> returns a <code>Result</code> because the receiver may already be gone; <code>recv</code> blocks, <code>try_recv</code> does not, and <code>recv_timeout</code> waits for a limited time. The channel closes when all senders disappear — then the <code>for msg in rx</code> loop ends naturally. The standard channel is unbounded; <code>sync_channel(n)</code> imposes a limit and backpressure. For multiple consumers or broadcast, use <code>crossbeam-channel</code> or Tokio channels (covered in the async lesson)."
              )),
              code("Rust", b("wielu producentów, jeden odbiorca", "many producers, one consumer"), `use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel();
    let mut handles = Vec::new();

    for worker in 0..3 {
        let tx = tx.clone();
        handles.push(thread::spawn(move || {
            for job in 0..3 {
                let result = worker * 10 + job;
                tx.send((worker, result)).expect("receiver dropped");
            }
        }));
    }
    drop(tx); // close the original sender

    let mut results: Vec<(i32, i32)> = rx.iter().collect();
    results.sort_unstable();
    println!("received {} messages: {results:?}", results.len());
    for handle in handles {
        handle.join().expect("worker panicked");
    }
}`),
              h(b("<code>Arc&lt;Mutex&lt;T&gt;&gt;</code>, <code>RwLock</code> i atomiki", "<code>Arc&lt;Mutex&lt;T&gt;&gt;</code>, <code>RwLock</code> and atomics")),
              p(b(
                "<code>Mutex&lt;T&gt;::lock()</code> zwraca <code>LockResult&lt;MutexGuard&lt;'_, T&gt;&gt;</code>. Strażnik zachowuje się jak <code>&amp;mut T</code> i zwalnia blokadę, gdy zostanie zniszczony — to RAII, nie ręczne <code>unlock</code>. Jeśli wątek spanikuje z aktywnym strażnikiem, mutex zostaje „zatruty” (poisoned) i kolejne <code>lock()</code> zwraca <code>Err(PoisonError)</code>; świadome wznowienie to <code>unwrap_or_else(|e| e.into_inner())</code>. <code>RwLock</code> pozwala wielu czytelnikom albo jednemu pisarzowi, ale nie zawsze jest szybszy od <code>Mutexa</code> i zależy od implementacji systemu. Do prostych liczników i flag służą atomiki, np. <code>AtomicUsize::fetch_add(1, Ordering::Relaxed)</code>; <code>Relaxed</code> wystarcza, gdy liczy się tylko wynik końcowy, a nie kolejność względem innych danych.",
                "<code>Mutex&lt;T&gt;::lock()</code> returns <code>LockResult&lt;MutexGuard&lt;'_, T&gt;&gt;</code>. The guard behaves like <code>&amp;mut T</code> and releases the lock when dropped — that is RAII, not a manual <code>unlock</code>. If a thread panics while holding the guard, the mutex becomes “poisoned” and later <code>lock()</code> calls return <code>Err(PoisonError)</code>; a deliberate recovery is <code>unwrap_or_else(|e| e.into_inner())</code>. <code>RwLock</code> allows many readers or one writer, but it is not always faster than a <code>Mutex</code> and depends on the OS implementation. Atomics such as <code>AtomicUsize::fetch_add(1, Ordering::Relaxed)</code> handle simple counters and flags; <code>Relaxed</code> is enough when only the final count matters, not ordering against other data."
              )),
              code("Rust", b("wspólny log, licznik atomowy i pula wątków", "a shared log, an atomic counter and a pool of threads"), `use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let log = Arc::new(Mutex::new(Vec::new()));
    let processed = Arc::new(AtomicUsize::new(0));
    let mut handles = Vec::new();

    for id in 0..4 {
        let log = Arc::clone(&log);
        let processed = Arc::clone(&processed);
        handles.push(thread::spawn(move || {
            processed.fetch_add(1, Ordering::Relaxed);
            let mut guard = log.lock().expect("mutex poisoned");
            guard.push(format!("worker {id}"));
        }));
    }

    for handle in handles {
        handle.join().expect("worker panicked");
    }
    let log = log.lock().expect("mutex poisoned");
    println!("processed = {}, log = {log:?}", processed.load(Ordering::Relaxed));
}`),
              warn(b(
                "Zakleszczenie (deadlock) zdarza się, gdy dwa wątki trzymają blokady w przeciwnej kolejności albo ten sam wątek próbuje ponownie wziąć <code>std::sync::Mutex</code>, który już posiada — standardowy mutex nie jest reentrantny. Ustal globalną kolejność blokowania, trzymaj strażnik jak najkrócej i zwalniaj go przed snem, I/O lub <code>join</code> (wystarczy domknąć zakres albo wywołać <code>drop(guard)</code>). Nie trzymaj też dwóch blokad, jeśli da się je zastąpić jedną strukturą albo kanałem. Pamiętaj, że zatruty mutex to nie wyciek, a sygnał, że wątek panikował w sekcji krytycznej.",
                "A deadlock happens when two threads hold locks in opposite order, or the same thread tries to take a <code>std::sync::Mutex</code> it already holds — the standard mutex is not reentrant. Establish a global lock order, keep guards as short as possible and release them before sleep, I/O or <code>join</code> (just end the scope or call <code>drop(guard)</code>). Do not hold two locks if one struct or a channel can replace them. Remember that a poisoned mutex is not a leak but a signal that a thread panicked inside the critical section."
              )),
              exercise(b("Pula wątków z kanałem i mutexem", "A thread pool with a channel and a mutex"), b(
                "Zbuduj w osobnym projekcie Cargo (<code>cargo new word-count</code>) pulę 4 wątków, które liczą znaki w przekazanych tekstach i odsyłają pary <code>(id, długość)</code> kanałem <code>std::sync::mpsc</code>. Drugi wariant niech dopisuje wyniki do <code>Arc&lt;Mutex&lt;HashMap&lt;usize, usize&gt;&gt;&gt;</code>. Zadbaj, aby oryginalny <code>Sender</code> został zrzucony przed zbieraniem wyników z <code>rx</code>.",
                "In a separate Cargo project (<code>cargo new word-count</code>), build a pool of 4 threads that count characters in submitted texts and send back <code>(id, length)</code> pairs over a <code>std::sync::mpsc</code> channel. The second variant appends results to <code>Arc&lt;Mutex&lt;HashMap&lt;usize, usize&gt;&gt;&gt;</code>. Make sure the original <code>Sender</code> is dropped before collecting results from <code>rx</code>."
              ),
                b("Pętla odbiorcy kończy się sama po zniknięciu wszystkich nadawców, a oba warianty dają identyczne sumy.", "The receiver loop ends by itself once all senders are gone, and both variants produce identical totals."),
                b("Strażnik <code>Mutexa</code> nie jest trzymany podczas snu ani <code>join</code>, a kolejność blokad jest ustalona.", "The <code>Mutex</code> guard is not held during sleep or <code>join</code>, and the lock order is fixed."),
                b("Kod obsługuje <code>PoisonError</code> albo świadomie wybiera <code>expect</code> z komentarzem, a przy zerze zadań program nie blokuje się.", "The code handles <code>PoisonError</code> or deliberately chooses <code>expect</code> with a comment, and with zero jobs the program does not hang.")
              )
            ])
        ]
      },
      {
        title: b("Async, Tokio i wybór narzędzia", "Async, Tokio and choosing the right tool"),
        lessons: [
          l("s8-03", b("async/await i Tokio", "async/await and Tokio"), 90, 80,
            b("Futures, stanowe maszyny, runtime Tokio i pierwsze zadania asynchroniczne.", "Futures, state machines, the Tokio runtime and your first asynchronous tasks."), [
              lead(b(
                "<code>async fn</code> nie wykonuje ciała od razu: zwraca <code>Future</code>, czyli leniwą maszynę stanów, którą dopiero wykonawca (executor) przesuwa przez punkty <code>.await</code>. Standardowa biblioteka definiuje cechę <code>Future</code> i składnię <code>async</code>/<code>.await</code>, ale nie dostarcza runtime'u ani asynchronicznego I/O. W praktyce niemal zawsze oznacza to Tokio 1.x — albo <code>async-std</code>, <code>smol</code> lub runtime wbudowany w framework.",
                "<code>async fn</code> does not run its body immediately: it returns a <code>Future</code>, a lazy state machine that an executor advances through <code>.await</code> points. The standard library defines the <code>Future</code> trait and the <code>async</code>/<code>.await</code> syntax, but provides no runtime or asynchronous I/O. In practice that almost always means Tokio 1.x — or <code>async-std</code>, <code>smol</code>, or a runtime built into a framework."
              )),
              h(b("Future, <code>.await</code> i runtime", "Futures, <code>.await</code> and the runtime")),
              p(b(
                "Funkcja <code>async fn fetch() -&gt; String</code> desugaryzuje się do funkcji zwracającej <code>impl Future&lt;Output = String&gt;</code>. <code>.await</code> wstrzymuje bieżące zadanie, oddaje wątek wykonawcy i wznawia je, gdy przyszłość jest gotowa; wolno go użyć tylko w kontekście <code>async</code>. Runtime to executor (kolejka zadań) plus reaktywne I/O (epoll, kqueue, IOCP). Domyślny <code>#[tokio::main]</code> uruchamia runtime wielowątkowy z work-stealing; wariant <code>flavor = &quot;current_thread&quot;</code> działa na jednym wątku i jest przydatny w testach oraz w embeddingu. <code>tokio::join!</code> czeka na kilka futures współbieżnie w ramach jednego zadania, a <code>tokio::spawn</code> tworzy niezależne zadanie, które runtime może wykonać na dowolnym wątku.",
                "An <code>async fn fetch() -&gt; String</code> desugars to a function returning <code>impl Future&lt;Output = String&gt;</code>. <code>.await</code> suspends the current task, yields the thread to the executor and resumes when the future is ready; it is only allowed in an <code>async</code> context. A runtime is an executor (task queue) plus reactive I/O (epoll, kqueue, IOCP). The default <code>#[tokio::main]</code> starts a multi-threaded work-stealing runtime; <code>flavor = &quot;current_thread&quot;</code> runs on a single thread and is handy in tests and embedding. <code>tokio::join!</code> waits for several futures concurrently within one task, while <code>tokio::spawn</code> creates an independent task the runtime may execute on any thread."
              )),
              code("TOML", b("zależność Tokio w Cargo.toml", "the Tokio dependency in Cargo.toml"), `[package]
name = "async-demo"
version = "0.1.0"
edition = "2021"

[dependencies]
tokio = { version = "1", features = ["rt-multi-thread", "macros", "time", "sync"] }`),
              code("Rust", b("join!, spawn i sleep", "join!, spawn and sleep"), `use std::time::Duration;

async fn fetch(name: &str, ms: u64) -> String {
    tokio::time::sleep(Duration::from_millis(ms)).await;
    format!("{name} done after {ms} ms")
}

#[tokio::main]
async fn main() {
    let (a, b) = tokio::join!(
        fetch("db", 120),
        fetch("cache", 40)
    );
    println!("{a}\n{b}");

    let handle = tokio::spawn(async {
        fetch("background", 30).await
    });
    println!("{}", handle.await.expect("task panicked"));
}`),
              p(b(
                "<code>tokio::spawn</code> wymaga futures <code>Send + 'static</code>, bo zadanie może zostać przeniesione na inny wątek i żyć dłużej niż funkcja, która je zleciła. <code>join!</code> i <code>try_join!</code> nie mają tego wymogu, bo przyszłości są wykonywane w tym samym zadaniu; <code>try_join!</code> dodatkowo kończy się pierwszym błędem. Zadania Tokio są kooperatywne: wątek przełącza się na inne zadanie tylko w punkcie <code>.await</code>, więc długa pętla CPU bez <code>.await</code> wstrzymuje wszystkie zadania na tym wątku. Do pracy blokującej (synchroniczne pliki, biblioteki C, ciężkie obliczenia) służy <code>tokio::task::spawn_blocking</code>, które przenosi domknięcie do puli wątków blokujących.",
                "<code>tokio::spawn</code> requires <code>Send + 'static</code> futures, because a task may be moved to another thread and live longer than the function that scheduled it. <code>join!</code> and <code>try_join!</code> have no such requirement because their futures run inside the same task; <code>try_join!</code> additionally stops at the first error. Tokio tasks are cooperative: the thread switches to another task only at an <code>.await</code> point, so a long CPU loop without <code>.await</code> stalls every task on that thread. Blocking work (synchronous files, C libraries, heavy computation) belongs in <code>tokio::task::spawn_blocking</code>, which moves the closure to the blocking thread pool."
              )),
              warn(b(
                "Blokowanie wątku runtime'u to najczęstszy błąd w kodzie async. <code>std::thread::sleep</code>, synchroniczne <code>std::fs</code>, blokujący klient HTTP albo ciężka pętla bez <code>.await</code> zatrzymują wątek wykonawcy i wszystkie zadania, które na nim stoją — nawet jeśli w kodzie jest setki futures. Używaj <code>tokio::time::sleep</code>, asynchronicznych klientów i <code>tokio::fs</code> (które pod spodem i tak woła <code>spawn_blocking</code>), a czyste CPU i blokujące biblioteki opakuj w <code>spawn_blocking</code>. Nie trzymaj też <code>std::sync::MutexGuard</code> przez <code>.await</code>: przyszłość przestaje być <code>Send</code> i <code>tokio::spawn</code> się nie skompiluje.",
                "Blocking the runtime thread is the most common async mistake. <code>std::thread::sleep</code>, synchronous <code>std::fs</code>, a blocking HTTP client or a heavy loop with no <code>.await</code> stops the executor thread and every task queued on it — even if the code has hundreds of futures. Use <code>tokio::time::sleep</code>, async clients and <code>tokio::fs</code> (which calls <code>spawn_blocking</code> underneath anyway), and wrap pure CPU work and blocking libraries in <code>spawn_blocking</code>. Do not hold a <code>std::sync::MutexGuard</code> across <code>.await</code> either: the future stops being <code>Send</code> and <code>tokio::spawn</code> will not compile."
              )),
              tip(b("Testy async i jeden runtime", "Async tests and one runtime"), b(
                "Do testów funkcji <code>async</code> użyj atrybutu <code>#[tokio::test]</code> (z cechą <code>macros</code> i <code>rt</code>); jeśli nie potrzebujesz wielu wątków, dodaj <code>#[tokio::test(flavor = &quot;current_thread&quot;)]</code>. W aplikacji buduj runtime raz, na przykład przez <code>#[tokio::main]</code> albo <code>tokio::runtime::Runtime::new()</code>, a nie w pętli obsługującej żądania. Kiedy wywołujesz async z kodu synchronicznego, użyj <code>Handle::current().block_on(...)</code> tylko poza wątkiem runtime'u — inaczej łatwo o panikę albo zakleszczenie.",
                "To test an <code>async</code> function use the <code>#[tokio::test]</code> attribute (with the <code>macros</code> and <code>rt</code> features); if you do not need multiple threads, add <code>#[tokio::test(flavor = &quot;current_thread&quot;)]</code>. In an application, build the runtime once, for example via <code>#[tokio::main]</code> or <code>tokio::runtime::Runtime::new()</code>, not inside a request loop. When calling async from synchronous code, use <code>Handle::current().block_on(...)</code> only outside a runtime thread — otherwise it is easy to panic or deadlock."
              )),
              exercise(b("Równoległe operacje ze sleep", "Concurrent operations with sleep"), b(
                "W projekcie Cargo (<code>cargo new async-sleep</code>) dodaj Tokio z cechami z tabeli powyżej. Napisz trzy funkcje <code>async fn job(name: &amp;str, ms: u64) -&gt; String</code>, które śpią przez <code>tokio::time::sleep</code> odpowiednio 100, 200 i 300 ms, i uruchom je przez <code>tokio::join!</code> oraz przez <code>tokio::spawn</code>. Zmierz czas całego programu (np. <code>std::time::Instant</code>) i sprawdź, że jest bliższy 300 ms niż 600 ms.",
                "In a Cargo project (<code>cargo new async-sleep</code>) add Tokio with the features from the table above. Write three functions <code>async fn job(name: &amp;str, ms: u64) -&gt; String</code> that sleep through <code>tokio::time::sleep</code> for 100, 200 and 300 ms respectively, and run them via <code>tokio::join!</code> and via <code>tokio::spawn</code>. Measure the total program time (for example with <code>std::time::Instant</code>) and check that it is closer to 300 ms than 600 ms."
              ),
                b("<code>Cargo.toml</code> zawiera <code>tokio = { version = \"1\", features = [\"rt-multi-thread\", \"macros\", \"time\"] }</code> albo równoważny zestaw cech.", "<code>Cargo.toml</code> contains <code>tokio = { version = \"1\", features = [\"rt-multi-thread\", \"macros\", \"time\"] }</code> or an equivalent feature set."),
                b("Trzy zadania śpią łącznie 600 ms, a program kończy się w ok. 300–350 ms w obu wariantach.", "The three tasks sleep 600 ms in total, yet the program finishes in about 300–350 ms in both variants."),
                b("W kodzie <code>async</code> nie ma <code>std::thread::sleep</code>, a komentarz wyjaśnia, dlaczego blokowałby runtime.", "There is no <code>std::thread::sleep</code> in the <code>async</code> code, and a comment explains why it would block the runtime.")
              )
            ]),

          l("s8-04", b("Wybór narzędzia i praktyka", "Choosing the right tool in practice"), 90, 80,
            b("Wątki czy async, <code>rayon</code>, kanały Tokio, <code>select!</code>, anulowanie i typowe pułapki.", "Threads or async, <code>rayon</code>, Tokio channels, <code>select!</code>, cancellation and common pitfalls."), [
              lead(b(
                "Nie ma jednego narzędzia do wszystkiej współbieżności. Async wygrywa przy dużej liczbie równoczesnych operacji I/O, wątki i <code>rayon</code> przy obliczeniach na CPU, a kanały przy przekazywaniu pracy między etapami. Decyzję podejmuj na podstawie profilu obciążenia i pomiarów, nie mody: kod async nie przyspiesza obliczeń, a pula wątków nie naprawi tysiąca bezczynnych połączeń.",
                "There is no single tool for all concurrency. Async wins with many concurrent I/O operations, threads and <code>rayon</code> win with CPU-bound computation, and channels win when passing work between stages. Decide based on the workload profile and measurements, not fashion: async does not speed up computation, and a thread pool will not fix a thousand idle connections."
              )),
              h(b("Kiedy co wybrać", "When to choose what")),
              list(
                b("<strong>Dużo równoczesnego I/O, mało CPU.</strong> Async i Tokio: tysiące zadań na kilku wątkach, <code>.await</code> zamiast blokady.", "<strong>Lots of concurrent I/O, little CPU.</strong> Async and Tokio: thousands of tasks on a few threads, <code>.await</code> instead of blocking."),
                b("<strong>Obliczenia na dużych kolekcjach.</strong> <code>rayon</code> z <code>par_iter()</code> albo <code>thread::scope</code> z podziałem danych; niskie narzuty, równoległość danych.", "<strong>Computation over large collections.</strong> <code>rayon</code> with <code>par_iter()</code> or <code>thread::scope</code> with data partitioning; low overhead, data parallelism."),
                b("<strong>Długie zadanie CPU w serwerze async.</strong> <code>tokio::task::spawn_blocking</code>, żeby nie wstrzymać runtime'u; jeszcze lepiej osobna pula albo proces.", "<strong>Long CPU work inside an async server.</strong> <code>tokio::task::spawn_blocking</code> so the runtime is not stalled; better still, a dedicated pool or process."),
                b("<strong>Komunikacja między etapami.</strong> Kanały: <code>std::sync::mpsc</code> w kodzie synchronicznym, <code>tokio::sync::mpsc</code> w async; ograniczona pojemność daje backpressure.", "<strong>Communication between stages.</strong> Channels: <code>std::sync::mpsc</code> in synchronous code, <code>tokio::sync::mpsc</code> in async; bounded capacity provides backpressure."),
                b("<strong>Wspólny licznik lub flagi.</strong> Atomiki; bardziej złożony stan to <code>Mutex</code>/<code>RwLock</code> albo aktor z własnym zadaniem i kanałem wiadomości.", "<strong>Shared counters or flags.</strong> Atomics; more complex state is a <code>Mutex</code>/<code>RwLock</code> or an actor with its own task and message channel.")
              ),
              code("Rust", b("select!, timeout i anulowanie futures", "select!, timeout and cancelling futures"), `use std::time::Duration;
use tokio::time::timeout;

async fn slow_job(id: u32) -> u32 {
    tokio::time::sleep(Duration::from_millis(200 * id as u64)).await;
    id * 2
}

#[tokio::main]
async fn main() {
    let fast = slow_job(1);
    tokio::pin!(fast); // pin before select! borrows it

    tokio::select! {
        result = &mut fast => println!("finished first: {result}"),
        _ = tokio::time::sleep(Duration::from_millis(120)) => println!("timeout first"),
    }

    let outcome = timeout(Duration::from_millis(50), slow_job(2)).await;
    match outcome {
        Ok(value) => println!("value = {value}"),
        Err(_) => println!("slow_job(2) timed out"),
    }
}`),
              p(b(
                "Anulowanie w async jest oparte na własności: przyszłość przerwana w punkcie <code>.await</code> jest po prostu porzucana, a jej kod sprzątający działa tylko wtedy, gdy został zapisany w <code>Drop</code>. <code>select!</code> czeka na pierwszy gotowy wariant i upuszcza pozostałe futures; domyślnie wybiera losowo, a słowo <code>biased;</code> wymusza kolejność priorytetów. <code>tokio::time::timeout</code> zwraca <code>Err(Elapsed)</code> i również upuszcza przyszłość. Do grupy zadań używaj <code>tokio::task::JoinSet</code>, które automatycznie zbiera zakończone zadania i pozwala przerwać pozostałe przez <code>abort_all()</code>. Pamiętaj, że <code>JoinHandle::abort()</code> działa asynchronicznie — anulowanie następuje przy najbliższym punkcie <code>.await</code>, a nie w trakcie wykonywania kodu synchronicznego.",
                "Cancellation in async is ownership-based: a future interrupted at an <code>.await</code> point is simply dropped, and its cleanup code runs only if it was written into <code>Drop</code>. <code>select!</code> waits for the first ready branch and drops the remaining futures; by default it picks randomly, and the <code>biased;</code> keyword forces priority order. <code>tokio::time::timeout</code> returns <code>Err(Elapsed)</code> and also drops the future. For a group of tasks use <code>tokio::task::JoinSet</code>, which collects finished tasks automatically and can abort the rest with <code>abort_all()</code>. Remember that <code>JoinHandle::abort()</code> is asynchronous — cancellation happens at the next <code>.await</code> point, not in the middle of synchronous code."
              )),
              p(b(
                "Kanały Tokio mają różne kształty: <code>tokio::sync::mpsc::channel(n)</code> to ograniczony kanał many-to-one, w którym <code>send(...).await</code> czeka, gdy bufor jest pełny; <code>oneshot</code> wysyła jedną odpowiedź (typowy wzorzec request/response razem z <code>select!</code>); <code>watch</code> trzyma najnowszą wartość i budzi wszystkich odbiorców (konfiguracja, sygnał zamknięcia); <code>broadcast</code> dostarcza każdą wiadomość do wszystkich odbiorców. Granicę między światem sync i async wyznaczają <code>spawn_blocking</code> oraz <code>block_in_place</code> (tylko na runtime wielowątkowym). <code>tokio::sync::Mutex</code> jest asynchroniczny i można go trzymać przez <code>.await</code>, ale w wielu przypadkach lepiej przeprojektować kod tak, by blokada była krótka i nie przekraczała <code>.await</code> — wtedy wystarcza szybszy <code>std::sync::Mutex</code>. Gdy funkcja <code>async</code> ma być wysyłana między wątkami, zwracaj <code>impl Future&lt;Output = T&gt; + Send</code> albo dodaj odpowiednie boundy.",
                "Tokio channels come in several shapes: <code>tokio::sync::mpsc::channel(n)</code> is a bounded many-to-one channel where <code>send(...).await</code> waits when the buffer is full; <code>oneshot</code> sends a single reply (the classic request/response pattern together with <code>select!</code>); <code>watch</code> holds the latest value and wakes all receivers (configuration, shutdown signal); <code>broadcast</code> delivers every message to every receiver. The boundary between sync and async is drawn by <code>spawn_blocking</code> and <code>block_in_place</code> (multi-thread runtime only). <code>tokio::sync::Mutex</code> is asynchronous and may be held across <code>.await</code>, but in many cases it is better to redesign the code so the lock is short and never crosses <code>.await</code> — then the faster <code>std::sync::Mutex</code> is enough. When an <code>async</code> function must be sendable between threads, return <code>impl Future&lt;Output = T&gt; + Send</code> or add the right bounds."
              )),
              code("Rust", b("rayon: równoległość danych na CPU", "rayon: data parallelism on the CPU"), `use rayon::prelude::*;

fn main() {
    let data: Vec<u64> = (1..=1_000_000).collect();

    let total: u64 = data.par_iter().map(|&n| n * n).sum();
    println!("parallel sum of squares = {total}");

    let words = vec!["alpha", "beta", "gamma", "delta"];
    let lengths: Vec<usize> = words.par_iter().map(|w| w.len()).collect();
    println!("{lengths:?}");
}`),
              warn(b(
                "Typowe pułapki produkcyjne: blokowanie wątku runtime'u (<code>std::thread::sleep</code>, synchroniczne I/O, ciężka pętla bez <code>.await</code>), trzymanie <code>std::sync::MutexGuard</code> przez <code>.await</code> (przyszłość przestaje być <code>Send</code>), nieograniczone kanały ukrywające przeciążenie, <code>rayon</code> wywołany wewnątrz zadania async (blokuje wątek wykonawcy) oraz <code>spawn</code> bez <code>.await</code> i bez <code>JoinSet</code>, przez co błędy zadań znikają. Nie wywołuj też <code>block_on</code> wewnątrz runtime'u. Wybieraj ograniczone kanały, zbieraj uchwyty zadań i mierz, zanim uznasz, że wąskie gardło jest tam, gdzie wygląda.",
                "Typical production pitfalls: blocking a runtime thread (<code>std::thread::sleep</code>, synchronous I/O, a heavy loop without <code>.await</code>), holding a <code>std::sync::MutexGuard</code> across <code>.await</code> (the future stops being <code>Send</code>), unbounded channels hiding overload, calling <code>rayon</code> inside an async task (it blocks the executor thread), and <code>spawn</code> without <code>.await</code> or a <code>JoinSet</code>, so task errors vanish. Do not call <code>block_on</code> inside a runtime either. Prefer bounded channels, collect task handles and measure before deciding where the bottleneck is."
              )),
              exercise(b("Potok: rayon, kanał Tokio i anulowanie", "A pipeline: rayon, a Tokio channel and cancellation"), b(
                "W projekcie Cargo (<code>cargo new pipeline</code>) połącz oba światy: zadanie async czyta listę identyfikatorów i wysyła je ograniczonym kanałem <code>tokio::sync::mpsc::channel(8)</code> do zadania agregującego. Obliczenia na CPU (np. suma kwadratów albo skrót danych) wykonuj przez <code>rayon</code> wywołany w <code>spawn_blocking</code>. Dodaj <code>select!</code> z limitem czasu, który anuluje wolny etap, oraz <code>JoinSet</code>, który przy zamykaniu przerywa pozostałe zadania. Uruchom <code>cargo run --release</code> i <code>cargo clippy -- -D warnings</code> lokalnie.",
                "In a Cargo project (<code>cargo new pipeline</code>) join both worlds: an async task reads a list of identifiers and sends them through a bounded <code>tokio::sync::mpsc::channel(8)</code> to an aggregating task. Run CPU work (for example a sum of squares or a data hash) with <code>rayon</code> called inside <code>spawn_blocking</code>. Add a <code>select!</code> with a deadline that cancels the slow stage, and a <code>JoinSet</code> that aborts the remaining tasks on shutdown. Run <code>cargo run --release</code> and <code>cargo clippy -- -D warnings</code> locally."
              ),
                b("Obliczenia CPU działają przez <code>rayon</code> w <code>spawn_blocking</code>, a kod async nie wywołuje <code>par_iter</code> bezpośrednio w zadaniu Tokio.", "CPU work runs through <code>rayon</code> inside <code>spawn_blocking</code>, and async code never calls <code>par_iter</code> directly inside a Tokio task."),
                b("Kanał ma ograniczoną pojemność, a producent respektuje backpressure przez <code>send(...).await</code>.", "The channel has bounded capacity and the producer respects backpressure through <code>send(...).await</code>."),
                b("<code>select!</code> z timeoutem anuluje wolny etap, a <code>JoinSet</code> kończy pozostałe zadania przy zamykaniu bez wiszących zadań.", "<code>select!</code> with a timeout cancels the slow stage, and the <code>JoinSet</code> finishes the remaining tasks on shutdown with no tasks left hanging.")
              )
            ])
        ]
      }
    ],
    project: {
      title: b("Projekt kursu: równoległy indeksator plików", "Course project: a parallel file indexer"),
      text: b(
        "Zbuduj w osobnym projekcie Cargo narzędzie CLI, które skanuje katalogi i liczy słowa oraz bajty w plikach. Skanowanie dysku wykonuj w <code>spawn_blocking</code>, liczenie w <code>rayon</code>, a wyniki wysyłaj ograniczonym kanałem <code>tokio::sync::mpsc</code> do zadania agregującego, które wypisuje podsumowanie posortowane według rozmiaru. Dodaj limit czasu i anulowanie przez <code>select!</code> oraz <code>JoinSet</code>, a błędy odczytu raportuj zamiast ukrywać. Testuj lokalnie: <code>cargo test</code>, <code>cargo clippy --all-targets -- -D warnings</code>, <code>cargo fmt --check</code>.",
        "Build a CLI tool in a separate Cargo project that scans directories and counts words and bytes in files. Do disk scanning in <code>spawn_blocking</code>, counting in <code>rayon</code>, and send results through a bounded <code>tokio::sync::mpsc</code> channel to an aggregating task that prints a summary sorted by size. Add a deadline and cancellation via <code>select!</code> and <code>JoinSet</code>, and report read errors instead of hiding them. Test locally: <code>cargo test</code>, <code>cargo clippy --all-targets -- -D warnings</code>, <code>cargo fmt --check</code>."
      ),
      checklist: [
        b("Skanowanie katalogów działa w <code>spawn_blocking</code>, a liczenie w <code>rayon</code>; runtime async nie jest blokowany.", "Directory scanning runs in <code>spawn_blocking</code> and counting in <code>rayon</code>; the async runtime is not blocked."),
        b("Wyniki płyną ograniczonym kanałem <code>tokio::sync::mpsc</code> do zadania agregującego, a producent czeka przy pełnym buforze.", "Results flow through a bounded <code>tokio::sync::mpsc</code> channel to an aggregating task, and the producer waits when the buffer is full."),
        b("<code>select!</code> z timeoutem anuluje zawieszone zadanie, a program kończy się bez wiszących zadań i z poprawnym kodem wyjścia.", "<code>select!</code> with a timeout cancels a stalled task, and the program exits with no hanging tasks and a proper exit code."),
        b("Testy, <code>cargo clippy --all-targets -- -D warnings</code> i <code>cargo fmt --check</code> przechodzą, a README opisuje limit kanału i zachowanie przy błędach odczytu.", "Tests, <code>cargo clippy --all-targets -- -D warnings</code> and <code>cargo fmt --check</code> pass, and the README describes the channel limit and read-error behaviour.")
      ]
    }
  });
})();
