import assert from "node:assert/strict";
import { test } from "node:test";
import { mitBasis } from "../app/_basis.ts";

test("mitBasis setzt den Unterpfad vor absolute Links", () => {
  assert.equal(mitBasis("/rezeptkarten", "/"), "/rezeptkarten/");
  assert.equal(mitBasis("/rezeptkarten", "/rezept/a/"), "/rezeptkarten/rezept/a/");
});

test("mitBasis ohne Unterpfad (eigene Domain) lässt Links unverändert", () => {
  assert.equal(mitBasis("", "/"), "/");
  assert.equal(mitBasis("", "/rezept/a/"), "/rezept/a/");
});
