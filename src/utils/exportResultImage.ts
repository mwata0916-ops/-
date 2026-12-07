import { FACTORS, SharedPairPayload } from '../data/ffpq50';

/**
 * Renders a crisp 1600x960 high-DPI PNG image of the complete FFPQ-50 result set
 * (self attributes + partner attributes + 5-factor radar chart + comparison table)
 * so participants can save and send it directly without screenshot cropping issues.
 */
export function downloadResultSetPng(payload: SharedPairPayload): void {
  const width = 1600;
  const height = 980;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const fontSans = '"Plus Jakarta Sans", "Noto Sans JP", "Hiragino Sans", "Yu Gothic", sans-serif';
  const fontMono = '"JetBrains Mono", ui-monospace, monospace';

  // Background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  // Outer hairline frame
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, width - 48, height - 48);

  // Header band
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(25, 25, width - 50, 108);
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(24, 133);
  ctx.lineTo(width - 24, 133);
  ctx.stroke();

  ctx.fillStyle = '#0F172A';
  ctx.font = `700 30px ${fontSans}`;
  ctx.fillText('FFPQ-50 性格特性診断 結果セット', 64, 76);

  ctx.fillStyle = '#475569';
  ctx.font = `400 18px ${fontSans}`;
  ctx.fillText('自己評価と相手評価の比較データ（各因子10項目の平均値 / 5段階評価・逆転項目処理済）', 64, 110);

  const dateText = new Date(payload.completedAt).toLocaleString('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
  ctx.textAlign = 'right';
  ctx.fillStyle = '#64748B';
  ctx.font = `500 17px ${fontMono}`;
  ctx.fillText(dateText, width - 64, 84);
  ctx.textAlign = 'left';

  // Attributes Strip (2 columns)
  const attrY = 160;
  const attrH = 98;
  const colW = (width - 128 - 24) / 2;

  // Self attribute box
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(64, attrY, colW, attrH);
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(64, attrY, colW, attrH);

  ctx.fillStyle = '#2563EB';
  ctx.beginPath();
  ctx.arc(92, attrY + 34, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2563EB';
  ctx.font = `700 16px ${fontSans}`;
  ctx.fillText('回答者（あなた・自己評価）', 108, attrY + 40);

  ctx.fillStyle = '#0F172A';
  ctx.font = `600 22px ${fontSans}`;
  const selfName = payload.selfProfile.label ? `${payload.selfProfile.label} ／ ` : '';
  ctx.fillText(
    `${selfName}性別: ${payload.selfProfile.gender} ／ 年齢: ${payload.selfProfile.age}歳`,
    88,
    attrY + 76
  );

  // Partner attribute box
  const pBoxX = 64 + colW + 24;
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(pBoxX, attrY, colW, attrH);
  ctx.strokeStyle = '#CBD5E1';
  ctx.strokeRect(pBoxX, attrY, colW, attrH);

  ctx.fillStyle = '#D97706';
  ctx.beginPath();
  ctx.moveTo(pBoxX + 28, attrY + 27);
  ctx.lineTo(pBoxX + 35, attrY + 34);
  ctx.lineTo(pBoxX + 28, attrY + 41);
  ctx.lineTo(pBoxX + 21, attrY + 34);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#B45309';
  ctx.font = `700 16px ${fontSans}`;
  ctx.fillText('評価対象（相手・あなたからの評価）', pBoxX + 46, attrY + 40);

  ctx.fillStyle = '#0F172A';
  ctx.font = `600 22px ${fontSans}`;
  const partnerName = payload.partnerProfile.label ? `${payload.partnerProfile.label} ／ ` : '';
  const rel = payload.partnerProfile.relationship ? `（${payload.partnerProfile.relationship}）` : '';
  ctx.fillText(
    `${partnerName}性別: ${payload.partnerProfile.gender} ／ 年齢: ${payload.partnerProfile.age}歳${rel}`,
    pBoxX + 24,
    attrY + 76
  );

  // Left: Radar Chart
  const chartCx = 360;
  const chartCy = 575;
  const maxR = 195;
  const levels = [1, 2, 3, 4, 5];

  const getPt = (idx: number, val: number) => {
    const angle = (Math.PI * 2 * idx) / FACTORS.length - Math.PI / 2;
    const r = maxR * (Math.max(0, Math.min(5, val)) / 5);
    return { x: chartCx + r * Math.cos(angle), y: chartCy + r * Math.sin(angle), angle };
  };

  levels.forEach((lv) => {
    ctx.beginPath();
    FACTORS.forEach((_, idx) => {
      const p = getPt(idx, lv);
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.strokeStyle = lv === 3 ? '#CBD5E1' : '#E2E8F0';
    ctx.lineWidth = lv === 3 ? 2 : 1.25;
    if (lv === 3) ctx.setLineDash([5, 5]);
    else ctx.setLineDash([]);
    ctx.stroke();
    ctx.setLineDash([]);
  });

  // Spokes
  FACTORS.forEach((_, idx) => {
    const outer = getPt(idx, 5);
    ctx.beginPath();
    ctx.moveTo(chartCx, chartCy);
    ctx.lineTo(outer.x, outer.y);
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1.25;
    ctx.stroke();
  });

  // Level labels
  ctx.fillStyle = '#94A3B8';
  ctx.font = `500 13px ${fontMono}`;
  levels.forEach((lv) => {
    const p = getPt(0, lv);
    ctx.fillText(`${lv}.0`, p.x + 8, p.y + 4);
  });

  // Self Polygon
  ctx.beginPath();
  FACTORS.forEach((f, idx) => {
    const p = getPt(idx, payload.selfScores[f.key]);
    if (idx === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.closePath();
  ctx.fillStyle = 'rgba(37, 99, 235, 0.16)';
  ctx.fill();
  ctx.strokeStyle = '#2563EB';
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Partner Polygon
  ctx.beginPath();
  FACTORS.forEach((f, idx) => {
    const p = getPt(idx, payload.partnerScores[f.key]);
    if (idx === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.closePath();
  ctx.fillStyle = 'rgba(217, 119, 6, 0.14)';
  ctx.fill();
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 3.2;
  ctx.setLineDash([10, 5]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Vertex Markers
  FACTORS.forEach((f, idx) => {
    const ps = getPt(idx, payload.selfScores[f.key]);
    ctx.fillStyle = '#2563EB';
    ctx.beginPath();
    ctx.arc(ps.x, ps.y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.stroke();

    const pp = getPt(idx, payload.partnerScores[f.key]);
    ctx.fillStyle = '#D97706';
    ctx.beginPath();
    ctx.moveTo(pp.x, pp.y - 6.5);
    ctx.lineTo(pp.x + 6.5, pp.y);
    ctx.lineTo(pp.x, pp.y + 6.5);
    ctx.lineTo(pp.x - 6.5, pp.y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  // Radar Vertex Labels
  FACTORS.forEach((f, idx) => {
    const angle = (Math.PI * 2 * idx) / FACTORS.length - Math.PI / 2;
    const lr = maxR + 42;
    const lx = chartCx + lr * Math.cos(angle);
    const ly = chartCy + lr * Math.sin(angle);

    if (Math.cos(angle) > 0.25) ctx.textAlign = 'left';
    else if (Math.cos(angle) < -0.25) ctx.textAlign = 'right';
    else ctx.textAlign = 'center';

    const dy = Math.sin(angle) > 0.5 ? 10 : Math.sin(angle) < -0.5 ? -8 : 0;

    ctx.fillStyle = '#0F172A';
    ctx.font = `700 18px ${fontSans}`;
    ctx.fillText(f.name, lx, ly + dy);

    ctx.fillStyle = '#64748B';
    ctx.font = `500 15px ${fontMono}`;
    ctx.fillText(
      `${payload.selfScores[f.key].toFixed(2)} / ${payload.partnerScores[f.key].toFixed(2)}`,
      lx,
      ly + dy + 22
    );
  });
  ctx.textAlign = 'left';

  // Legend below chart
  ctx.fillStyle = '#2563EB';
  ctx.beginPath();
  ctx.arc(210, 845, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#334155';
  ctx.font = `600 17px ${fontSans}`;
  ctx.fillText('自分（自己評価）', 226, 851);

  ctx.fillStyle = '#D97706';
  ctx.beginPath();
  ctx.moveTo(410, 838);
  ctx.lineTo(417, 845);
  ctx.lineTo(410, 852);
  ctx.lineTo(403, 845);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#334155';
  ctx.fillText('相手（他者評価）', 426, 851);

  // Right: 5-Factor Comparison Table
  const tableX = 680;
  const tableY = 305;
  const tableW = width - tableX - 64;
  const rowH = 92;

  // Table header
  ctx.fillStyle = '#F1F5F9';
  ctx.fillRect(tableX, tableY, tableW, 48);
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(tableX, tableY, tableW, 48 + rowH * FACTORS.length);

  ctx.fillStyle = '#475569';
  ctx.font = `700 16px ${fontSans}`;
  ctx.fillText('性格因子 (5因子)', tableX + 20, tableY + 30);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#2563EB';
  ctx.fillText('自分 平均', tableX + 430, tableY + 30);
  ctx.fillStyle = '#B45309';
  ctx.fillText('相手 平均', tableX + 575, tableY + 30);
  ctx.fillStyle = '#334155';
  ctx.fillText('差 (自分−相手)', tableX + 755, tableY + 30);
  ctx.textAlign = 'left';

  FACTORS.forEach((f, idx) => {
    const ry = tableY + 48 + idx * rowH;
    if (idx > 0) {
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(tableX, ry);
      ctx.lineTo(tableX + tableW, ry);
      ctx.stroke();
    }

    const s = payload.selfScores[f.key];
    const p = payload.partnerScores[f.key];
    const diff = s - p;
    const diffStr = `${diff >= 0 ? '+' : ''}${diff.toFixed(2)}`;

    ctx.fillStyle = '#0F172A';
    ctx.font = `700 22px ${fontSans}`;
    ctx.fillText(f.name, tableX + 20, ry + 38);

    ctx.fillStyle = '#64748B';
    ctx.font = `400 14px ${fontSans}`;
    ctx.fillText(`${f.lowTendency.split('・')[0]} ⇄ ${f.highTendency.split('・')[0]}`, tableX + 20, ry + 64);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#1D4ED8';
    ctx.font = `700 26px ${fontMono}`;
    ctx.fillText(s.toFixed(2), tableX + 430, ry + 45);

    ctx.fillStyle = '#B45309';
    ctx.fillText(p.toFixed(2), tableX + 575, ry + 45);

    ctx.fillStyle = Math.abs(diff) >= 0.8 ? '#0F172A' : '#475569';
    ctx.font = `600 22px ${fontMono}`;
    ctx.fillText(diffStr, tableX + 755, ry + 45);
    ctx.textAlign = 'left';

    // Mini dual-marker scale track
    const barX = tableX + 280;
    const barY = ry + 67;
    const barW = tableW - 310;
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(barX, barY, barW, 4);

    const sx = barX + ((s - 1) / 4) * barW;
    const px = barX + ((p - 1) / 4) * barW;

    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx, barY + 2);
    ctx.lineTo(px, barY + 2);
    ctx.stroke();

    ctx.fillStyle = '#2563EB';
    ctx.beginPath();
    ctx.arc(sx, barY + 2, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#D97706';
    ctx.beginPath();
    ctx.moveTo(px, barY - 4);
    ctx.lineTo(px + 6, barY + 2);
    ctx.lineTo(px, barY + 8);
    ctx.lineTo(px - 6, barY + 2);
    ctx.closePath();
    ctx.fill();
  });

  // Footer note
  ctx.fillStyle = '#64748B';
  ctx.font = `400 14px ${fontSans}`;
  ctx.fillText(
    '※スコアは1.00〜5.00の範囲で算出。統制性はFFPQ-50基準により点数が高いほど自由奔放・なりゆき任せ傾向、低いほど計画的・几帳面傾向を表します。',
    64,
    height - 52
  );

  // Trigger download
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  const labelPart = payload.selfProfile.label ? `_${payload.selfProfile.label}` : '';
  link.download = `ffpq50_result_set${labelPart}.png`;
  link.href = dataUrl;
  link.click();
}
