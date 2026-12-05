// Run: node --experimental-strip-types --no-warnings --test tests/
// Covers src/lib/speakers.ts: voices → roles → labelled transcript, and back.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  assignRoles,
  canSwapRoles,
  labelledTranscript,
  parseLabelled,
  swapRoles,
  tokensToTurns,
} from "../src/lib/speakers.ts";

const tok = (speaker, text) => ({ speaker, text });

test("tokens of one voice join into one turn, special tokens are dropped", () => {
  const turns = tokensToTurns([
    tok("1", "Dob"), tok("1", "rý"), tok("1", " den,"), tok("1", " co"), tok("1", " vás"), tok("1", " trápí?"),
    tok("2", " Bo"), tok("2", "lí"), tok("2", " mě"), tok("2", " v"), tok("2", " krku."),
    tok("2", "<end>"),
    tok(null, " Tři dny."),
  ]);
  assert.deepEqual(turns, [
    { speaker: "1", text: "Dobrý den, co vás trápí?" },
    { speaker: "2", text: "Bolí mě v krku. Tři dny." },
  ]);
});

test("the doctor is found by what is said, not by who speaks first", () => {
  // The patient opens and even asks a question; the doctor examines and advises.
  const turns = [
    { speaker: "A", text: "Dobrý den, pane doktore, můžu dál?" },
    { speaker: "B", text: "Pojďte dál, posaďte se. Co vás trápí? Máte teploty? Užíváte nějaké léky?" },
    { speaker: "A", text: "Bolí mě v krku a mám teplotu. Beru jen paracetamol, děkuju." },
    { speaker: "B", text: "Poslechnu si vás, nádech. Doporučuji klid a kontrolu za týden." },
  ];
  assert.deepEqual(assignRoles(turns), { A: "patient", B: "doctor" });
});

test("a third voice is another person; the bigger non-doctor voice is the patient", () => {
  const turns = [
    { speaker: "1", text: "Dobrý den, pojďte dál. Co vás k nám přivádí? Máte nějaké alergie?" },
    { speaker: "2", text: "Dobrý den, paní doktorko, jdeme na preventivní prohlídku, alergie nemá, jí dobře a chodí plavat." },
    { speaker: "3", text: "Ahoj." },
    { speaker: "1", text: "Výborně, zvážíme a změříme. Kontrola za rok." },
  ];
  assert.deepEqual(assignRoles(turns), { 1: "doctor", 2: "patient", 3: "other" });
});

test("labelled transcript: one line per role change, plain text for one voice", () => {
  const turns = [
    { speaker: "1", text: "Co vás trápí?" },
    { speaker: "2", text: "Bolí mě hlava." },
    { speaker: "2", text: "Už tři dny." },
    { speaker: "1", text: "Užíváte něco?" },
  ];
  assert.equal(
    labelledTranscript(turns, { 1: "doctor", 2: "patient" }),
    "Lékař: Co vás trápí?\nPacient: Bolí mě hlava. Už tři dny.\nLékař: Užíváte něco?",
  );
  assert.equal(
    labelledTranscript([{ speaker: "1", text: "Diktuji nález." }, { speaker: "1", text: "Bez obtíží." }]),
    "Diktuji nález. Bez obtíží.",
  );
});

test("parse: labelled lines, or null for plain and partly labelled text", () => {
  assert.deepEqual(parseLabelled("Lékař: Dobrý den.\n\nPacient: Dobrý den.\nDalší osoba: Ahoj."), [
    { role: "doctor", label: "Lékař", text: "Dobrý den." },
    { role: "patient", label: "Pacient", text: "Dobrý den." },
    { role: "other", label: "Další osoba", text: "Ahoj." },
  ]);
  assert.equal(parseLabelled("Dobrý den, co vás trápí? Bolí mě v krku."), null);
  assert.equal(parseLabelled("Lékař: Dobrý den.\nbez štítku"), null);
  assert.equal(parseLabelled("   "), null);
});

test("swap: doctor and patient trade places, words and other people stay", () => {
  const text = "Lékař: Co vás trápí?\nPacient: Bolí mě hlava.\nDalší osoba: Ahoj.";
  const swapped = swapRoles(text);
  assert.equal(swapped, "Pacient: Co vás trápí?\nLékař: Bolí mě hlava.\nDalší osoba: Ahoj.");
  assert.equal(swapRoles(swapped), text);
  assert.equal(swapRoles("Lékařka: A?\nPacientka: B."), "Pacientka: A?\nLékařka: B.");
  // Plain text is never touched, even when a sentence starts like a label.
  const plain = "Pacient: udává bolest.\nTo je poznámka bez štítku.";
  assert.equal(swapRoles(plain), plain);
  assert.equal(canSwapRoles(text), true);
  assert.equal(canSwapRoles("Lékař: Diktát bez pacienta."), false);
  assert.equal(canSwapRoles("Bez štítků."), false);
});
