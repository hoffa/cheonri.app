import test from "node:test";
import assert from "node:assert/strict";
import { chooseLanguage } from "../locales/index.ts";

await test("prefer the saved language, then supported browser languages, then English", () => {
  assert.equal(chooseLanguage("en", ["ko-KR"]), "en");
  assert.equal(chooseLanguage("old", ["fr", "ko-KR"]), "ko");
  assert.equal(chooseLanguage(null, ["KO"]), "ko");
  assert.equal(chooseLanguage("constructor", ["fr"]), "en");
});
