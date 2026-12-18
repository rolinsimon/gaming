import { AbstractDebugContent } from '@kumu/components/debug-tool/content/abstract-debug-content';
import { renderMathChart } from '@kumu/components/debug-tool/content/math-analysis/math-analysis-chart';
import mathTemplate from '@kumu/components/debug-tool/content/math-analysis/math-analysis-debug-content.html.ejs';
import {
  ATT_HTML_TITLE,
  KumuDebugContentIds,
  KumuMathIds,
} from '@kumu/components/debug-tool/debug-tool-enums';
import { registry } from '@kumu/registry/registry';
import {
  mathAllModesId,
  MathAnalysisService,
  MathAnalysisView,
} from '@kumu/services/debug-tool/math-analysis/math-analysis-service';
import { formatEdge } from '@kumu/services/debug-tool/math-analysis/math-analysis-buckets';
import { renderTemplate } from '@kumu/utils';

export class MathAnalysisDebugContent extends AbstractDebugContent {
  protected math: MathAnalysisService;
  protected modeTabs: HTMLDivElement;
  protected startButton: HTMLButtonElement;
  protected stopButton: HTMLButtonElement;
  protected timeoutInput: HTMLInputElement;
  protected poolTargetInput: HTMLInputElement;
  protected clearButton: HTMLButtonElement;
  protected statusEl: HTMLParagraphElement;
  protected readoutEl: HTMLDivElement;
  protected chartEl: HTMLDivElement;
  protected triggersEl: HTMLDivElement;
  protected manualsEl: HTMLDivElement;
  protected unsubscribe: (() => void) | null = null;

  public init(): void {
    this.render(this.math.getView());
  }

  protected initComponentAndServices(): void {
    this.math = registry.getService(MathAnalysisService);
  }

  protected createContent(): string {
    return renderTemplate(mathTemplate, {
      content_id: KumuDebugContentIds.MATH,
      content_title: ATT_HTML_TITLE,
      mode_tabs: KumuMathIds.MODE_TABS,
      start_id: KumuMathIds.START,
      stop_id: KumuMathIds.STOP,
      timeout_id: KumuMathIds.TIMEOUT,
      pool_target_id: KumuMathIds.POOL_TARGET,
      clear_id: KumuMathIds.CLEAR,
      status_id: KumuMathIds.STATUS,
      readout_id: KumuMathIds.READOUT,
      chart_id: KumuMathIds.CHART,
      triggers_id: KumuMathIds.TRIGGERS,
      manuals_id: KumuMathIds.MANUALS,
    });
  }

  protected initHtmlElements(): void {
    this.modeTabs = this.byId(KumuMathIds.MODE_TABS);
    this.startButton = this.byId(KumuMathIds.START);
    this.stopButton = this.byId(KumuMathIds.STOP);
    this.timeoutInput = this.byId(KumuMathIds.TIMEOUT);
    this.poolTargetInput = this.byId(KumuMathIds.POOL_TARGET);
    this.clearButton = this.byId(KumuMathIds.CLEAR);
    this.statusEl = this.byId(KumuMathIds.STATUS);
    this.readoutEl = this.byId(KumuMathIds.READOUT);
    this.chartEl = this.byId(KumuMathIds.CHART);
    this.triggersEl = this.byId(KumuMathIds.TRIGGERS);
    this.manualsEl = this.byId(KumuMathIds.MANUALS);
  }

  protected createListeners(): void {
    this.startButton.addEventListener('click', () => {
      const modeId = this.math.getView().selectedModeId;
      if (!modeId) {
        return;
      }
      this.math.start(modeId);
    });
    this.stopButton.addEventListener('click', () => this.math.stop());
    this.clearButton.addEventListener('click', () => {
      const modeId = this.math.getView().selectedModeId;
      if (modeId) {
        this.math.clear(modeId);
      }
    });
    this.timeoutInput.addEventListener('change', () => {
      this.math.setTimeoutMs(Number(this.timeoutInput.value));
    });
    this.poolTargetInput.addEventListener('change', () => {
      this.math.setPoolTarget(Number(this.poolTargetInput.value));
    });
    this.unsubscribe = this.math.subscribe((view) => this.render(view));
  }

  protected render(view: MathAnalysisView): void {
    const allActive =
      view.selectedModeId === mathAllModesId
        ? 'border-green-400 text-green-300'
        : 'border-transparent text-gray-300';
    const allTab = `<button type="button" data-math-mode="${mathAllModesId}" class="px-3 py-1 text-sm border-b-2 ${allActive}" title="Play every mode, one after another, until each pool reaches the target.">ALL</button>`;
    this.modeTabs.innerHTML =
      allTab +
      view.modes
        .map((mode) => {
          const active =
            mode.id === view.selectedModeId
              ? 'border-green-400 text-green-300'
              : 'border-transparent text-gray-300';
          return `<button type="button" data-math-mode="${escapeAttr(mode.id)}" class="px-3 py-1 text-sm border-b-2 ${active}">${escapeText(mode.label)}</button>`;
        })
        .join('');

    this.modeTabs.querySelectorAll('button[data-math-mode]').forEach((button) => {
      button.addEventListener('click', () => {
        const modeId = (button as HTMLButtonElement).dataset.mathMode;
        if (modeId) {
          this.math.selectMode(modeId);
        }
      });
    });

    this.startButton.disabled = view.sampling || view.modes.length === 0;
    this.stopButton.disabled = !view.sampling;
    if (document.activeElement !== this.timeoutInput) {
      this.timeoutInput.value = String(view.timeoutMs);
    }
    if (document.activeElement !== this.poolTargetInput) {
      this.poolTargetInput.value = String(view.poolTarget);
    }
    this.statusEl.textContent = view.status;

    const mode = view.mode;
    if (!mode) {
      this.readoutEl.textContent = 'Waiting for init to register modes.';
      this.chartEl.innerHTML = '';
      this.triggersEl.innerHTML = '';
      this.manualsEl.innerHTML = '';
      return;
    }

    const cap =
      view.maxWinMultiplier === null
        ? 'not set'
        : `${formatEdge(view.maxWinMultiplier)}x`;
    this.readoutEl.innerHTML = [
      stat('Rounds', String(mode.rounds)),
      stat('RTP%', percent(mode.rtp), 'Return to player'),
      stat('HR%', percent(mode.hitRate), 'Hit rate'),
      stat(
        'BE%',
        rateOrDash(mode.breakEvenRate),
        'Break even, rounds whose win covered the stake'
      ),
      stat('ZR%', percent(mode.zeroRate), 'Zero rate'),
      stat(
        'Std Dev',
        mode.stdDev === null ? '—' : mode.stdDev.toFixed(2),
        'Standard deviation of win / stake'
      ),
      stat(
        'Max win',
        `${formatEdge(mode.observedMax)}x / ${cap}, hits ${mode.maxWinHits}`
      ),
    ].join('');

    const maxLabel =
      view.maxWinMultiplier === null
        ? null
        : formatEdge(view.maxWinMultiplier);
    this.chartEl.innerHTML = renderMathChart(
      `Payout Distribution - ${mode.label} (base-bet units)`,
      mode.pots,
      maxLabel
    );

    const rows = mode.triggers
      .map(
        (trigger) =>
          `<tr><td class="pr-4 py-1">${escapeText(trigger.label)}</td><td class="pr-4">${trigger.count}</td><td>${percent(trigger.rate)}</td></tr>`
      )
      .join('');
    this.triggersEl.innerHTML = `<table class="text-sm text-right"><thead><tr class="text-gray-400"><th class="pr-4 text-left">Feature</th><th class="pr-4">Count</th><th>Rate</th></tr></thead><tbody>${rows}</tbody></table>`;

    const manualRows = mode.manuals
      .map(
        (metric) =>
          `<tr title="${escapeAttr(metric.title)}"><td class="pr-4 py-1">${escapeText(metric.label)}</td><td class="pr-4">${metric.count}</td><td class="pr-4">${metric.total}</td><td>${percent(metric.rate)}</td></tr>`
      )
      .join('');
    this.manualsEl.innerHTML = mode.manuals.length
      ? `<table class="text-sm text-right"><thead><tr class="text-gray-400"><th class="pr-4 text-left">Manual</th><th class="pr-4">Count</th><th class="pr-4">Of</th><th>Rate</th></tr></thead><tbody>${manualRows}</tbody></table>`
      : '';
  }

  protected byId<T extends HTMLElement>(id: string): T {
    const element = this.content.querySelector(`#${id}`);
    if (!(element instanceof HTMLElement)) {
      throw new Error(`[MathAnalysis] Missing element #${id}`);
    }
    return element as T;
  }
}

function stat(label: string, value: string, title?: string): string {
  const titleAttr = title ? ` title="${escapeAttr(title)}"` : '';
  return `<span${titleAttr}><span class="text-gray-400">${escapeText(label)}</span> ${escapeText(value)}</span>`;
}

function percent(fraction: number): string {
  return `${(fraction * 100).toFixed(2)}%`;
}

function rateOrDash(fraction: number | null): string {
  return fraction === null ? '—' : percent(fraction);
}

function escapeText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeAttr(value: string): string {
  return escapeText(value).replace(/"/g, '&quot;');
}
