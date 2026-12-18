import { IKmsMockLibrary } from '@kumu/services/comms/protocol/kms/kms-types';

import { baseBlackHole } from '@game/debug/kms/fixtures/base-black-hole';
import { baseBlankStation } from '@game/debug/kms/fixtures/base-blank-station';
import { baseChilli10 } from '@game/debug/kms/fixtures/base-chilli-10';
import { baseChilli25 } from '@game/debug/kms/fixtures/base-chilli-25';
import { baseChilli5 } from '@game/debug/kms/fixtures/base-chilli-5';
import { baseDeadSpin } from '@game/debug/kms/fixtures/base-dead-spin';
import { baseDiagLineWin } from '@game/debug/kms/fixtures/base-diag-line-win';
import { baseLineWin } from '@game/debug/kms/fixtures/base-line-win';
import { baseLineWinScatters } from '@game/debug/kms/fixtures/base-line-win-scatters';
import { baseMaxWinWheelCap } from '@game/debug/kms/fixtures/base-max-win-wheel-cap';
import { baseMaxWinWheelResume } from '@game/debug/kms/fixtures/base-max-win-wheel-resume';
import { baseMultiLineWin } from '@game/debug/kms/fixtures/base-multi-line-win';
import { baseRoyalRemoveAce } from '@game/debug/kms/fixtures/base-royal-remove-ace';
import { baseRoyalRemoveKing } from '@game/debug/kms/fixtures/base-royal-remove-king';
import { baseRoyalRemoveQueen } from '@game/debug/kms/fixtures/base-royal-remove-queen';
import { baseScatterCollectFs } from '@game/debug/kms/fixtures/base-scatter-collect-fs';
import { fsGoldenApple } from '@game/debug/kms/fixtures/fs-golden-apple';
import { fsTrailRoyalRemoveCarryIn } from '@game/debug/kms/fixtures/fs-trail-royal-remove-carry-in';
import { createMock } from '@game/debug/kms/kms-fixture';
import { fsBonusGambleLose } from './fixtures/fs-bonus-gamble-lose';
import { fsBonusGambleWin } from './fixtures/fs-bonus-gamble-win';

export const chompKmsMockLibrary: IKmsMockLibrary = {
  version: 1,
  gameId: 'slot_tikichomp',
  provider: 'kumu',
  mocks: [
    createMock(baseLineWin),
    createMock(baseDiagLineWin),
    createMock(baseMultiLineWin),
    createMock(baseDeadSpin),
    createMock(baseChilli5),
    createMock(baseChilli10),
    createMock(baseChilli25),
    createMock(baseRoyalRemoveAce),
    createMock(baseRoyalRemoveKing),
    createMock(baseRoyalRemoveQueen),
    createMock(baseBlankStation),
    createMock(baseBlackHole),
    createMock(baseLineWinScatters),
    createMock(baseScatterCollectFs),
    createMock(fsTrailRoyalRemoveCarryIn),
    createMock(fsGoldenApple),
    createMock(baseMaxWinWheelResume),
    createMock(baseMaxWinWheelCap),
    createMock(fsBonusGambleWin),
    createMock(fsBonusGambleLose),
  ],
};
