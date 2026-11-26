// Canvas charts with no dependencies: a donut for the category split and
// bars for the monthly trend. Drawn at devicePixelRatio so they stay sharp.
import { CATEGORIES, categoryById } from './data.js';

function setupCanvas(canvas, width, height) {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

export function drawDonut(canvas, slices, total) {
  const size = 190;
  const ctx = setupCanvas(canvas, size, size);
  const cx = size / 2;
  const cy = size / 2;
  const outer = 88;
  const inner = 56;
  ctx.clearRect(0, 0, size, size);

  if (!slices.length || total <= 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, outer, 0, Math.PI * 2);
    ctx.fillStyle = '#f0e7da';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, inner, 0, Math.PI * 2);
    ctx.fillStyle = '#fffdf9';
    ctx.fill();
    return;
  }

  let angle = -Math.PI / 2;
  for (const slice of slices) {
    const frac = slice.amount / total;
    const next = angle + frac * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, next);
    ctx.closePath();
    ctx.fillStyle = categoryById('expense', slice.category).color;
    ctx.fill();
    angle = next;
  }
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fillStyle = '#fffdf9';
  ctx.fill();

  // Centre label: total expense of the month.
  ctx.fillStyle = '#7a6a58';
  ctx.font = '700 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('今月の支出', cx, cy - 8);
  ctx.fillStyle = '#3d332a';
  ctx.font = '800 17px sans-serif';
  ctx.fillText(`¥${Math.round(total).toLocaleString('ja-JP')}`, cx, cy + 14);
}

export function drawMonthlyBars(canvas, months, incomes, expenses) {
  const width = 640;
  const height = 240;
  const ctx = setupCanvas(canvas, width, height);
  ctx.clearRect(0, 0, width, height);

  const maxValue = Math.max(1, ...incomes, ...expenses);
  const top = 18;
  const bottom = height - 30;
  const plotHeight = bottom - top;
  const left = 64;
  const groupWidth = (width - left - 8) / months.length;
  const barWidth = Math.min(30, groupWidth / 3.4);

  // Grid lines.
  ctx.strokeStyle = '#eadfd2';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i += 1) {
    const y = top + (plotHeight * i) / 4;
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(width - 8, y);
    ctx.stroke();
    const value = Math.round((maxValue * (4 - i)) / 4);
    ctx.fillStyle = '#7a6a58';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`¥${value.toLocaleString('ja-JP')}`, 8, y + 4);
  }

  months.forEach((ym, i) => {
    const cx = left + groupWidth * i + groupWidth / 2;
    const incomeHeight = (incomes[i] / maxValue) * plotHeight;
    const expenseHeight = (expenses[i] / maxValue) * plotHeight;
    ctx.fillStyle = '#4f9d69';
    ctx.fillRect(cx - barWidth - 3, bottom - incomeHeight, barWidth, incomeHeight);
    ctx.fillStyle = '#d45d5d';
    ctx.fillRect(cx + 3, bottom - expenseHeight, barWidth, expenseHeight);
    ctx.fillStyle = '#3d332a';
    ctx.font = '700 12px sans-serif';
    ctx.textAlign = 'center';
    const [, m] = ym.split('-').map(Number);
    ctx.fillText(`${m}月`, cx, height - 10);
  });

  // Legend.
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#4f9d69';
  ctx.fillRect(width - 150, 2, 10, 10);
  ctx.fillStyle = '#3d332a';
  ctx.fillText('収入', width - 136, 11);
  ctx.fillStyle = '#d45d5d';
  ctx.fillRect(width - 96, 2, 10, 10);
  ctx.fillStyle = '#3d332a';
  ctx.fillText('支出', width - 82, 11);
}

export { CATEGORIES };
