export const Lerp = (start: number, end: number, amount: number): number => {
  return start + (end - start) * amount;
};
