import {
  ChompWinCeremony,
  IChompRoundWin,
} from '@game/components/chomp-win-ceremony';
import { chompWinCeremonyProps } from '@game/setup/props/chomp-win-ceremony-props';
import { BaseWinCeremony } from '@kumu/components/win-ceremony/base/base-win-ceremony';
import { registry } from '@kumu/registry/registry';
import { KumuWagerResponse } from '@kumu/services/comms/data/kumu-wager-response';
import { EventsService } from '@kumu/services/events/events-service';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { OutgoingVendorEvent } from '@kumu/services/services-enums';
import { promiseDelay } from '@kumu/utils';

/**
 * Adds `amount` to the round win and balance, then counts it up on the win
 * component. In free spins the component shows only the current reveal or
 * respin's win; the Hacksaw UI keeps the round total. The round totals are
 * read before `updateWin`, which tweens the value.
 *
 * @param hold - seconds the amount stays up after a countup with no board
 */
export async function payChompWin(
  wager: KumuWagerResponse,
  amount: number,
  duration?: number,
  hold: number = 0.2,
  cumulative: boolean = true,
  preventCeremony: boolean = false,
): Promise<IChompRoundWin> {
  const financial = registry.getService(GameSettingsService).getFinancial();
  const winCeremony = registry.getComponent(
    BaseWinCeremony,
  ) as ChompWinCeremony;

  const from = cumulative ? financial.getWin() : 0;
  const to = Number((from + amount).toFixed(2));
  void financial.updateWin(cumulative ? to : financial.getWin() + amount);
  void financial.updateBalance(
    Number((financial.getBalance() + amount).toFixed(2)),
  );

  const spin = wager.isInFreeSpins() ? wager.getCurrentSpin() : undefined;
  const base = cumulative ? winCeremony.spinBase(spin, from) : 0;
  const boardPlayed = await winCeremony.countWin(
    Number((from - base).toFixed(2)),
    Number((to - base).toFixed(2)),
    duration,
    chompWinCeremonyProps.tierSegmentDuration,
    chompWinCeremonyProps.finalDelay,
    preventCeremony,
  );
  if (!boardPlayed) {
    await promiseDelay(hold);
    void winCeremony.showWinValue(false);
  }
  registry
    .getService(EventsService)
    .router.emit(OutgoingVendorEvent.onFeatureUpdateTotalWin, {
      totalWin: financial.getWin(),
    });
  return { from, to };
}
