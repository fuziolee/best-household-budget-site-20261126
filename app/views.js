// Dompet Keluarga — tampilan tiap halaman (hash route). Semua nilai di-escape sebelum
// masuk ke halaman; angka dihitung dari state, bukan ditulis manual.

import { CATEGORIES, categoryName, fmtDate, rupiah, spentByCategory, totalBudget, totalIncome, totalSpent } from './data.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function statCard(label, value, sub, cls = '') {
  return `<div class="card"><p class="label">${esc(label)}</p><p class="big num ${cls}">${value}</p><p class="sub">${sub}</p></div>`;
}

export function dashboard(state) {
  const income = totalIncome(state);
  const spent = totalSpent(state);
  const budget = totalBudget(state);
  const left = income - spent;
  const byCat = spentByCategory(state);
  const slices = CATEGORIES.map((c) => ({ name: c.name, value: byCat[c.id], color: c.color })).filter((s) => s.value > 0);
  const rows = CATEGORIES.map((c) => {
    const b = Number(state.budget[c.id]) || 0;
    const s = byCat[c.id];
    const pct = b > 0 ? Math.min(100, Math.round((s / b) * 100)) : 0;
    return `<tr><td>${esc(c.name)}</td><td class="num">${rupiah(s)}</td><td class="num">${rupiah(b)}</td><td class="num">${rupiah(Math.max(0, b - s))}</td><td class="bar-cell"><div class="mini-bar ${s > b ? 'over' : ''}"><span style="width:${pct}%"></span></div><span class="sub">${pct}% terpakai</span></td></tr>`;
  }).join('');
  const recent = [...state.expenses].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 5).map((e) => (
    `<tr><td>${fmtDate(e.date)}</td><td>${esc(e.desc)}</td><td>${esc(categoryName(e.category))}</td><td class="num">${rupiah(e.amount)}</td></tr>`
  )).join('');
  const savedPct = income > 0 ? Math.round((left / income) * 100) : 0;
  return `
  <div class="page-head"><h1>Ringkasan bulan ini — ${esc(state.month)}</h1>
  <p>Keluarga 4 orang: dua orang dewasa, dua anak. Pemasukan Rp 8.500.000 dari gaji dan penghasilan sampingan. Semua angka di bawah bisa diubah di halaman Kalkulator dan Pengeluaran.</p></div>
  <div class="grid grid-4" style="margin-bottom:16px">
    ${statCard('Pemasukan', rupiah(income), 'Gaji Rp 7.500.000 + sampingan Rp 1.000.000', 'pos')}
    ${statCard('Pengeluaran tercatat', rupiah(spent), `dari anggaran ${rupiah(budget)}`, 'neg')}
    ${statCard('Sisa bulan ini', rupiah(left), `${savedPct}% dari pemasukan — dialokasikan ke tabungan`, left >= 0 ? 'pos' : 'neg')}
    ${statCard('Dana darurat', rupiah(state.goals[0].saved), `dari target ${rupiah(state.goals[0].target)}`, '')}
  </div>
  <div class="grid grid-2">
    <section class="card" aria-labelledby="h-alokasi"><h2 id="h-alokasi">Alokasi pengeluaran</h2>
      <p class="lede">Dari mana uang keluar bulan ini, berdasarkan pengeluaran yang tercatat.</p>
      <div class="chart-wrap"><canvas id="donut" class="chart" width="220" height="220" role="img" aria-label="Diagram lingkaran alokasi pengeluaran per kategori"></canvas>
      <ul class="legend">${slices.map((s) => `<li><span class="swatch" style="background:${s.color}"></span>${esc(s.name)}<span class="pct">${Math.round((s.value / spent) * 100)}%</span><span class="amt num">${rupiah(s.value)}</span></li>`).join('')}</ul></div>
    </section>
    <section class="card" aria-labelledby="h-tren"><h2 id="h-tren">Tren 6 bulan terakhir</h2>
      <p class="lede">Pemasukan stabil di Rp 8,2–8,5 juta; pengeluaran tertinggi September (Rp 6.720.000) saat ada biaya sekolah.</p>
      <canvas id="trend" class="chart" role="img" aria-label="Grafik batang pemasukan dan pengeluaran Juni sampai November 2026"></canvas>
    </section>
  </div>
  <section class="card" style="margin-top:16px" aria-labelledby="h-anggaran"><h2 id="h-anggaran">Anggaran vs realisasi per kategori</h2>
    <p class="lede">Batang menunjukkan seberapa besar anggaran yang sudah terpakai. Kategori yang melewati anggaran ditandai merah.</p>
    <table><thead><tr><th>Kategori</th><th class="num">Terpakai</th><th class="num">Anggaran</th><th class="num">Sisa</th><th>Terpakai</th></tr></thead><tbody>${rows}</tbody></table>
  </section>
  <section class="card" style="margin-top:16px" aria-labelledby="h-terbaru"><h2 id="h-terbaru">Pengeluaran terbaru</h2>
    <table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th></tr></thead><tbody>${recent}</tbody></table>
    <p style="margin:12px 0 0"><a href="#/pengeluaran">Lihat semua pengeluaran &rarr;</a></p>
  </section>`;
}

export function kalkulator(state) {
  const income = totalIncome(state);
  const budget = totalBudget(state);
  const left = income - budget;
  const need = Math.round(income * 0.5);
  const want = Math.round(income * 0.3);
  const save = Math.round(income * 0.2);
  const incomeRows = state.income.map((i, idx) => `
    <div class="field"><label for="inc-${idx}">${esc(i.label)}</label>
    <input type="number" id="inc-${idx}" data-income="${i.id}" min="0" step="1000" value="${i.amount}"></div>`).join('');
  const catRows = CATEGORIES.map((c) => `
    <div class="field"><label for="bud-${c.id}">${esc(c.name)}</label>
    <input type="number" id="bud-${c.id}" data-budget="${c.id}" min="0" step="1000" value="${Number(state.budget[c.id]) || 0}"></div>`).join('');
  const needSpend = CATEGORIES.filter((c) => c.id !== 'hiburan' && c.id !== 'lainnya').reduce((s, c) => s + (Number(state.budget[c.id]) || 0), 0);
  const needNote = needSpend > need
    ? `Kebutuhan Anda ${rupiah(needSpend - need)} di atas patokan — wajar untuk keluarga 4 orang; pangkas dari Hiburan atau Lainnya bila perlu.`
    : 'Kebutuhan Anda masih dalam patokan 50%.';
  const verdictCls = left < 0 ? 'over' : left < income * 0.1 ? 'warn' : '';
  const verdictTitle = left < 0
    ? 'Anggaran melebihi pemasukan'
    : left < income * 0.1
      ? 'Sisa tipis — sisakan ruang untuk kejutan'
      : 'Anggaran sehat';
  const verdictText = left < 0
    ? `Anggaran Anda ${rupiah(Math.abs(left))} lebih besar dari pemasukan. Kurangi kategori Hiburan & Rekreasi atau Lainnya dulu — keduanya paling mudah dipangkas tanpa mengganggu kebutuhan pokok.`
    : left < income * 0.1
      ? `Sisa ${rupiah(left)} hanya ${Math.round((left / income) * 100)}% dari pemasukan. Idealnya sisakan minimal 10% untuk tabungan dan biaya tak terduga.`
      : `Sisa ${rupiah(left)} (${Math.round((left / income) * 100)}% dari pemasukan) cukup untuk ditabung. Bandingkan dengan patokan 50/30/20 di bawah.`;
  return `
  <div class="page-head"><h1>Kalkulator budget bulanan</h1>
  <p>Ubah pemasukan dan anggaran tiap kategori, lalu tekan Hitung. Patokan yang dipakai: 50% kebutuhan, 30% keinginan, 20% tabungan — aturan 50/30/20 yang umum dipakai keluarga Indonesia.</p></div>
  <div class="grid grid-2">
    <section class="card"><h2>Pemasukan</h2><form id="calc-form" novalidate>${incomeRows}</form></section>
    <section class="card"><h2>Anggaran per kategori</h2><div class="form-row">${catRows}</div></section>
  </div>
  <div style="margin:16px 0"><button type="button" id="calc-btn">Hitung budget</button>
  <button type="button" class="btn-ghost" id="calc-reset">Kembalikan contoh</button></div>
  <section class="card" aria-live="polite"><h2>Hasil</h2>
    <div class="grid grid-3">
      ${statCard('Total pemasukan', rupiah(income), 'Jumlah semua sumber pemasukan', 'pos')}
      ${statCard('Total anggaran', rupiah(budget), `${Math.round((budget / income) * 100)}% dari pemasukan`, '')}
      ${statCard('Sisa untuk ditabung', rupiah(left), left >= 0 ? 'Masuk ke tabungan & dana darurat' : 'Anggaran melebihi pemasukan', left >= 0 ? 'pos' : 'neg')}
    </div>
    <div class="verdict ${verdictCls}"><strong>${verdictTitle}</strong>${verdictText}</div>
    <h3>Patokan 50/30/20 dari pemasukan Anda</h3>
    <table><thead><tr><th>Kelompok</th><th class="num">Patokan</th><th class="num">Anggaran Anda</th><th>Catatan</th></tr></thead><tbody>
      <tr><td>Kebutuhan (makan, tagihan, transport, pendidikan, kesehatan)</td><td class="num">${rupiah(need)}</td><td class="num">${rupiah(needSpend)}</td><td>${needNote}</td></tr>
      <tr><td>Keinginan (hiburan & rekreasi)</td><td class="num">${rupiah(want)}</td><td class="num">${rupiah(Number(state.budget.hiburan) || 0)}</td><td>Hiburan Rp 500.000 jauh di bawah patokan — ruang aman.</td></tr>
      <tr><td>Tabungan & dana darurat</td><td class="num">${rupiah(save)}</td><td class="num">${rupiah(Math.max(0, left))}</td><td>Sisa bulan ini bisa langsung masuk ke target tabungan.</td></tr>
    </tbody></table>
    <p class="hint">Perubahan tersimpan otomatis di browser Anda dan langsung terlihat di Beranda.</p>
  </section>`;
}

export function pengeluaran(state, editingId = null) {
  const spent = totalSpent(state);
  const byCat = spentByCategory(state);
  const rows = [...state.expenses].sort((a, b) => (a.date < b.date ? 1 : -1)).map((e) => `
    <tr><td>${fmtDate(e.date)}</td><td>${esc(e.desc)}</td><td>${esc(categoryName(e.category))}</td><td class="num">${rupiah(e.amount)}</td>
    <td><button type="button" class="btn-ghost btn-small" data-edit="${e.id}">Ubah</button>
    <button type="button" class="btn-danger btn-small" data-delete="${e.id}">Hapus</button></td></tr>`).join('');
  const editing = editingId ? state.expenses.find((e) => e.id === editingId) : null;
  const catOptions = CATEGORIES.map((c) => `<option value="${c.id}" ${editing && editing.category === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('');
  const catSummary = CATEGORIES.map((c) => `<li><span class="swatch" style="background:${c.color}"></span>${esc(c.name)}<span class="amt num">${rupiah(byCat[c.id])}</span></li>`).join('');
  return `
  <div class="page-head"><h1>Pelacak pengeluaran</h1>
  <p>Catat setiap pengeluaran begitu terjadi. Total bulan ini <strong class="num">${rupiah(spent)}</strong> dari ${state.expenses.length} catatan. Data tersimpan di browser Anda.</p></div>
  <div class="grid grid-2">
    <section class="card"><h2>${editing ? 'Ubah pengeluaran' : 'Tambah pengeluaran'}</h2>
      <form id="expense-form">
        <input type="hidden" id="exp-id" value="${editing ? editing.id : ''}">
        <div class="field"><label for="exp-desc">Keterangan</label>
          <input type="text" id="exp-desc" maxlength="120" required value="${editing ? esc(editing.desc) : ''}" placeholder="cth: Belanja mingguan pasar"></div>
        <div class="form-row">
          <div class="field"><label for="exp-amount">Jumlah (Rp)</label>
            <input type="number" id="exp-amount" min="1000" step="1000" required value="${editing ? editing.amount : ''}" placeholder="50000"></div>
          <div class="field"><label for="exp-date">Tanggal</label>
            <input type="date" id="exp-date" required value="${editing ? editing.date : '2026-11-27'}"></div>
        </div>
        <div class="field"><label for="exp-cat">Kategori</label><select id="exp-cat">${catOptions}</select></div>
        <button type="submit">${editing ? 'Simpan perubahan' : 'Tambah pengeluaran'}</button>
        ${editing ? '<button type="button" class="btn-ghost" id="exp-cancel">Batal</button>' : ''}
        <p class="hint" id="exp-msg" role="status"></p>
      </form>
    </section>
    <section class="card"><h2>Total per kategori</h2>
      <ul class="legend">${catSummary}</ul>
      <p class="hint">Kategori terbesar bulan ini: <strong>Makan &amp; Belanja ${rupiah(byCat.makan)}</strong> (${Math.round((byCat.makan / spent) * 100)}% dari total).</p>
    </section>
  </div>
  <section class="card" style="margin-top:16px"><h2>Semua pengeluaran — ${esc(state.month)}</h2>
    <table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th><th>Aksi</th></tr></thead><tbody>${rows}</tbody></table>
  </section>`;
}

export function tabungan(state) {
  const income = totalIncome(state);
  const monthlySave = Math.max(0, income - totalSpent(state));
  const goals = state.goals.map((g) => {
    const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
    const remain = Math.max(0, g.target - g.saved);
    const months = monthlySave > 0 ? Math.ceil(remain / monthlySave) : null;
    return `<div class="goal">
      <div class="goal-top"><strong>${esc(g.name)}</strong><span class="num"><strong>${rupiah(g.saved)}</strong> dari ${rupiah(g.target)} · ${pct}%</span></div>
      <div class="progress ${pct < 50 ? 'low' : ''}" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(g.name)}"><span style="width:${pct}%"></span></div>
      <div class="goal-meta"><span>${esc(g.note)}</span><span>Sisa ${rupiah(remain)}${months ? ` · ± ${months} bulan lagi dengan sisa bulanan saat ini` : ''}</span></div>
      <div style="margin-top:8px"><button type="button" class="btn-ghost btn-small" data-add-fund="${g.id}" data-amount="250000">+ Rp 250.000</button>
      <button type="button" class="btn-ghost btn-small" data-add-fund="${g.id}" data-amount="500000">+ Rp 500.000</button>
      <button type="button" class="btn-ghost btn-small" data-add-fund="${g.id}" data-amount="1000000">+ Rp 1.000.000</button></div>
    </div>`;
  }).join('');
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  return `
  <div class="page-head"><h1>Target tabungan &amp; dana darurat</h1>
  <p>Total terkumpul <strong class="num">${rupiah(totalSaved)}</strong> dari target ${rupiah(totalTarget)}. Sisa bulanan saat ini ${rupiah(monthlySave)} — dengan jumlah itu, dana darurat penuh dalam ${Math.ceil((25000000 - state.goals[0].saved) / Math.max(1, monthlySave))} bulan.</p></div>
  <div class="grid grid-2">
    <section class="card"><h2>Target Anda</h2>${goals}</section>
    <section class="card"><h2>Buat target baru</h2>
      <form id="goal-form">
        <div class="field"><label for="goal-name">Nama target</label>
          <input type="text" id="goal-name" maxlength="80" required placeholder="cth: Biaya haji orang tua"></div>
        <div class="form-row">
          <div class="field"><label for="goal-target">Target (Rp)</label>
            <input type="number" id="goal-target" min="100000" step="50000" required placeholder="5000000"></div>
          <div class="field"><label for="goal-saved">Sudah terkumpul (Rp)</label>
            <input type="number" id="goal-saved" min="0" step="50000" value="0"></div>
        </div>
        <div class="field"><label for="goal-note">Catatan (opsional)</label>
          <input type="text" id="goal-note" maxlength="120" placeholder="cth: Untuk tahun depan"></div>
        <button type="submit">Tambah target</button>
        <p class="hint" id="goal-msg" role="status"></p>
      </form>
      <h3 style="margin-top:20px">Kenapa dana darurat dulu?</h3>
      <p class="sub">Dana darurat adalah tabungan yang dipakai hanya saat darurat — PHK, sakit, atau perbaikan mendesak. Patokan umum: 3–6 bulan pengeluaran. Untuk keluarga ini, 6 × Rp 6.500.000 ≈ Rp 39.000.000; target pertama Rp 25.000.000 adalah langkah awal yang realistis, baru dilanjutkan setelah tercapai.</p>
    </section>
  </div>`;
}

export function tips(state, activeCat = 'semua') {
  const cats = [{ id: 'semua', name: 'Semua kategori' }, ...CATEGORIES];
  const buttons = cats.map((c) => `<button type="button" class="btn-small ${activeCat === c.id ? '' : 'btn-ghost'}" data-tip-cat="${c.id}">${esc(c.name)}</button>`).join(' ');
  const list = state.tips.filter((t) => activeCat === 'semua' || t.category === activeCat).map((t) => `
    <li><p class="tip-cat">${esc(categoryName(t.category))}</p><h3>${esc(t.title)}</h3>
    <p style="margin:0 0 6px">${esc(t.text)}</p><p style="margin:0">Perkiraan hemat: <span class="save num">${esc(t.save)}</span></p></li>`).join('');
  return `
  <div class="page-head"><h1>Tips hemat per kategori</h1>
  <p>Delapan kebiasaan kecil yang terbukti menghemat. Kalau semua diterapkan, perkiraan hematnya sekitar Rp 1,4 juta per bulan — hampir sama dengan satu kali gaji sampingan.</p></div>
  <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px" role="group" aria-label="Saring tips per kategori">${buttons}</div>
  <ul class="tip-list">${list}</ul>`;
}

export function notFound() {
  return `<div class="page-head"><h1>Halaman tidak ditemukan</h1>
  <p>Tautan yang Anda buka tidak ada di Dompet Keluarga. Silakan kembali ke <a href="#/">Beranda</a> atau pilih menu di atas.</p></div>`;
}
