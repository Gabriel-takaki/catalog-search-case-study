// These tests check the public records. They do not invoke the private service.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const { catalog, inventory, runs, text } = JSON.parse(
  readFileSync(new URL("./docs/runs.json", import.meta.url), "utf8"),
);
const items = new Map(catalog.map(({ ean, name }) => [ean, name]));
const rows = new Map(inventory.map((item) => [item.ean, item]));

test("Each recorded barcode identifies exactly one item in the fictional catalog", () => {
  assert.equal(items.size, 8);
  assert.equal(items.size, catalog.length);
  assert.equal(rows.size, inventory.length);
  for (const ean of rows.keys()) assert.ok(items.has(ean));
  for (const run of [...runs, ...text]) {
    assert.equal(new Set(run.candidates).size, run.candidates.length);
    for (const ean of run.candidates) assert.ok(items.has(ean));
  }
});

test("Every candidate is accounted for by one outcome", () => {
  for (const { candidates, counts, visible } of runs) {
    const matched = candidates.filter((ean) => rows.has(ean));
    const stocked = matched.filter((ean) => rows.get(ean).units > 0);
    assert.equal(counts.matched, matched.length);
    assert.equal(counts.missing, candidates.length - matched.length);
    assert.equal(counts.belowStock, matched.length - stocked.length);
    assert.equal(counts.returned, visible.length);
    assert.deepEqual(visible.map((p) => p.ean).sort(), stocked.sort());
    for (const item of visible)
      assert.equal(item.units, rows.get(item.ean).units);
  }
});

test("The two available soaps illustrate two different price inputs", () => {
  const [plain, liquid] = runs.find((r) => r.query === "sabonete").visible;
  assert.equal(rows.get(plain.ean).percentOff, 20);
  assert.equal(rows.get(plain.ean).price, 12.5);
  assert.equal(plain.salePrice, 10);
  assert.equal(liquid.salePrice, rows.get(liquid.ean).promoPrice);
  assert.equal(liquid.salePrice, 15.9);
});

test("Empty results distinguish no candidates, a missing row and zero units", () => {
  const empty = runs.filter((r) => r.visible.length === 0);
  assert.equal(empty.length, 3);
  assert.equal(
    empty.find((r) => r.candidates.length === 0).inventoryLookups,
    0,
  );
  assert.equal(empty.find((r) => r.counts.missing === 1).inventoryLookups, 1);
  assert.equal(
    empty.find((r) => r.counts.belowStock === 1).inventoryLookups,
    2,
  );
});

test("In this sample a typo preserves order, changing size reverses it, size alone returns nothing", () => {
  const names = (query) =>
    text
      .find((run) => run.query === query)
      .candidates.map((ean) => items.get(ean));
  const normal = names("shampoo suave 250 ml");
  assert.deepEqual(normal, ["Shampoo suave 250 ml", "Shampoo suave 400 ml"]);
  assert.deepEqual(names("shampo suave 250 ml"), normal);
  assert.deepEqual(names("shampoo suave 400 ml"), normal.toReversed());
  assert.deepEqual(names("inexistente 250 ml"), []);
});
