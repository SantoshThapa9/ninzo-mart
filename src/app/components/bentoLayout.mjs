const rowPatterns = {
  6: [[3, 3], [2, 2, 2], [4, 2]],
  4: [[2, 2], [3, 1], [1, 2, 1]],
  2: [[1, 1]],
};

export function getBentoSpans(tileCount, columnCount) {
  const patterns = rowPatterns[columnCount];
  if (!patterns) {
    throw new RangeError(`Unsupported bento grid column count: ${columnCount}`);
  }

  const spans = [];
  let patternIndex = 0;

  while (spans.length < tileCount) {
    const remaining = tileCount - spans.length;
    const pattern = patterns[patternIndex % patterns.length];
    patternIndex += 1;

    if (pattern.length <= remaining) {
      spans.push(...pattern);
      continue;
    }

    const baseSpan = Math.floor(columnCount / remaining);
    const widerTileCount = columnCount % remaining;
    for (let index = 0; index < remaining; index += 1) {
      spans.push(baseSpan + (index < widerTileCount ? 1 : 0));
    }
  }

  return spans;
}

export function getBentoLayout(tileCount, columnCount, featureTileIndex = -1) {
  const spans = getBentoSpans(tileCount, columnCount);
  const layout = spans.map((columnSpan) => ({
    columnSpan,
    rowSpan: 1,
  }));

  if (
    columnCount !== 6 ||
    tileCount < 5 ||
    featureTileIndex < 0 ||
    featureTileIndex >= 5
  ) {
    return layout;
  }

  const slots = [
    { row: 1, column: 1 },
    { row: 1, column: 3 },
    { row: 1, column: 5 },
    { row: 2, column: 1 },
    { row: 2, column: 3 },
    { row: 2, column: 5 },
  ];
  const featureSlot = slots[featureTileIndex % 3];
  const smallSlots = slots.filter(
    ({ column }) => column !== featureSlot.column,
  );
  const smallTileIndexes = Array.from({ length: 5 }, (_, index) => index).filter(
    (index) => index !== featureTileIndex,
  );

  layout[featureTileIndex] = {
    columnSpan: 2,
    rowSpan: 2,
    columnStart: featureSlot.column,
    rowStart: 1,
  };

  smallTileIndexes.forEach((tileIndex, index) => {
    const slot = smallSlots[index];
    layout[tileIndex] = {
      columnSpan: 2,
      rowSpan: 1,
      columnStart: slot.column,
      rowStart: slot.row,
    };
  });

  const remainingSpans = getBentoSpans(tileCount - 5, columnCount);
  remainingSpans.forEach((columnSpan, index) => {
    layout[index + 5] = { columnSpan, rowSpan: 1 };
  });

  return layout;
}
