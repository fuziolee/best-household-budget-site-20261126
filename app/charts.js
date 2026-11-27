// Dompet Keluarga — grafik digambar sendiri di <canvas>, tanpa library eksternal.
// Donat alokasi pengeluaran + grafik batang tren pemasukan vs pengeluaran 6 bulan.

export function drawDonut(canvas, slices) {
  const dpr = window.devicePixelRatio || 1;
  const size = 220;
  canvas.width = size * dpr;
  canvas.height = size * dpr;
  canvas.style.width = `${size}px`;
  canvas.style.height = `${size}px`;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, size, size);
  const total = slices.reduce((s, x) => s + x.value, 0);
  const cx = size / 2, cy = size / 2, r = 92, inner = 58;
  if (total <= 0) {
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = '#EDEAE3'; ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, inner, 0, Math.PI * 2); ctx.fillStyle = '#FBFAF7'; ctx.fill();
    return;
  }
  let angle = -Math.PI / 2;
  for (const s of slices) {
    const sweep = (s.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.beginPath(); ctx.arc(cx, cy, inner, 0, Math.PI * 2); ctx.fillStyle = '#FBFAF7'; ctx.fill();
  ctx.fillStyle = '#1C2B23';
  ctx.font = '800 19px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Total', cx, cy - 13);
  ctx.font = '700 13px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
  ctx.fillText(shortLabel(total), cx, cy + 9);
  ctx.font = '400 11px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
  ctx.fillStyle = '#5C665E';
  ctx.fillText('tercatat', cx, cy + 27);
}

function shortLabel(v) {
  if (v >= 1000000) return `Rp ${(v / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt`;
  return `Rp ${Math.round(v / 1000)} rb`;
}

export function drawTrend(canvas, rows) {
  const dpr = window.devicePixelRatio || 1;
  const W = 640, H = 260, padL = 52, padR = 12, padT = 14, padB = 30;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  canvas.style.width = '100%';
  canvas.style.height = 'auto';
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, W, H);
  const max = Math.max(...rows.map((r) => Math.max(r.income, r.spent)), 1);
  const top = Math.ceil(max / 1000000) * 1000000;
  const plotH = H - padT - padB;
  const plotW = W - padL - padR;
  const y = (v) => padT + plotH - (v / top) * plotH;
  // Garis grid + label sumbu.
  ctx.font = '11px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
  ctx.fillStyle = '#5C665E';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let i = 0; i <= 4; i++) {
    const v = (top / 4) * i;
    ctx.strokeStyle = i === 0 ? '#1C2B23' : '#E3E0D8';
    ctx.beginPath(); ctx.moveTo(padL, y(v)); ctx.lineTo(W - padR, y(v)); ctx.stroke();
    ctx.fillText(`Rp ${(v / 1000000).toLocaleString('id-ID')} jt`, padL - 8, y(v));
  }
  // Batang: pemasukan (hijau) berdampingan dengan pengeluaran (merah bata).
  const slot = plotW / rows.length;
  const bw = Math.min(26, (slot - 18) / 2);
  rows.forEach((r, i) => {
    const x0 = padL + i * slot + (slot - bw * 2 - 6) / 2;
    ctx.fillStyle = '#1E7A4C';
    ctx.fillRect(x0, y(r.income), bw, plotH - (y(r.income) - padT));
    ctx.fillStyle = '#B23A2A';
    ctx.fillRect(x0 + bw + 6, y(r.spent), bw, plotH - (y(r.spent) - padT));
    ctx.fillStyle = '#1C2B23';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.fillText(r.month, padL + i * slot + slot / 2, H - padB + 8);
  });
  // Legenda digambar sebagai teks di atas grafik.
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
  ctx.fillStyle = '#1E7A4C'; ctx.fillRect(padL, 4, 10, 10);
  ctx.fillStyle = '#1C2B23'; ctx.fillText('Pemasukan', padL + 14, 9);
  ctx.fillStyle = '#B23A2A'; ctx.fillRect(padL + 104, 4, 10, 10);
  ctx.fillStyle = '#1C2B23'; ctx.fillText('Pengeluaran', padL + 118, 9);
}
