// Run with: node --test
import assert from "node:assert/strict";
import { test } from "node:test";
import { cityOf, inWords, timeIn } from "./views.js";

const at = (h, m) => inWords(new Date(Date.UTC(2026, 11, 24, h, m))).join(" ");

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

test("the time in other places, also across midnight and clock changes", () => {
  const there = (zone, iso) => timeIn(zone, new Date(iso)).toISOString().slice(0, 16);
  assert.equal(there("Asia/Kolkata", "2026-12-24T23:54:00Z"), "2026-12-25T05:24");
  assert.equal(there("Asia/Kathmandu", "2026-12-24T18:15:00Z"), "2026-12-25T00:00");
  assert.equal(there("Pacific/Honolulu", "2027-01-01T05:00:00Z"), "2026-12-31T19:00");
  // New York skips from 2:00 to 3:00 on March 14, 2027, and Delhi doesn't.
  assert.equal(there("America/New_York", "2027-03-14T06:59:00Z"), "2027-03-14T01:59");
  assert.equal(there("America/New_York", "2027-03-14T07:00:00Z"), "2027-03-14T03:00");
  assert.equal(there("Asia/Kolkata", "2027-03-13T21:00:00Z"), "2027-03-14T02:30");
});

test("without a time zone it's the screen's own", () => {
  const now = new Date(2027, 4, 14, 10, 8, 24);
  assert.equal(timeIn("", now).toISOString(), "2027-05-14T10:08:24.000Z");
});

test("a place is called by its city", () => {
  assert.equal(cityOf("Asia/Ho_Chi_Minh"), "Ho Chi Minh");
  assert.equal(cityOf("America/Argentina/Buenos_Aires"), "Buenos Aires");
});
