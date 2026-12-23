import type { HighlightSpan } from "./openidea.ts";

// 高亮范围按 UTF-16 计数，绘制时一次取一个完整码点。和色块模式共用 tab 列及换行位置。
export function paintText(
  text: string,
  xs: Uint16Array | null,
  spans: HighlightSpan[],
  wrap: number,
  width: number,
  paint: (glyph: string, column: number, row: number, cells: number, color?: string) => void,
) {
  let span = 0;
  for (let i = 0; i < text.length; ) {
    const x = xs ? xs[i]! : i;
    if (!wrap && x >= width) break;
    const row = wrap ? Math.floor(x / wrap) : 0;
    const column = x - row * wrap;
    const glyph = String.fromCodePoint(text.codePointAt(i)!);
    if (column < width && !/\s/.test(glyph)) {
      while (span < spans.length && spans[span]!.to <= i) span++;
      const s = spans[span];
      paint(glyph, column, row, glyph.length, s && s.from <= i ? s.color : undefined);
    }
    i += glyph.length;
  }
}
