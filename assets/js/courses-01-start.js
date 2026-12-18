/* FERRO — kurs 01: Start: narzędzia i pierwszy program / Start: tools and first program */
(function () {
  const { b, p, h, lead, list, steps, tip, warn, note, code, exercise, l, c } = window.WD;

  c({
    id: "start",
    title: b("Start: narzędzia i pierwszy program", "Start: tools and first program"),
    subtitle: b(
      "Kompilator, IDE, rustup, cargo i pierwszy działający program — wszystko, co trzeba mieć, zanim napiszesz pierwszą linię Rusta.",
      "Compiler, IDE, rustup, cargo and your first working program — everything you need before writing the first line of Rust."
    ),
    level: "basics",
    hours: 3,
    palette: ["#c2410c", "#f59e0b"],
    motif: "terminal",
    icon: "chip",
    description: b(
      "Zaczynasz od zera: rozumiesz, czym różni się kompilator od menedżera pakietów, wybierasz edytor, instalujesz toolchain przez rustup i stawiasz pierwszy projekt z cargo. Na końcu piszesz mały konwerter jednostek i wiesz, jak czytać komunikaty kompilatora — bo one są Twoim nauczycielem.",
      "You start from zero: understand how a compiler differs from a package manager, pick an editor, install the toolchain through rustup and set up your first cargo project. At the end you write a small unit converter and know how to read compiler messages — because they are your teacher."
    ),
    outcomes: [
      b("Wiesz, do czego służy rustup, rustc, cargo i rust-analyzer.", "You know what rustup, rustc, cargo and rust-analyzer are for."),
      b("Masz zainstalowane narzędzia i skonfigurowane IDE na swoim systemie.", "You have the tools installed and your IDE configured on your system."),
      b("Tworzysz, budujesz i uruchamiasz projekt cargo bez podpowiedzi.", "You create, build and run a cargo project without hints."),
      b("Czytasz komunikaty kompilatora i wiesz, gdzie szukać wyjaśnień.", "You read compiler messages and know where to look for explanations.")
    ],
    modules: [
      {
        title: b("Narzędzia: co, po co i gdzie", "Tools: what, why and where"),
        lessons: [
          l("s1-01", b("Kompilator, toolchain i wybór IDE", "Compiler, toolchain and choosing an IDE"), 45, 50,
            b(
              "Czym są rustc, cargo i rustup, czego wymaga kompilator na Twoim systemie i które IDE wybrać na start.",
              "What rustc, cargo and rustup are, what the compiler needs on your system, and which IDE to choose first."
            ), [
              lead(b(
                "Rust to język kompilowany. Zanim uruchomisz program, kod przechodzi przez <strong>rustc</strong> — kompilator, który zamienia pliki źródłowe w plik wykonywalny albo bibliotekę. Nie ma tu interpretera ani wirtualnej maszyny: dostajesz natywny program, szybki i samodzielny.",
                "Rust is a compiled language. Before your program runs, the code goes through <strong>rustc</strong> — the compiler that turns source files into an executable or a library. There is no interpreter or virtual machine: you get a native binary, fast and self-contained."
              )),
              p(b(
                "W codziennej pracy prawie nigdy nie wywołujesz <code>rustc</code> ręcznie. Robisz to przez <strong>cargo</strong> — system budowania i menedżer pakietów w jednym. Cargo czyta plik <code>Cargo.toml</code>, pobiera zależności z crates.io, wywołuje kompilator z właściwymi flagami i uruchamia gotowy program. Jest jeszcze <strong>rustup</strong>, czyli instalator i menedżer toolchainów: to on instaluje i aktualizuje <code>rustc</code>, <code>cargo</code>, bibliotekę standardową oraz narzędzia dodatkowe.",
                "In daily work you almost never call <code>rustc</code> by hand. You go through <strong>cargo</strong> — a build system and package manager in one. Cargo reads <code>Cargo.toml</code>, fetches dependencies from crates.io, invokes the compiler with the right flags and runs the resulting program. There is also <strong>rustup</strong>, the installer and toolchain manager: it installs and updates <code>rustc</code>, <code>cargo</code>, the standard library and extra tools."
              )),
              h(b("Które IDE wybrać?", "Which IDE should you choose?")),
              p(b(
                "Rust ma znakomite wsparcie edytorów dzięki <strong>rust-analyzerowi</strong> — serwerowi języka, który podpowiada typy, dokańcza kod, pokazuje błędy na żywo i pozwala skakać do definicji. Na start liczy się wygoda, nie „najlepsze” narzędzie: wybierz jedno i zostań z nim przez kilka tygodni.",
                "Rust has excellent editor support thanks to <strong>rust-analyzer</strong> — a language server that shows types, completes code, highlights errors live and lets you jump to definitions. At the start comfort matters more than the “best” tool: pick one and stay with it for a few weeks."
              )),
              list(
                b("<strong>VS Code + rust-analyzer</strong> — darmowe, lekkie, działa wszędzie. Dodatkowo zainstaluj <em>CodeLLDB</em> (debugowanie) i <em>Even Better TOML</em> (edycja Cargo.toml). To rekomendowany start.", "<strong>VS Code + rust-analyzer</strong> — free, light and cross-platform. Also install <em>CodeLLDB</em> (debugging) and <em>Even Better TOML</em> (editing Cargo.toml). This is the recommended start."),
                b("<strong>RustRover</strong> — pełne IDE od JetBrains, darmowe dla zastosowań niekomercyjnych. Dobre, jeśli znasz już IntelliJ albo PyCharm.", "<strong>RustRover</strong> — a full JetBrains IDE, free for non-commercial use. Good if you already know IntelliJ or PyCharm."),
                b("<strong>Neovim, Helix, Zed</strong> — dla osób, które lubią klawiaturowe edytory. Wystarczy podpiąć rust-analyzer i formatowanie przez rustfmt.", "<strong>Neovim, Helix, Zed</strong> — for people who like keyboard-driven editors. Just hook up rust-analyzer and formatting through rustfmt."),
                b("<strong>Visual Studio</strong> — sensowne na Windows, jeśli już w nim pracujesz, ale w społeczności Rusta króluje VS Code i edytory terminalowe.", "<strong>Visual Studio</strong> — reasonable on Windows if you already work in it, but VS Code and terminal editors dominate the Rust community.")
              ),
              h(b("Co kompilator ma pod spodem", "What the compiler needs underneath")),
              p(b(
                "Rust kompiluje do kodu natywnego, więc potrzebuje <strong>linkera</strong> i bibliotek systemowych. Na Windowsie najpewniejsza jest ścieżka <code>msvc</code>: zainstaluj <em>Visual Studio Build Tools</em> i zaznacz obciążenie „Tworzenie aplikacji na komputer (C++)”. Na macOS wystarczy <code>xcode-select --install</code>. Na Linuksie doinstaluj kompilator C i nagłówki (<code>build-essential</code> na Debianie/Ubuntu, <code>gcc</code> i <code>glibc-devel</code> na Fedorze).",
                "Rust compiles to native code, so it needs a <strong>linker</strong> and system libraries. On Windows the safest route is the <code>msvc</code> toolchain: install <em>Visual Studio Build Tools</em> and tick “Desktop development with C++”. On macOS, <code>xcode-select --install</code> is enough. On Linux install a C compiler and headers (<code>build-essential</code> on Debian/Ubuntu, <code>gcc</code> and <code>glibc-devel</code> on Fedora)."
              )),
              code("Bash", b("sprawdź, co masz", "check what you have"), `rustup show
rustc --version --verbose
cargo --version`),
              note(b("Dlaczego „triple”?", "Why “triple”?"), b(
                "W wyniku <code>rustup show</code> zobaczysz nazwę w stylu <code>x86_64-pc-windows-msvc</code> albo <code>aarch64-apple-darwin</code>. To <em>target triple</em>: architektura procesora, producent systemu i środowisko ABI. Jeden toolchain może obsługiwać wiele targetów, ale zwykle pracujesz z jednym.",
                "In the <code>rustup show</code> output you will see a name like <code>x86_64-pc-windows-msvc</code> or <code>aarch64-apple-darwin</code>. That is a <em>target triple</em>: CPU architecture, system vendor and ABI environment. One toolchain can support several targets, but you normally work with one."
              )),
              tip(b("Trzymaj się stable", "Stick to stable"), b(
                "Na początku używaj kanału <code>stable</code>. Wersje <code>nightly</code> mają eksperymentalne funkcje, które zmieniają się z tygodnia na tydzień — nie są potrzebne, dopóki nie wiesz dokładnie, po co je bierzesz.",
                "Use the <code>stable</code> channel at first. <code>nightly</code> builds carry experimental features that change weekly — you do not need them until you know exactly why you want them."
              )),
              warn(b(
                "Nie instaluj samego <code>rustc</code> z menedżera pakietów systemowych (apt, brew, choco), jeśli możesz użyć rustup. Systemowe pakiety bywają stare, a ich ścieżki kolidują z rustupem — potem trudno zrozumieć, który kompilator naprawdę się uruchamia.",
                "Do not install bare <code>rustc</code> from your OS package manager (apt, brew, choco) when you can use rustup. System packages are often old and their paths clash with rustup — then it is hard to tell which compiler actually runs."
              )),
              exercise(b("Plac budowy", "Prepare the building site"), b(
                "Zanim cokolwiek zainstalujesz, zaplanuj środowisko: sprawdź, czy masz linker dla swojego systemu, wybierz edytor i przygotuj terminal w katalogu, w którym będziesz trzymać projekty (np. <code>~/dev/rust</code>).",
                "Before installing anything, plan your environment: check that you have a linker for your system, pick an editor and prepare a terminal in the folder where you will keep projects (e.g. <code>~/dev/rust</code>)."
              ),
                b("Wiem, jaki linker i target triple pasuje do mojego systemu.", "I know which linker and target triple fit my system."),
                b("Mam wybrany edytor i wiem, jak zainstalować w nim rust-analyzer.", "I have chosen an editor and know how to install rust-analyzer in it."),
                b("Mam katalog roboczy na projekty Rusta.", "I have a working folder for Rust projects."))
            ]),

          l("s1-02", b("Instalacja i pierwszy projekt cargo", "Installation and your first cargo project"), 50, 50,
            b(
              "Instalujesz toolchain przez rustup, tworzysz projekt poleceniem cargo new i uruchamiasz swój pierwszy program.",
              "You install the toolchain through rustup, create a project with cargo new and run your first program."
            ), [
              lead(b(
                "Instalacja Rusta to jedno polecenie. <strong>rustup</strong> pobiera aktualny toolchain <code>stable</code>, dodaje katalog <code>~/.cargo/bin</code> do ścieżki i od tej pory zarządza wersjami. Nie ściągasz kompilatora „ręcznie” ze strony — rustup robi to za Ciebie i pilnuje aktualizacji.",
                "Installing Rust is one command. <strong>rustup</strong> downloads the current <code>stable</code> toolchain, adds <code>~/.cargo/bin</code> to your path and manages versions from then on. You do not download the compiler “by hand” from a website — rustup does it for you and keeps it updated."
              )),
              steps(
                b("<strong>Windows:</strong> pobierz <code>rustup-init.exe</code> ze strony rustup.rs i uruchom go w PowerShell. Jeśli masz już Build Tools, wybierz domyślną instalację (<code>x86_64-pc-windows-msvc</code>).", "<strong>Windows:</strong> download <code>rustup-init.exe</code> from rustup.rs and run it in PowerShell. If you already have Build Tools, accept the default install (<code>x86_64-pc-windows-msvc</code>)."),
                b("<strong>macOS i Linux:</strong> wklej do terminala <code>curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh</code> i wybierz opcję 1 (domyślną).", "<strong>macOS and Linux:</strong> paste <code>curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh</code> into the terminal and choose option 1 (default)."),
                b("Zamknij i otwórz terminal ponownie. Sprawdź: <code>rustc --version</code> oraz <code>cargo --version</code>.", "Close and reopen the terminal. Check: <code>rustc --version</code> and <code>cargo --version</code>."),
                b("Upewnij się, że masz narzędzia dodatkowe: <code>rustup component add rustfmt clippy rust-analyzer</code> (zwykle są instalowane od razu).", "Make sure you have the extra tools: <code>rustup component add rustfmt clippy rust-analyzer</code> (usually installed already)."),
                b("Utwórz i uruchom pierwszy projekt: <code>cargo new hello_rust</code>, potem <code>cd hello_rust</code> i <code>cargo run</code>.", "Create and run your first project: <code>cargo new hello_rust</code>, then <code>cd hello_rust</code> and <code>cargo run</code>.")
              ),
              code("Bash", b("pierwsze polecenia", "first commands"), `cargo new hello_rust
cd hello_rust
cargo run`),
              h(b("Co tworzy cargo new", "What cargo new creates")),
              p(b(
                "Cargo utworzyło katalog z dwoma plikami, które warto znać od pierwszego dnia: <code>Cargo.toml</code> (manifest projektu: nazwa, wersja, edycja, zależności) oraz <code>src/main.rs</code> (punkt wejścia programu). Przy okazji zainicjowało repozytorium git, jeśli git jest zainstalowany. Katalog <code>target/</code> pojawi się dopiero po pierwszej kompilacji — tam trafiają pliki pośrednie i gotowy program.",
                "Cargo created a folder with two files worth knowing from day one: <code>Cargo.toml</code> (the project manifest: name, version, edition, dependencies) and <code>src/main.rs</code> (the program entry point). It also initialised a git repository if git is installed. The <code>target/</code> folder appears only after the first build — build artefacts and the final binary go there."
              )),
              code("Rust", b("src/main.rs po utworzeniu", "src/main.rs out of the box"), `fn main() {
    println!("Hello, world!");
}`),
              p(b(
                "Zwróć uwagę na wykrzyknik w <code>println!</code>. To <strong>makro</strong>, nie zwykła funkcja — makra mogą przyjmować zmienną liczbę argumentów i sprawdzać format w czasie kompilacji. <code>fn main()</code> to funkcja startowa: każdy program wykonywalny musi ją mieć. Nawiasy klamrowe wyznaczają blok, a średnik kończy instrukcję.",
                "Note the exclamation mark in <code>println!</code>. It is a <strong>macro</strong>, not a plain function — macros can take a variable number of arguments and check the format string at compile time. <code>fn main()</code> is the entry function: every executable program must have one. Curly braces delimit a block and the semicolon ends a statement."
              )),
              tip(b("Przydatne warianty cargo new", "Useful cargo new variants"), b(
                "<code>cargo new --lib nazwa</code> tworzy bibliotekę (<code>src/lib.rs</code>) zamiast programu, a <code>cargo new --vcs none nazwa</code> pomija inicjalizację gita. Nazwy pakietów pisz małymi literami z podkreśleniami, np. <code>unit_converter</code>.",
                "<code>cargo new --lib name</code> creates a library (<code>src/lib.rs</code>) instead of a binary, and <code>cargo new --vcs none name</code> skips git initialisation. Write package names in lowercase with underscores, e.g. <code>unit_converter</code>."
              )),
              warn(b(
                "Uruchamiaj <code>cargo run</code> w katalogu projektu (tam, gdzie leży <code>Cargo.toml</code>), a nie w katalogu domowym. Jeśli cargo nie widzi manifestu, znaczy to, że jesteś w złym miejscu — nie że projekt się zepsuł.",
                "Run <code>cargo run</code> inside the project folder (where <code>Cargo.toml</code> lives), not in your home directory. If cargo cannot find a manifest, you are in the wrong place — the project is not broken."
              )),
              exercise(b("Pierwsza modyfikacja", "First modification"), b(
                "W projekcie <code>hello_rust</code> zmień program tak, aby wypisywał Twoje imię, ulubioną liczbę i zdanie o tym, dlaczego uczysz się Rusta. Uruchom go ponownie i zaobserwuj w terminalu, co robi cargo.",
                "In the <code>hello_rust</code> project, change the program so it prints your name, your favourite number and a sentence about why you are learning Rust. Run it again and observe what cargo does in the terminal."
              ),
                b("Program wypisuje trzy informacje w osobnych liniach.", "The program prints three pieces of information on separate lines."),
                b("Uruchomiłem/am program przez cargo run co najmniej dwa razy.", "I ran the program through cargo run at least twice."),
                b("Wiem, w którym pliku jest kod, a w którym manifest.", "I know which file holds the code and which one is the manifest."))
            ])
        ]
      },
      {
        title: b("Cargo na co dzień", "Cargo in daily use"),
        lessons: [
          l("s1-03", b("Cargo: build, check, run i jakość kodu", "Cargo: build, check, run and code quality"), 55, 60,
            b(
              "Pięć poleceń cargo, które wystarczą na 90% pracy, oraz dodatki: zależności, rustfmt, clippy i profile kompilacji.",
              "Five cargo commands that cover 90% of daily work, plus extras: dependencies, rustfmt, clippy and build profiles."
            ), [
              lead(b(
                "Cargo jest Twoim codziennym narzędziem: buduje projekt, uruchamia program, pobiera biblioteki, odpala testy i pilnuje formatowania. Warto od początku rozumieć różnicę między <code>check</code>, <code>build</code> i <code>run</code> — oszczędza to mnóstwo czasu.",
                "Cargo is your daily driver: it builds the project, runs the program, fetches libraries, launches tests and enforces formatting. Understand the difference between <code>check</code>, <code>build</code> and <code>run</code> early — it saves a lot of time."
              )),
              list(
                b("<strong>cargo check</strong> — sprawdza typy i reguły języka, ale nie produkuje pliku wykonywalnego. Najszybsza pętla zwrotna; używaj po każdej drobnej zmianie.", "<strong>cargo check</strong> — type-checks and enforces language rules without producing a binary. The fastest feedback loop; use it after every small change."),
                b("<strong>cargo build</strong> — kompiluje projekt w wersji debug do <code>target/debug/</code>. Wolniejsze niż check, potrzebne, gdy chcesz mieć plik wykonywalny.", "<strong>cargo build</strong> — compiles the project in debug mode into <code>target/debug/</code>. Slower than check, needed when you want an executable file."),
                b("<strong>cargo run</strong> — buduje (jeśli trzeba) i od razu uruchamia program. Większość czasu spędzisz właśnie tutaj.", "<strong>cargo run</strong> — builds if needed and immediately runs the program. You will spend most of your time here."),
                b("<strong>cargo test</strong> — kompiluje i uruchamia testy. Napiszesz je później, ale polecenie warto znać od dziś.", "<strong>cargo test</strong> — compiles and runs tests. You will write them later, but know the command today."),
                b("<strong>cargo fmt</strong> i <strong>cargo clippy</strong> — formatują kod i szukają typowych błędów oraz nieidiomatycznych konstrukcji. Traktuj clippy jak drugiego, cierpliwego recenzenta.", "<strong>cargo fmt</strong> and <strong>cargo clippy</strong> — format code and look for common mistakes and unidiomatic constructs. Treat clippy as a second, patient reviewer.")
              ),
              code("Bash", b("zestaw codzienny", "daily toolkit"), `cargo check
cargo run
cargo build --release

cargo fmt
cargo fmt --check
cargo clippy
cargo clippy -- -D warnings

cargo test
cargo doc --open
cargo clean`),
              h(b("Zależności i manifest", "Dependencies and the manifest")),
              p(b(
                "Biblioteki w Rust nazywają się <strong>crates</strong> i są publikowane na crates.io. Dodajesz je poleceniem <code>cargo add</code>, które dopisuje wersję do <code>Cargo.toml</code> i od razu pobiera pakiet przy następnej kompilacji. Plik <code>Cargo.lock</code> zapisuje dokładne wersje użytych zależności — w programach (binarkach) warto go commitować, żeby każda maszyna budowała to samo.",
                "Rust libraries are called <strong>crates</strong> and are published on crates.io. You add them with <code>cargo add</code>, which writes the version into <code>Cargo.toml</code> and fetches the package on the next build. <code>Cargo.lock</code> records the exact versions used — commit it for binaries so every machine builds the same thing."
              )),
              code("TOML", b("Cargo.toml z zależnością", "Cargo.toml with a dependency"), `[package]
name = "hello_rust"
version = "0.1.0"
edition = "2024"

[dependencies]
serde = { version = "1", features = ["derive"] }

[profile.release]
opt-level = 3
lto = "thin"`),
              p(b(
                "Zwróć uwagę na <code>edition = \"2024\"</code>. Edycja to zestaw zasad języka zamrożonych w czasie: nowsze edycje mogą zmieniać drobne szczegóły składni, ale kompilator nadal rozumie starsze. Nowe projekty zakładane aktualnym cargo dostają edycję 2024; jeśli spotkasz w sieci kod z 2021, zwykle zadziała bez zmian.",
                "Note <code>edition = \"2024\"</code>. An edition is a frozen set of language rules: newer editions may change small syntax details, but the compiler still understands older ones. New projects created by a current cargo get edition 2024; code from 2021 you find online usually works unchanged."
              )),
              steps(
                b("Dodaj zależność: <code>cargo add serde --features derive</code> (albo <code>cargo add rand</code>).", "Add a dependency: <code>cargo add serde --features derive</code> (or <code>cargo add rand</code>)."),
                b("Zajrzyj do <code>Cargo.toml</code> i zobacz, jak cargo zapisało wersję.", "Open <code>Cargo.toml</code> and see how cargo recorded the version."),
                b("Uruchom <code>cargo build</code> i poobserwuj pobieranie oraz kompilację zależności.", "Run <code>cargo build</code> and watch the dependencies being downloaded and compiled."),
                b("Uruchom <code>cargo clippy -- -D warnings</code> i popraw wszystko, co zgłosi (albo zrozum, dlaczego ostrzega).", "Run <code>cargo clippy -- -D warnings</code> and fix everything it reports (or understand why it warns).")
              ),
              tip(b("Debug czy release?", "Debug or release?"), b(
                "Domyślny profil <code>dev</code> włącza sprawdzenia w czasie działania (np. przepełnienie liczb) i nie optymalizuje kodu — dzięki temu kompilacja jest szybka, a błędy łatwiej złapać. <code>--release</code> włącza optymalizacje i wyłącza część sprawdzeń: używaj go do mierzenia wydajności i wydawania programu.",
                "The default <code>dev</code> profile enables runtime checks (e.g. integer overflow) and skips optimisation — builds are fast and bugs easier to catch. <code>--release</code> enables optimisations and disables some checks: use it for benchmarking and shipping."
              )),
              warn(b(
                "Katalog <code>target/</code> rośnie błyskawicznie — potrafi zająć wiele gigabajtów. Nie commituj go do repozytorium (cargo dopisuje go do <code>.gitignore</code>) i czyść z głową poleceniem <code>cargo clean</code>. Nie usuwaj ręcznie plików w środku, bo cargo straci spójny stan i po prostu skompiluje wszystko od nowa.",
                "The <code>target/</code> folder grows quickly — easily several gigabytes. Do not commit it (cargo adds it to <code>.gitignore</code>) and clean it deliberately with <code>cargo clean</code>. Do not delete files inside by hand; cargo loses consistent state and simply rebuilds everything."
              )),
              exercise(b("Higiena projektu", "Project hygiene"), b(
                "W projekcie <code>hello_rust</code> dodaj zależność <code>serde</code> z funkcją <code>derive</code>, a potem uruchom kolejno: <code>cargo check</code>, <code>cargo clippy -- -D warnings</code>, <code>cargo fmt --check</code> i <code>cargo build --release</code>. Zapisz w notatce, czym różni się czas i wynik każdego polecenia.",
                "In the <code>hello_rust</code> project add the <code>serde</code> dependency with the <code>derive</code> feature, then run in turn: <code>cargo check</code>, <code>cargo clippy -- -D warnings</code>, <code>cargo fmt --check</code> and <code>cargo build --release</code>. Note how the time and output of each command differ."
              ),
                b("Cargo.toml zawiera zależność serde z funkcją derive.", "Cargo.toml contains the serde dependency with the derive feature."),
                b("Wszystkie cztery polecenia zakończyły się sukcesem.", "All four commands finished successfully."),
                b("Wiem, gdzie trafia plik wykonywalny wersji release.", "I know where the release executable ends up."))
            ]),

          l("s1-04", b("Pierwszy prawdziwy program i czytanie błędów", "A first real program and reading errors"), 60, 70,
            b(
              "Piszesz mały konwerter temperatur z argumentów wiersza poleceń i uczysz się czytać komunikaty kompilatora ze zrozumieniem.",
              "You write a small temperature converter driven by command-line arguments and learn to read compiler messages with understanding."
            ), [
              lead(b(
                "Wiesz już, jak uruchomić program. Czas napisać coś, co robi użyteczną rzecz: przyjmuje argument z wiersza poleceń, przelicza temperaturę i wypisuje wynik. Po drodze zobaczysz, jak Rust traktuje dane wejściowe i jak wygląda pomoc kompilatora, gdy coś pójdzie nie tak.",
                "You already know how to run a program. Time to write something useful: it takes an argument from the command line, converts a temperature and prints the result. Along the way you will see how Rust treats input and what the compiler's help looks like when something goes wrong."
              )),
              code("Rust", b("src/main.rs — konwerter temperatur", "src/main.rs — temperature converter"), `use std::env;

fn main() {
    let args: Vec<String> = env::args().collect();

    if args.len() != 2 {
        eprintln!("Usage: {} <temperature_in_celsius>", args[0]);
        std::process::exit(1);
    }

    let celsius: f64 = match args[1].parse() {
        Ok(value) => value,
        Err(_) => {
            eprintln!("'{}' is not a number", args[1]);
            std::process::exit(1);
        }
    };

    let fahrenheit = celsius * 9.0 / 5.0 + 32.0;
    println!("{celsius:.1} C = {fahrenheit:.1} F");
}`),
              code("Bash", b("uruchomienie z argumentem", "running with an argument"), `cargo run -- 21.5
cargo run -- abc`),
              p(b(
                "Zauważ dwie rzeczy. Po pierwsze: <code>--</code> oddziela argumenty cargo od argumentów Twojego programu — bez niego cargo próbowałby interpretować <code>21.5</code> jako swoją flagę. Po drugie: <code>args[1].parse()</code> zwraca <code>Result</code>, czyli wartość, która może być sukcesem (<code>Ok</code>) albo błędem (<code>Err</code>). Zamiast zgadywać, obsługujesz oba przypadki jawnie — ten nawyk zostanie z Tobą przez całą naukę Rusta.",
                "Notice two things. First: <code>--</code> separates cargo arguments from your program's arguments — without it cargo would try to interpret <code>21.5</code> as its own flag. Second: <code>args[1].parse()</code> returns a <code>Result</code>, a value that is either a success (<code>Ok</code>) or an error (<code>Err</code>). Instead of guessing, you handle both cases explicitly — that habit will stay with you throughout Rust."
              )),
              h(b("Jak czytać komunikat błędu", "How to read a compiler error")),
              p(b(
                "Kompilator Rusta jest rozmowny i to dobra wiadomość. Komunikat zawiera kod błędu (np. <code>E0308</code>), wskazanie pliku i linii, podkreślenie fragmentu kodu (span), wyjaśnienie <em>expected / found</em> oraz często gotową podpowiedź. Możesz poprosić o pełne wyjaśnienie: <code>rustc --explain E0308</code> albo <code>cargo check --explain E0308</code>.",
                "The Rust compiler is talkative, and that is good news. A message contains an error code (e.g. <code>E0308</code>), the file and line, an underline of the code in question (a span), an <em>expected / found</em> explanation and often a ready-made suggestion. You can ask for the long explanation: <code>rustc --explain E0308</code> or <code>cargo check --explain E0308</code>."
              )),
              steps(
                b("Przeczytaj pierwszą linię: kod błędu i jego krótki opis.", "Read the first line: the error code and its short description."),
                b("Spójrz na <code>--&gt;</code>, żeby znaleźć plik, linię i kolumnę.", "Look at <code>--&gt;</code> to find the file, line and column."),
                b("Porównaj to, czego kompilator oczekiwał (<em>expected</em>), z tym, co dostał (<em>found</em>).", "Compare what the compiler expected with what it found."),
                b("Przeczytaj sekcję <em>help</em> — często zawiera gotową poprawkę.", "Read the <em>help</em> section — it often contains the exact fix."),
                b("Jeśli kod błędu nic Ci nie mówi, uruchom <code>rustc --explain KOD</code>.", "If the code means nothing to you, run <code>rustc --explain CODE</code>.")
              ),
              note(b("Kompilator to nauczyciel", "The compiler is a teacher"), b(
                "W innych językach błąd typu wychodzi dopiero w czasie działania. Tutaj widzisz go przed uruchomieniem programu, z dokładnym miejscem i często propozycją naprawy. Zamiast walczyć z komunikatami, czytaj je jak recenzję kodu — im lepiej je rozumiesz, tym szybciej rośniesz.",
                "In many languages type errors only surface at runtime. Here you see them before the program runs, with an exact location and often a proposed fix. Instead of fighting the messages, read them like a code review — the better you understand them, the faster you grow."
              )),
              tip(b("Wypróbuj błąd celowo", "Trigger an error on purpose"), b(
                "Usuń średnik albo przypisz tekst do <code>celsius</code> i uruchom <code>cargo check</code>. Przeczytaj cały komunikat, znajdź kod błędu i wyjaśnij go sobie na głos. Świadome prowokowanie błędów to najszybszy sposób nauki komunikatów.",
                "Remove a semicolon or assign a string to <code>celsius</code> and run <code>cargo check</code>. Read the whole message, find the error code and explain it out loud. Deliberately provoking errors is the fastest way to learn the messages."
              )),
              warn(b(
                "Nie naprawiaj błędów po omacku. Dokładanie <code>.clone()</code>, <code>.unwrap()</code> albo <code>mut</code> w losowych miejscach tylko po to, żeby kompilator przestał krzyczeć, to najkrótsza droga do kodu, którego nie rozumiesz. Przeczytaj, czego chce kompilator, i popraw przyczynę.",
                "Do not fix errors blindly. Sprinkling <code>.clone()</code>, <code>.unwrap()</code> or <code>mut</code> at random just to silence the compiler is the shortest path to code you do not understand. Read what the compiler wants and fix the cause."
              )),
              exercise(b("Rozbuduj konwerter", "Extend the converter"), b(
                "Dodaj do programu konwersję w drugą stronę: jeśli użytkownik poda liczbę z literą <code>F</code> na końcu (np. <code>cargo run -- 70F</code>), potraktuj ją jako Fahrenheity i przelicz na Celsjusze. W przeciwnym razie działaj jak dotychczas. Uruchom <code>cargo fmt</code> i <code>cargo clippy</code> po zakończeniu.",
                "Add the reverse conversion: if the user passes a number ending with <code>F</code> (e.g. <code>cargo run -- 70F</code>), treat it as Fahrenheit and convert to Celsius. Otherwise behave as before. Run <code>cargo fmt</code> and <code>cargo clippy</code> when done."
              ),
                b("Program poprawnie obsługuje oba kierunki konwersji.", "The program handles both conversion directions correctly."),
                b("Błędne dane wejściowe kończą się czytelnym komunikatem, a nie paniką.", "Invalid input ends with a readable message, not a panic."),
                b("Kod przechodzi cargo fmt --check oraz cargo clippy bez ostrzeżeń.", "The code passes cargo fmt --check and cargo clippy without warnings."))
            ])
        ]
      }
    ],
    project: {
      title: b("Projekt kursu: konwerter jednostek CLI", "Course project: unit converter CLI"),
      text: b(
        "Zbuduj od zera program <code>unit_converter</code>, który przyjmuje wartość i jednostkę, a zwraca przeliczenia w kilku systemach (Celsjusz/Fahrenheit/Kelvin, kilometry/mile, kilogramy/funty). Projekt ma być gotowy do uruchomienia przez <code>cargo run -- ...</code>, sformatowany i czysty według clippy.",
        "Build a <code>unit_converter</code> program from scratch that takes a value and a unit and returns conversions across several systems (Celsius/Fahrenheit/Kelvin, kilometres/miles, kilograms/pounds). It must run via <code>cargo run -- ...</code>, formatted and clippy-clean."
      ),
      checklist: [
        b("Projekt utworzony przez cargo new, z sensowną nazwą pakietu.", "Project created with cargo new, with a sensible package name."),
        b("Obsługuje co najmniej trzy rodziny jednostek i oba kierunki przeliczeń.", "Supports at least three unit families and both conversion directions."),
        b("Błędne argumenty dają czytelny komunikat i niezerowy kod wyjścia.", "Invalid arguments produce a readable message and a non-zero exit code."),
        b("cargo fmt, cargo clippy -- -D warnings oraz cargo build --release przechodzą bez błędów.", "cargo fmt, cargo clippy -- -D warnings and cargo build --release pass cleanly.")
      ]
    }
  });
})();
