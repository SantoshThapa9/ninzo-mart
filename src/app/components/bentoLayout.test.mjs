import assert from "node:assert/strict";
import test from "node:test";
import { getBentoLayout, getBentoSpans } from "./bentoLayout.mjs";

test("bento spans fill every row for changing tile counts and breakpoints", () => {
  for (const columnCount of [6, 4, 2]) {
    for (let tileCount = 0; tileCount <= 18; tileCount += 1) {
      const spans = getBentoSpans(tileCount, columnCount);
      assert.equal(spans.length, tileCount);

      let rowSpan = 0;
      for (const span of spans) {
        assert.ok(span > 0 && span <= columnCount);
        rowSpan += span;
        if (rowSpan === columnCount) {
          rowSpan = 0;
        }
      }

      assert.equal(rowSpan, 0, `${tileCount} tiles at ${columnCount} columns`);
    }
  }
});

test("desktop feature tile fills a two-row block without leaving holes", () => {
  for (let tileCount = 5; tileCount <= 18; tileCount += 1) {
    for (let featureIndex = 0; featureIndex < 5; featureIndex += 1) {
      const layout = getBentoLayout(tileCount, 6, featureIndex);
      const occupied = Array.from({ length: 2 }, () => Array(6).fill(false));

      for (let index = 0; index < 5; index += 1) {
        const tile = layout[index];
        const rowStart = tile.rowStart - 1;
        const columnStart = tile.columnStart - 1;

        for (let row = rowStart; row < rowStart + tile.rowSpan; row += 1) {
          for (
            let column = columnStart;
            column < columnStart + tile.columnSpan;
            column += 1
          ) {
            assert.equal(occupied[row][column], false);
            occupied[row][column] = true;
          }
        }
      }

      assert.ok(occupied.every((row) => row.every(Boolean)));
      assert.equal(layout[featureIndex].rowSpan, 2);

      let trailingRowSpan = 0;
      for (const tile of layout.slice(5)) {
        trailingRowSpan += tile.columnSpan;
        if (trailingRowSpan === 6) {
          trailingRowSpan = 0;
        }
      }
      assert.equal(trailingRowSpan, 0);
    }
  }
});

test("feature tile is omitted when there are too few products or a smaller grid", () => {
  assert.ok(getBentoLayout(4, 6, 0).every((tile) => tile.rowSpan === 1));
  assert.ok(getBentoLayout(8, 4, 0).every((tile) => tile.rowSpan === 1));
  assert.ok(getBentoLayout(8, 2, 0).every((tile) => tile.rowSpan === 1));
});
