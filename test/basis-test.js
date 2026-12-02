import assert from "node:assert";
import {it} from "vitest";
import {interpolateBasis, interpolateBasisClosed} from "d3-interpolate";

// 四根桩，按转台顺序：6、30、14、22；合计 72，平均 18。
const posts = [6, 30, 14, 22];
const eighth = [0, 1 / 8, 1 / 4, 3 / 8, 1 / 2, 5 / 8, 3 / 4, 7 / 8, 1];

it("interpolateBasisClosed(values) closes the rim into one loop", () => {
  const rim = interpolateBasisClosed(posts);
  const expected = [
    12.6667, // 出发
    18.0000, // 八分之一
    23.3333, // 四分之一（一圈里最高的采样，仍低于桩顶 30）
    21.6667, // 八分之三
    18.0000, // 正中
    18.0000, // 八分之五
    18.0000, // 四分之三
    14.3333, // 八分之七（一圈里最低的采样）
    12.6667  // 转回到出发刻度，同一高度
  ];
  eighth.forEach((t, i) => assert.ok(Math.abs(rim(t) - expected[i]) < 1e-4));
  assert.strictEqual(rim(0), rim(1));
});

it("interpolateBasisClosed(values) never rests on a post top", () => {
  const rim = interpolateBasisClosed(posts);
  assert.ok(Math.abs(rim(0) - 12.6667) < 1e-4);
  assert.ok(Math.abs(rim(1 / 4) - 23.3333) < 1e-4);
  assert.ok(Math.abs(rim(1 / 2) - 18) < 1e-4);
  assert.ok(Math.abs(rim(3 / 4) - 18) < 1e-4);
  // 与旁边桩顶的差。
  assert.ok(Math.abs(rim(0) - posts[0] - 6.6667) < 1e-4);
  assert.ok(Math.abs(posts[1] - rim(1 / 4) - 6.6667) < 1e-4);
  assert.ok(Math.abs(rim(1 / 2) - posts[2] - 4) < 1e-4);
  assert.ok(Math.abs(posts[3] - rim(3 / 4) - 4) < 1e-4);
});

it("interpolateBasis(values) opens the rim from the first post to the last post", () => {
  const strip = interpolateBasis(posts);
  const expected = [
    6.0000, // 开口出发，贴在第一根桩上
    14.6484,
    21.1875,
    23.5417,
    21.6667,
    18.6667,
    17.6875,
    19.2109,
    22.0000  // 开口到头，贴在最后一根桩上；两端差 16，转不回原处
  ];
  eighth.forEach((t, i) => assert.ok(Math.abs(strip(t) - expected[i]) < 1e-4));
  assert.strictEqual(strip(0), posts[0]);
  assert.strictEqual(strip(1), posts[3]);
});

it("open strip and closed rim differ at every inner sample", () => {
  const rim = interpolateBasisClosed(posts);
  const strip = interpolateBasis(posts);
  const gaps = [null, -3.3516, -2.1458, 1.875, 3.6667, 0.6667, -0.3125, 4.8776, null];
  eighth.forEach((t, i) => {
    if (gaps[i] !== null) assert.ok(Math.abs((strip(t) - rim(t)) - gaps[i]) < 1e-4);
  });
});
