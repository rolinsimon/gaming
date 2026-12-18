import { ValueUnit } from '@kumu/global/global-interfaces';

const regexpValueUnit = /^([0-9.]+)\s?(\D+)$/gm;

/**
 * Split a string between value and unit
 * @param toSplit - String to split
 * @returns An object a value and an unit
 */
export const splitValueUnit = (toSplit: string): ValueUnit => {
  const groups = [...toSplit.matchAll(regexpValueUnit)][0];
  return {
    value: +groups[1],
    unit: groups[2],
  };
};
