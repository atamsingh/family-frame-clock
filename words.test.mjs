// Run with: node --test
import assert from "node:assert/strict";
import { test } from "node:test";
import { inWords } from "./views.js";

const at = (h, m) => inWords(new Date(2026, 11, 24, h, m)).join(" ");

test("the time in words", () => {
  assert.equal(at(10, 8), "It's ten past ten");
  assert.equal(at(23, 34), "It's twenty-five to twelve");
  assert.equal(at(15, 30), "It's half past three");
  assert.equal(at(9, 45), "It's quarter to ten");
  assert.equal(at(7, 2), "It's seven o'clock");
  assert.equal(at(6, 58), "It's seven o'clock");
  assert.equal(at(23, 59), "It's midnight");
  assert.equal(at(11, 58), "It's noon");
  assert.equal(at(12, 35), "It's twenty-five to one");
});
