/* ============================================================
   FERRO — dane platformy (Rust) / platform data (Rust)
   Każdy tekst jest parą { pl, en }. / Every string is a { pl, en } pair.
   ============================================================ */
window.RUST_DATA = {
  paths: [
    {
      id: "core",
      label: { pl: "Ścieżka 01", en: "Path 01" },
      title: { pl: "Rust — fundamenty", en: "Rust — foundations" },
      accent: "rust",
      description: {
        pl: "Od instalacji narzędzi i pierwszego programu po własność, struktury, kolekcje i iteratory. Wszystko, czego potrzebujesz, żeby pisać samodzielne, bezpieczne programy w Rust i rozumieć komunikaty kompilatora.",
        en: "From installing the toolchain and your first program to ownership, structs, collections and iterators. Everything you need to write independent, safe Rust programs and understand compiler messages."
      },
      courses: ["start", "skladnia", "wlasnosc", "struktury", "kolekcje"]
    },
    {
      id: "ninja",
      label: { pl: "Ścieżka 02", en: "Path 02" },
      title: { pl: "Rust — poziom ninja", en: "Rust — ninja level" },
      accent: "night",
      description: {
        pl: "Generyki i traity, inteligentne wskaźniki, współbieżność i async, makra, unsafe, FFI oraz architektura i wydajność. Materiał dla osób, które chcą pisać produkcyjny Rust, a nie tylko „coś, co się kompiluje”.",
        en: "Generics and traits, smart pointers, concurrency and async, macros, unsafe, FFI, architecture and performance. For people who want production-grade Rust, not just code that compiles."
      },
      courses: ["abstrakcja", "pamiec", "wspolbieznosc", "meta", "ninja"]
    }
  ],
  courses: [],
  achievements: [
    { id: "first-step", title: { pl: "Pierwszy krok", en: "First step" }, desc: { pl: "Ukończ swoją pierwszą lekcję.", en: "Complete your first lesson." }, icon: "spark" },
    { id: "warm-up", title: { pl: "Rozgrzewka", en: "Warm-up" }, desc: { pl: "Ukończ 5 lekcji.", en: "Complete 5 lessons." }, icon: "zap" },
    { id: "half-way", title: { pl: "Połowa drogi", en: "Halfway" }, desc: { pl: "Ukończ 15 lekcji.", en: "Complete 15 lessons." }, icon: "target" },
    { id: "course-clear", title: { pl: "Zaliczone", en: "Course clear" }, desc: { pl: "Ukończ cały dowolny kurs.", en: "Complete any full course." }, icon: "award" },
    { id: "two-courses", title: { pl: "Kolekcjoner", en: "Collector" }, desc: { pl: "Ukończ dwa kursy.", en: "Complete two courses." }, icon: "layers" },
    { id: "env-setup", title: { pl: "Środowisko gotowe", en: "Toolchain ready" }, desc: { pl: "Ukończ kurs „Start: narzędzia i pierwszy program”.", en: "Finish the “Start: tools and first program” course." }, icon: "chip" },
    { id: "ownership", title: { pl: "Władca własności", en: "Ownership master" }, desc: { pl: "Ukończ kurs o własności i pożyczaniu.", en: "Finish the ownership and borrowing course." }, icon: "layers" },
    { id: "memory", title: { pl: "Inżynier pamięci", en: "Memory engineer" }, desc: { pl: "Ukończ kurs o inteligentnych wskaźnikach.", en: "Finish the smart pointers course." }, icon: "cube" },
    { id: "fearless", title: { pl: "Bez strachu", en: "Fearless" }, desc: { pl: "Ukończ kurs o współbieżności i async.", en: "Finish the concurrency and async course." }, icon: "zap" },
    { id: "ninja", title: { pl: "Rust Ninja", en: "Rust Ninja" }, desc: { pl: "Ukończ kurs „Rust Ninja”.", en: "Finish the “Rust Ninja” course." }, icon: "trophy" },
    { id: "notes", title: { pl: "Notatnik", en: "Notebook" }, desc: { pl: "Zapisz notatki do 5 lekcji.", en: "Save notes for 5 lessons." }, icon: "penTool" },
    { id: "streak", title: { pl: "Rytm", en: "Rhythm" }, desc: { pl: "Ucz się 3 dni z rzędu.", en: "Study 3 days in a row." }, icon: "flame" },
    { id: "master", title: { pl: "Mistrz Rusta", en: "Rust master" }, desc: { pl: "Ukończ wszystkie lekcje na platformie.", en: "Complete every lesson on the platform." }, icon: "star" }
  ]
};

(function () {
  const D = window.RUST_DATA;

  /* b(pl, en) — jeden tekst w dwóch językach */
  const b = (pl, en) => ({ pl, en });

  /* Przyjmuje gotową parę {pl,en} albo dwa osobne teksty. */
  const pair = (pl, en) => (
    pl && typeof pl === "object" && typeof pl.pl === "string" && typeof pl.en === "string"
      ? pl
      : b(pl, en)
  );

  const p = (pl, en) => ({ type: "p", text: pair(pl, en) });
  const h = (pl, en) => ({ type: "h", text: pair(pl, en) });
  const lead = (pl, en) => ({ type: "lead", text: pair(pl, en) });
  const list = (...items) => ({ type: "list", items });
  const steps = (...items) => ({ type: "steps", items });
  const tip = (title, text) => ({ type: "tip", title: pair(title), text: pair(text) });
  const warn = (text) => ({ type: "warn", text: pair(text) });
  const note = (title, text) => ({ type: "note", title: pair(title), text: pair(text) });
  const quote = (text, author) => ({ type: "quote", text: pair(text), author });
  const code = (lang, label, text) => ({ type: "code", lang, label: pair(label), text });
  const exercise = (title, text, ...checklist) => ({
    type: "exercise",
    title: pair(title),
    text: pair(text),
    checklist: checklist.map((c) => pair(c))
  });

  /* l(id, title, minutes, xp, summary, blocks) */
  const l = (id, title, minutes, xp, summary, blocks) => ({ id, title, minutes, xp, summary, blocks });

  const c = (course) => {
    course.lessonOrder = [];
    D.paths.forEach((path) => { if (path.courses.indexOf(course.id) !== -1) course.path = path.id; });
    course.modules.forEach((m) => m.lessons.forEach((lesson) => course.lessonOrder.push(lesson)));
    D.courses.push(course);
  };

  const plPlural = (n, one, few, many) => {
    const abs = Math.abs(n);
    if (abs === 1) return one;
    const mod10 = abs % 10;
    const mod100 = abs % 100;
    if (mod10 >= 2 && mod10 <= 4 && !(mod100 >= 12 && mod100 <= 14)) return few;
    return many;
  };

  const lang = () => (window.RUST_LANG === "en" ? "en" : "pl");

  const lessonsLabel = (n, lg) => {
    const l2 = lg || lang();
    if (l2 === "en") return n + (n === 1 ? " lesson" : " lessons");
    return n + " " + plPlural(n, "lekcja", "lekcje", "lekcji");
  };
  const coursesLabel = (n, lg) => {
    const l2 = lg || lang();
    if (l2 === "en") return n + (n === 1 ? " course" : " courses");
    return n + " " + plPlural(n, "kurs", "kursy", "kursów");
  };

  window.WD = {
    b, p, h, lead, list, steps, tip, warn, note, quote, code, exercise, l, c,
    plPlural, lessonsLabel, coursesLabel
  };
})();
