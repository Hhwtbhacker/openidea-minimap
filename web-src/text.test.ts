import assert from "node:assert/strict";
import { test } from "node:test";
import { paintText } from "./text.ts";
import { layout, lineForClick, lineForFrameTop, rows } from "./layout.ts";

test("文字按 tab 视觉列换行，语法色按 UTF-16 下标取，代理对不拆开", () => {
  const out: unknown[] = [];
  paintText("a\t😀字", Uint16Array.of(0, 1, 4, 5, 6, 7),
    [{ from: 2, to: 4, color: "red" }, { from: 4, to: 5, color: "blue" }],
    4, 5, (...glyph) => out.push(glyph));
  assert.deepEqual(out, [
    ["a", 0, 0, 1, undefined],
    ["😀", 0, 1, 2, "red"],
    ["字", 2, 1, 1, "blue"],
  ]);
});

test("裁掉面板外的字符，下一折行仍从头画", () => {
  const out: string[] = [];
  paintText("abcd ef", null, [], 4, 2, (glyph) => out.push(glyph));
  assert.equal(out.join(""), "abe");
});

test("文字模式下点击和拖动用同一行高", () => {
  const v = { firstLine: 3, lastLine: 7, lineCount: 20, scrollTop: 60, clientHeight: 80, scrollHeight: 400 };
  const map = rows(v.lineCount);
  const m = layout(v, 300, map, 7);
  assert.equal(m.frameTop, 21);
  assert.equal(lineForClick(m, v, 70, map, 7), 8);
  assert.equal(lineForFrameTop(m, v, 35, map, 7), 5);
});
