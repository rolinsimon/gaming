export const hsDecodeGrid = (encodedString: string): string[] => {
  const encodedGrid = encodedString.substring(2);
  return encodedGrid.split('').map((char) => `${char.charCodeAt(0) - 40}`);
};
