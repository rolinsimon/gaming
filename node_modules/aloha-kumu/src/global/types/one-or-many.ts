// Utility type to require at least one property
export type OneOrMany<T> = {
  [K in keyof T]: Required<Pick<T, K>> & Partial<Omit<T, K>>;
}[keyof T];

// Utility type to require at least one property for x and y
export type XYNumberOneOrMany = number | OneOrMany<{
  x: number;
  y: number;
}>;
