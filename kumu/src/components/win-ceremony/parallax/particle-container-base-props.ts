export const particleContainerBaseProps = {
  label: 'BigwinParticles',
  mutations: [
    {
      global: {
        x: 0,
        y: 0.25,
      },
    },
  ],
  dynamicProperties: {
    position: true,
    scale: false,
    rotation: true,
    color: false,
  },
};
