/* 計算ロジック（ルールの数値は rules.js 側。ここは通常さわらない） */
const PriceCalc = (() => {
  const BASE = 10000; // 割合を「万分率」の整数で扱い、小数誤差を避ける

  const bp = (percent) => Math.round(percent * 100);

  // numer / BASE を unit 円単位で丸める
  function roundTo(numer, unit, mode) {
    const d = BASE * unit;
    let q;
    if (mode === 'floor') q = Math.floor(numer / d);
    else if (mode === 'ceil') q = Math.ceil(numer / d);
    else q = Math.floor((2 * numer + d) / (2 * d)); // 四捨五入
    return q * unit;
  }

  // 入力金額 → 価格帯
  function band(input, r) {
    return {
      input,
      start: roundTo(input * (BASE + bp(r.upPercent)), r.roundUnit, r.roundMode),
      min: roundTo(input * (BASE - bp(r.downPercent)), r.roundUnit, r.roundMode),
    };
  }

  // 並び順：差が小さい → 希望以上 → 入力金額が10円単位 → 入力金額が小さい
  function compare(a, b) {
    const da = Math.abs(a.diff), db = Math.abs(b.diff);
    if (da !== db) return da - db;
    if ((a.diff >= 0) !== (b.diff >= 0)) return a.diff >= 0 ? -1 : 1;
    const ra = a.input % 10 === 0, rb = b.input % 10 === 0;
    if (ra !== rb) return ra ? -1 : 1;
    return a.input - b.input;
  }

  // 希望最低価格 → 開始価格が startUnit 刻みになる入力金額
  function solve(desired, r) {
    const step = r.inputStep || 1;
    const centre = Math.round((desired * BASE) / (BASE - bp(r.downPercent)));
    const span = Math.max(500, r.startUnit * 10, Math.ceil(centre * 0.02));
    let lo = Math.max(r.inputMin, centre - span);
    const hi = Math.min(r.inputMax, centre + span);
    lo = Math.ceil(lo / step) * step;

    // 同じ「開始価格・最低価格」になる入力金額は1つにまとめる
    const groups = new Map();
    for (let x = lo; x <= hi; x += step) {
      const c = band(x, r);
      if (c.start % r.startUnit !== 0) continue;
      c.diff = c.min - desired;
      const key = c.start + ':' + c.min;
      const prev = groups.get(key);
      if (!prev || compare(c, prev) < 0) groups.set(key, c);
    }

    let list = [...groups.values()];
    if (r.targetMode === 'notBelow') list = list.filter((c) => c.diff >= 0);
    if (r.targetMode === 'notAbove') list = list.filter((c) => c.diff <= 0);
    if (!list.length) return { best: null, alts: [] };

    list.sort(compare);
    const best = list[0];
    const lower = list.filter((c) => c.min < best.min).sort(compare)[0];
    const upper = list.filter((c) => c.min > best.min).sort(compare)[0];
    return { best, alts: [lower, upper].filter(Boolean) };
  }

  // rules.js の実測データと計算結果が一致するか
  function check(r) {
    return (r.samples || []).filter((s) => {
      const c = band(s.input, r);
      return c.start !== s.start || c.min !== s.min;
    });
  }

  return { band, solve, check };
})();

if (typeof module !== 'undefined') module.exports = PriceCalc;
