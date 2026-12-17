/* 画面の動き */
(() => {
  const R = PRICE_RULES;
  const STORE_KEY = 'mpc.desired';
  const $ = (id) => document.getElementById(id);
  const fmt = (n) => n.toLocaleString('ja-JP');
  const signed = (n) => (n > 0 ? '+' : n < 0 ? '−' : '±') + fmt(Math.abs(n));

  const input = $('desired');
  let shown = null;   // 表示中の候補
  let desired = null;

  function parse(v) {
    const digits = v
      .replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
      .replace(/[^0-9]/g, '');
    return digits === '' ? null : parseInt(digits, 10);
  }

  function show(c) {
    shown = c;
    $('answer').textContent = c ? fmt(c.input) : '—';
    $('answer').parentElement.classList.toggle('long', !!c && c.input >= 1000000);
    $('start').textContent = c ? fmt(c.start) : '—';
    $('min').textContent = c ? fmt(c.min) : '—';
    const diff = $('diff');
    diff.textContent = c ? signed(c.diff) : '—';
    diff.className = c && c.diff > 0 ? 'plus' : c && c.diff < 0 ? 'minus' : '';
    $('copy').disabled = !c;
    document.querySelectorAll('.alt').forEach((b) => b.classList.toggle('on', c && +b.dataset.input === c.input));
  }

  function setMsg(text) {
    $('msg').hidden = !text;
    $('msg').textContent = text || '';
  }

  function render() {
    desired = parse(input.value);
    const altsBox = $('alts');
    if (desired == null) {
      show(null); altsBox.hidden = true; setMsg('');
      return;
    }
    localStorage.setItem(STORE_KEY, String(desired));

    const { best, alts } = PriceCalc.solve(desired, R);
    if (!best) {
      show(null); altsBox.hidden = true;
      setMsg('この金額では条件に合う入力金額が見つかりませんでした。');
      return;
    }
    setMsg(best.diff !== 0 && Math.abs(best.diff) > 100 ? '入力できる下限に近いため、希望価格との差が大きくなっています。' : '');

    const all = [best, ...alts].sort((a, b) => a.min - b.min);
    $('altsList').innerHTML = '';
    all.forEach((c) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'alt';
      b.dataset.input = c.input;
      b.innerHTML = `<b>¥${fmt(c.input)}</b><span>最低 ${fmt(c.min)}</span><span>差 ${signed(c.diff)}</span>`;
      b.addEventListener('click', () => show(c));
      $('altsList').appendChild(b);
    });
    $('altsList').style.gridTemplateColumns = `repeat(${all.length}, 1fr)`;
    altsBox.hidden = all.length < 2;
    show(best);
  }

  // 入力
  input.addEventListener('input', render);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') input.blur(); });

  // ±ボタン（キーボードを出さない）
  document.querySelectorAll('[data-step]').forEach((b) => {
    b.addEventListener('pointerdown', (e) => e.preventDefault());
    b.addEventListener('click', () => {
      const next = Math.max(0, (parse(input.value) || 0) + Number(b.dataset.step));
      input.value = String(next);
      render();
    });
  });

  // コピー
  let toastTimer;
  function toast(text) {
    const t = $('toast');
    t.textContent = text;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 1400);
  }
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    }
  }
  $('copy').addEventListener('click', async () => {
    if (!shown) return;
    const ok = await copyText(String(shown.input));
    const btn = $('copy');
    if (ok) {
      btn.classList.add('done'); btn.textContent = 'コピーしました';
      if (navigator.vibrate) navigator.vibrate(15);
      setTimeout(() => { btn.classList.remove('done'); btn.textContent = 'コピー'; }, 1200);
    } else {
      toast('コピーできませんでした');
    }
  });

  // ルール表示と実測チェック
  $('ruleTag').textContent = R.label;
  const fails = PriceCalc.check(R);
  const modeText = { nearest: '希望価格に最も近い', notBelow: '希望価格以上で最も近い', notAbove: '希望価格以下で最も近い' }[R.targetMode] || '';
  $('ruleText').innerHTML =
    `計算ルール：入力金額の＋${R.upPercent}%／−${R.downPercent}%を${R.roundUnit}円単位で` +
    `${{ round: '四捨五入', floor: '切り捨て', ceil: '切り上げ' }[R.roundMode]}。` +
    `開始価格が${R.startUnit}円刻みになり、最低価格が${modeText}入力金額を表示します。<br>` +
    (fails.length
      ? `<span class="warn">⚠ 実測データと合わない例があります（入力 ${fails.map((f) => fmt(f.input)).join('、')}）。rules.js を確認してください。</span>`
      : `実測データ ${(R.samples || []).length}件と一致を確認済み。`);

  // 前回の値
  input.value = localStorage.getItem(STORE_KEY) || '';
  render();

  // オフライン対応
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js');
  }
})();
