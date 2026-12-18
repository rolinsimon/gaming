 

export const enumHasKey = (value: string, enumObject: any): boolean => {
  if (value === undefined || value === '') {
    return undefined;
  }
  return Object.keys(enumObject).indexOf(value) !== -1;
};

export const getEnumKeyNameFromValue = (
  value: string,
  enumObject: any
): string => {
  if (value === undefined || value === '') {
    return undefined;
  }
  return Object.keys(enumObject)[Object.values(enumObject).indexOf(value)];
};

export const getEnumKeyNameFromIndex = (
  index: number,
  enumObject: any
): string => {
  return Object.keys(enumObject)[index];
};
