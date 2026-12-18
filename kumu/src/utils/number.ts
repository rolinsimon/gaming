const limitToRange = (min: number, max: number, num: number): number => {
  return Math.max(min, Math.min(max, num));
};

const randomRangeInt = (min: number, max: number): number => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

const randomRangeFloat = (min: number, max: number) => {
  return Math.random() * (max - min) + min;
};

export { limitToRange, randomRangeFloat, randomRangeInt };
