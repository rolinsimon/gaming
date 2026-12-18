/**
 * Main function to add click listener
 * @param target - Element to add Listener to
 * @param callback - Function to call on click
 */
export const addKumuClickListeners = async (
  target: HTMLElement | SVGElement,
  callback: (event: Event) => void
): Promise<void> => {
  target.addEventListener('click', (event) => {
    callback(event);
  });
  // Seems useless and click is better if scrolling is needed at the same time
  // target.addEventListener('touchend', (event) => {
  //   callback(event);
  // });
};
