// Checks the read timeout parser (`read-timeout.ts`). Run by `npm test`.
import assert from "node:assert/strict"
import { test } from "node:test"
import { parseReadTimeout } from "./read-timeout.ts"

test("accepts whole seconds and h/m/s durations", () => {
  assert.equal(parseReadTimeout("300"), 300)
  assert.equal(parseReadTimeout("300s"), 300)
  assert.equal(parseReadTimeout("5m"), 300)
  assert.equal(parseReadTimeout("1h30m"), 5400)
  assert.equal(parseReadTimeout(" 10M "), 600)
})

test("rejects empty, zero, too large and malformed values", () => {
  for (const v of ["", "0", "86401", "abc", "1.5", "5 m", "-1", "m5"]) {
    assert.equal(parseReadTimeout(v), null, v)
  }
})
