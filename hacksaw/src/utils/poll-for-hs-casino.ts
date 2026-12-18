export const pollForHacksawCasino = async (): Promise<any> => {
  const hsCasino = window.hacksawCasino;
  if (!hsCasino) {
    await new Promise((resolve) => setTimeout(resolve, 100));
    return pollForHacksawCasino();
  }
  return hsCasino;
};
