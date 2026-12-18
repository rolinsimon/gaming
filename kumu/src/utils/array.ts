const wrappedIndex = (index: number, length: number) => {
  if (length === 0) {
    return 0;
  }
  const i = index % length;
  if (i < 0) {
    return length + i;
  } else if (i >= length) {
    return i - length;
  }
  return i;
};

export { wrappedIndex };
