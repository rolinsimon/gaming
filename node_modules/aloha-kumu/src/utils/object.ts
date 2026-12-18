const isObject = (item: unknown) => {
  return item && typeof item === 'object' && !Array.isArray(item);
};

 
const deepMerge = (target: any, ...sources: any[]): any => {
  if (!sources.length) return target;
  const source = sources.shift();

  if (isObject(target) && isObject(source)) {
    for (const key in source) {
      const sourceVal = source[key];
      const targetVal = target[key];

      if (isObject(sourceVal)) {
        if (!isObject(targetVal)) {
          target[key] = {};
        }
        deepMerge(target[key], sourceVal);
      } else {
        target[key] = sourceVal;
      }
    }
  }

  return deepMerge(target, ...sources);
};

export { isObject, deepMerge };
