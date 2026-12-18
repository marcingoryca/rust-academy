/* Validate FERRO content files. Run from rust-academy/ */
const fs = require("fs");
const path = require("path");
global.window = global;

require("./assets/js/data.js");
require("./assets/js/ref.js");
const files = fs.readdirSync("./assets/js").filter((f) => /^courses-\d\d-.*\.js$/.test(f)).sort();
for (const f of files) require("./assets/js/" + f);

const D = window.RUST_DATA;
const REF = window.RUST_REF;
const CATS = window.RUST_REF_CATS;
const errors = [];
const warn = [];
const isPair = (v) => v && typeof v === "object" && typeof v.pl === "string" && typeof v.en === "string" && v.pl.trim() && v.en.trim();

if (D.courses.length !== 10) errors.push("courses count = " + D.courses.length + " (expected 10)");
if (files.length !== 10) errors.push("course files = " + files.length);

const ids = new Set();
const lessonIds = new Set();
let totalLessons = 0;
let totalXp = 0;
const expected = ["start", "skladnia", "wlasnosc", "struktury", "kolekcje", "abstrakcja", "pamiec", "wspolbieznosc", "meta", "ninja"];
const got = D.courses.map((c) => c.id);
for (const e of expected) if (!got.includes(e)) errors.push("missing course " + e);
for (const c of D.courses) {
  if (!isPair(c.title)) errors.push(c.id + " title");
  if (!isPair(c.subtitle)) errors.push(c.id + " subtitle");
  if (!isPair(c.description)) errors.push(c.id + " description");
  if (!Array.isArray(c.outcomes) || c.outcomes.length < 3) errors.push(c.id + " outcomes=" + (c.outcomes || []).length);
  else c.outcomes.forEach((o, i) => { if (!isPair(o)) errors.push(c.id + " outcome " + i); });
  if (!Array.isArray(c.palette) || c.palette.length !== 2) errors.push(c.id + " palette");
  if (!c.motif) errors.push(c.id + " motif");
  if (!c.hours) errors.push(c.id + " hours");
  if (!c.level) errors.push(c.id + " level");
  if (!c.modules || c.modules.length !== 2) errors.push(c.id + " modules=" + (c.modules || []).length);
  if (c.lessonOrder.length !== 4) errors.push(c.id + " lessons=" + c.lessonOrder.length);
  if (!c.project) errors.push(c.id + " project missing");
  else {
    if (!isPair(c.project.title)) errors.push(c.id + " project.title");
    if (!isPair(c.project.text)) errors.push(c.id + " project.text");
    if (!Array.isArray(c.project.checklist) || c.project.checklist.length < 3) errors.push(c.id + " project.checklist");
  }
  totalLessons += c.lessonOrder.length;
  for (const l of c.lessonOrder) {
    totalXp += l.xp;
    if (ids.has(l.id)) errors.push("duplicate lesson " + l.id);
    ids.add(l.id);
    if (!isPair(l.title)) errors.push(l.id + " title");
    if (!isPair(l.summary)) errors.push(l.id + " summary");
    if (!l.minutes) errors.push(l.id + " minutes");
    if (!l.xp) errors.push(l.id + " xp");
    const types = l.blocks.map((b) => b.type);
    if (types[0] !== "lead") errors.push(l.id + " first block is " + types[0]);
    if (!types.includes("h")) errors.push(l.id + " no h");
    if (!types.includes("exercise")) errors.push(l.id + " no exercise");
    if (types[types.length - 1] !== "exercise") errors.push(l.id + " last block is " + types[types.length - 1]);
    const codes = l.blocks.filter((b) => b.type === "code");
    if (!codes.length) errors.push(l.id + " no code block");
    if (!types.some((t) => ["tip", "warn", "note"].includes(t))) warn.push(l.id + " no callout");
    if (l.blocks.length < 6) warn.push(l.id + " blocks=" + l.blocks.length);
    for (const b of l.blocks) {
      const checkText = (val, where) => {
        if (val == null) return;
        if (typeof val === "string") return;
        if (!isPair(val)) errors.push(l.id + " " + where + " not bilingual: " + JSON.stringify(val).slice(0, 80));
      };
      ["text", "title"].forEach((k) => checkText(b[k], b.type + "." + k));
      if (b.items) b.items.forEach((it, i) => checkText(it, b.type + ".items[" + i + "]"));
      if (b.checklist) {
        if (b.checklist.length < 2) errors.push(l.id + " exercise checklist<2");
        b.checklist.forEach((it, i) => checkText(it, "exercise.checklist[" + i + "]"));
      }
      if (b.type === "code") {
        if (!b.text || typeof b.text !== "string") errors.push(l.id + " code without text");
        if (!b.lang) errors.push(l.id + " code without lang");
        if (!isPair(b.label)) errors.push(l.id + " code label");
      }
      if (b.type === "quote") checkText(b.author, "quote.author");
    }
  }
}

// modules references match lessonOrder
for (const c of D.courses) {
  const inModules = [];
  c.modules.forEach((m) => {
    if (!isPair(m.title)) errors.push(c.id + " module title");
    m.lessons.forEach((l) => inModules.push(l.id));
  });
  const inOrder = c.lessonOrder.map((l) => l.id);
  if (inModules.join(",") !== inOrder.join(",")) errors.push(c.id + " modules/lessonOrder mismatch: " + inModules + " vs " + inOrder);
}

// reference
if (!Array.isArray(REF) || REF.length < 40) errors.push("REF entries=" + (REF || []).length);
if (!Array.isArray(CATS) || CATS.length < 4) errors.push("REF cats=" + (CATS || []).length);
const refIds = new Set();
const refCats = new Set(CATS.map((c) => c.id));
CATS.forEach((c) => { if (!isPair(c.label)) errors.push("cat label " + c.id); });
REF.forEach((e) => {
  if (refIds.has(e.id)) errors.push("dup ref " + e.id);
  refIds.add(e.id);
  if (!refCats.has(e.cat)) errors.push("ref " + e.id + " bad cat " + e.cat);
  if (!e.sig || !e.ret || !isPair(e.desc)) errors.push("ref " + e.id + " incomplete");
  if (e.note && !isPair(e.note)) errors.push("ref " + e.id + " note not bilingual");
  if (e.params) e.params.forEach((p) => { if (!p.name || !p.type || !isPair(p.desc)) errors.push("ref " + e.id + " param bad"); });
});
const landingPicks = ["cargo-new", "E0382", "Result", "Option", "derive", "iter"];
landingPicks.forEach((id) => { if (!refIds.has(id)) errors.push("landing teaser missing " + id); });

// achievements/paths
if (!D.paths || D.paths.length !== 2) errors.push("paths=" + (D.paths || []).length);
D.paths.forEach((p) => {
  if (!isPair(p.title) || !isPair(p.description) || !isPair(p.label)) errors.push("path " + p.id + " text");
  p.courses.forEach((cid) => { if (!got.includes(cid)) errors.push("path " + p.id + " unknown course " + cid); });
  const all = p.courses.join(",");
  if (p.id === "core" && all !== "start,skladnia,wlasnosc,struktury,kolekcje") errors.push("core path courses: " + all);
  if (p.id === "ninja" && all !== "abstrakcja,pamiec,wspolbieznosc,meta,ninja") errors.push("ninja path courses: " + all);
});
const ach = D.achievements.map((a) => a.id);
["first-step", "warm-up", "half-way", "course-clear", "two-courses", "env-setup", "ownership", "memory", "fearless", "ninja", "notes", "streak", "master"].forEach((id) => { if (!ach.includes(id)) errors.push("missing achievement " + id); });
D.achievements.forEach((a) => { if (!isPair(a.title) || !isPair(a.desc)) errors.push("ach " + a.id + " text"); });

// icons used in scripts/html
const iconsSrc = fs.readFileSync("./assets/js/icons.js", "utf8");
const iconNames = new Set([...iconsSrc.matchAll(/^\s{4}(\w+):/gm)].map((m) => m[1]));
const used = new Set();
for (const f of ["platform.js", "landing.js"]) {
  const s = fs.readFileSync("./assets/js/" + f, "utf8");
  for (const m of s.matchAll(/WI\("([^"]+)"\)/g)) used.add(m[1]);
}
for (const f of ["index.html", "platform.html"]) {
  const s = fs.readFileSync(f, "utf8");
  for (const m of s.matchAll(/data-icon="([^"]+)"/g)) used.add(m[1]);
}
for (const n of used) if (!iconNames.has(n)) errors.push("missing icon: " + n);

// script tags exist
for (const f of ["index.html", "platform.html"]) {
  const s = fs.readFileSync(f, "utf8");
  for (const m of s.matchAll(/<script src="([^"]+)"/g)) {
    if (!fs.existsSync(m[1])) errors.push(f + " script missing: " + m[1]);
  }
  for (const m of s.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)) {
    if (!fs.existsSync(m[1])) errors.push(f + " css missing: " + m[1]);
  }
}

console.log("courses:", D.courses.map((c) => c.id + "(" + c.path + "," + c.lessonOrder.length + "," + c.hours + "h)").join(" "));
console.log("lessons:", totalLessons, "| total XP:", totalXp, "| ref entries:", REF.length, "| ref cats:", CATS.length, "| achievements:", D.achievements.length);
console.log("files loaded:", files.join(", "));
console.log("icons used:", [...used].sort().join(", "));
if (warn.length) console.log("WARN:\n - " + warn.join("\n - "));
if (errors.length) {
  console.log("ERRORS (" + errors.length + "):\n - " + errors.join("\n - "));
  process.exit(1);
}
console.log("ALL CHECKS PASSED");
