import { AnimsDebugContent } from '@kumu/components/debug-tool/content/anims-debug-content';
import { AudioDebugContent } from '@kumu/components/debug-tool/content/audio-debug-content';
import { CheatToolContent } from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-content';
import { CommsDebugContent } from '@kumu/components/debug-tool/content/comm-debug-content';
import { ForceDebugContent } from '@kumu/components/debug-tool/content/force-debug-content';
import { InfoDebugContent } from '@kumu/components/debug-tool/content/info-debug-content';
import { KmsMocksFactory } from '@kumu/components/debug-tool/content/kms-mocks-factory';
import { MathAnalysisDebugContent } from '@kumu/components/debug-tool/content/math-analysis/math-analysis-debug-content';
import { StatesDebugContent } from '@kumu/components/debug-tool/content/states-debug-content';
import { TestingDebugContent } from '@kumu/components/debug-tool/content/testing-debug-content';
import { AutoplayContent } from '@kumu/components/html/menu/content/autoplay-content';
import { ButtonsContent } from '@kumu/components/html/menu/content/buttons-content';
import { BuyBonusContent } from '@kumu/components/html/menu/content/buy-bonus-content';
import { PaytableContent } from '@kumu/components/html/menu/content/paytable-content';
import { RulesContent } from '@kumu/components/html/menu/content/rules-content';
import { SettingsContent } from '@kumu/components/html/menu/content/settings-content';
import { HtmlPopupDefaultContent } from '@kumu/components/html/popup/html-popup-default-content';
import {
  KumuDebugContents,
  KumuMenuContents,
  KumuPopups,
} from '@kumu/core-enums';
import { registry } from '@kumu/registry/registry';

export const registerKumuClasses = () => {
  registerPopups();
  registerMenuContents();
  if (__DEBUG__ || __STAGING__) {
    registerDebugContents();
  }
};

const registerPopups = () => {
  registry.addClass(KumuPopups.INTRO, HtmlPopupDefaultContent);
  registry.addClass(KumuPopups.START_FREE_SPINS, HtmlPopupDefaultContent);
  registry.addClass(KumuPopups.END_FREE_SPINS, HtmlPopupDefaultContent);
  registry.addClass(KumuPopups.EXTRA_FREE_SPINS, HtmlPopupDefaultContent);
  registry.addClass(KumuPopups.MAX_WIN, HtmlPopupDefaultContent);
};

const registerMenuContents = () => {
  registry.addClass(KumuMenuContents.BUTTONS, ButtonsContent);
  registry.addClass(KumuMenuContents.RULES, RulesContent);
  registry.addClass(KumuMenuContents.SETTINGS, SettingsContent);
  registry.addClass(KumuMenuContents.AUTOPLAY, AutoplayContent);
  registry.addClass(KumuMenuContents.BUY_BONUS, BuyBonusContent);
  registry.addClass(KumuMenuContents.PAYTABLE, PaytableContent);
};

const registerDebugContents = () => {
  if (__DEBUG__ || __STAGING__) {
    registry.addClass(KumuDebugContents.COMMS, CommsDebugContent);
    registry.addClass(KumuDebugContents.FORCE, ForceDebugContent);
    registry.addClass(KumuDebugContents.ANIMS, AnimsDebugContent);
    registry.addClass(KumuDebugContents.STATES, StatesDebugContent);
    registry.addClass(KumuDebugContents.TESTING, TestingDebugContent);
    registry.addClass(KumuDebugContents.AUDIO, AudioDebugContent);
    registry.addClass(KumuDebugContents.INFO, InfoDebugContent);
    registry.addClass(KumuDebugContents.MATH, MathAnalysisDebugContent);
    registry.addClass(KumuDebugContents.CHEAT_TOOL, CheatToolContent);
    if (__KMS__) {
      registry.addClass(KumuDebugContents.KMS_MOCK_FACTORY, KmsMocksFactory);
    }
  }
};
