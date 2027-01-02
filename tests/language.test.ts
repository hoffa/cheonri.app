import { formats, localized } from "../locales/format.ts";
import { village } from "../content/village.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { chooseLanguage } from "../locales/index.ts";

await test("prefer the saved language, then supported browser languages, then English", () => {
  assert.equal(chooseLanguage("en", ["ko-KR"]), "en");
  assert.equal(chooseLanguage("old", ["fr", "ko-KR"]), "ko");
  assert.equal(chooseLanguage(null, ["KO"]), "ko");
  assert.equal(chooseLanguage("constructor", ["fr"]), "en");
});

await test("coin amounts agree across the journal and trade offers", () => {
  assert.equal(formats.en.coins(0), "0 coins");
  assert.equal(formats.en.coins(1), "1 coin");
  assert.equal(formats.en.coins(2), "2 coins");
  assert.equal(formats.en.sell(1), "Sell for 1 coin");
  assert.equal(formats.en.buy("Tea", 1), "Buy Tea · 1 coin");
  assert.equal(formats.ko.buy("보리차", 1), "보리차 사기 · 1문");
  assert.equal(formats.ko.sell(2), "2문에 팔기");
});

await test("journey labels keep locale-specific word order and number formatting", () => {
  assert.equal(formats.en.day(3), "Day 3");
  assert.equal(formats.ko.day(3), "3일째");
  assert.equal(formats.ko.clock(24 * 60 + 65), "01:05");
  assert.equal(formats.en.metres(2374), "2,374 m");
  const name = { en: "Mother", ko: "어머니" };
  assert.deepEqual(
    localized((t, lang) => t.walkTo(name[lang])),
    { en: "Walk to Mother", ko: "어머니까지 걷기" },
  );
});

await test("the language changes a choice without rebuilding the village", () => {
  const offer = village.dialogues["printer"]?.choices?.find(
    (choice) => choice.command === "carry-paper",
  );
  assert.deepEqual(offer?.label, {
    en: "Carry mulberry paper · 5 coins",
    ko: "한지 배달 맡기 · 5문",
  });
});
