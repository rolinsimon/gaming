import {
  MathChartPot,
} from '@kumu/services/debug-tool/math-analysis/math-analysis-service';

const width = 960;
const height = 390;
const marginLeft = 56;
const marginRight = 52;
const marginTop = 42;
const marginBottom = 86;

export function renderMathChart(
  title: string,
  pots: MathChartPot[],
  maxWinLabel: string | null
): string {
  const plotWidth = width - marginLeft - marginRight;
  const plotHeight = height - marginTop - marginBottom;
  const count = Math.max(pots.length, 1);
  const gap = count > 20 ? 1 : 2;
  const barWidth = Math.max(2, (plotWidth - gap * (count - 1)) / count);
  const peakPercent = pots.length
    ? Math.max(...pots.map((pot) => pot.rtp * 100), 5)
    : 5;
  const leftMax = Math.ceil(peakPercent / 5) * 5;
  const baseline = marginTop + plotHeight;

  const bars = pots
    .map((pot, index) => {
      const x = marginLeft + index * (barWidth + gap);
      const barHeight = (pot.rtp * 100 / leftMax) * plotHeight;
      const y = baseline - barHeight;
      const label = pot.label === 'MAX' && maxWinLabel ? maxWinLabel : pot.label;
      const tick = tickLabel(x + barWidth / 2, baseline + 12, label, pot.label === 'MAX');
      return `<rect x="${round(x)}" y="${round(y)}" width="${round(barWidth)}" height="${round(Math.max(barHeight, 0))}" fill="#3aa0c8"></rect>${tick}`;
    })
    .join('');

  const linePoints = pots
    .map((pot, index) => {
      const x = marginLeft + index * (barWidth + gap) + barWidth / 2;
      const y = baseline - pot.cumulative * plotHeight;
      return `${round(x)},${round(y)}`;
    })
    .join(' ');

  const leftTicks = [0, leftMax / 2, leftMax]
    .map((value) => axisText(marginLeft - 6, yForPercent(value, leftMax, baseline, plotHeight), `${trim(value)}%`, 'end'))
    .join('');
  const rightTicks = [0, 0.5, 1]
    .map((value) =>
      axisText(
        width - 8,
        yForCumulative(value, baseline, plotHeight),
        trim(value),
        'end'
      )
    )
    .join('');

  return `<svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMid meet" class="block h-full min-h-0 w-full flex-1 bg-white text-gray-900" role="img" aria-label="${escapeXml(title)}">
    <text x="${width / 2}" y="22" text-anchor="middle" font-size="16" font-weight="700" fill="#111">${escapeXml(title)}</text>
    <line x1="${marginLeft}" y1="${marginTop}" x2="${marginLeft}" y2="${baseline}" stroke="#9ca3af"></line>
    <line x1="${width - marginRight}" y1="${marginTop}" x2="${width - marginRight}" y2="${baseline}" stroke="#9ca3af"></line>
    <line x1="${marginLeft}" y1="${baseline}" x2="${width - marginRight}" y2="${baseline}" stroke="#9ca3af"></line>
    ${leftTicks}
    ${rightTicks}
    ${bars}
    <polyline points="${linePoints}" fill="none" stroke="#16324f" stroke-width="2"></polyline>
    <text x="${marginLeft}" y="${height - 8}" font-size="11" fill="#4b5563">RTP in threshold</text>
    <text x="${width - marginRight}" y="${height - 8}" font-size="11" fill="#16324f" text-anchor="end">Cumulative RTP</text>
  </svg>`;
}

function tickLabel(
  x: number,
  y: number,
  label: string,
  isMax: boolean
): string {
  const text = isMax ? 'MAX' : label;
  const caption = isMax ? `<tspan x="${round(x)}" dy="11">${escapeXml(label)}</tspan>` : '';
  return `<text x="${round(x)}" y="${round(y)}" font-size="9" fill="#374151" text-anchor="end" transform="rotate(-55 ${round(x)} ${round(y)})">${escapeXml(text)}${caption}</text>`;
}

function axisText(
  x: number,
  y: number,
  label: string,
  anchor: 'start' | 'end'
): string {
  return `<text x="${round(x)}" y="${round(y + 4)}" font-size="10" fill="#4b5563" text-anchor="${anchor}">${escapeXml(label)}</text>`;
}

function yForPercent(
  percent: number,
  leftMax: number,
  baseline: number,
  plotHeight: number
): number {
  return baseline - (percent / leftMax) * plotHeight;
}

function yForCumulative(
  fraction: number,
  baseline: number,
  plotHeight: number
): number {
  return baseline - fraction * plotHeight;
}

function trim(value: number): string {
  return String(Math.round(value * 100) / 100);
}

function round(value: number): string {
  return (Math.round(value * 10) / 10).toString();
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
