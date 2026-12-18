 
export const coinEmitterBaseProps: any = {
  label: 'BigWinEmitter-Coins',
  emit: false,
  anim: {
    textures: [],
    fps: 20,
  },
  spawn: {
    frequency: 0.2,
    lifeSpan: 2,
    speed: {
      min: {
        x: -1,
        y: -10,
      },
      max: {
        x: -5,
        y: -15,
      },
    },
    rect: {
      x: 0,
      y: 0,
      width: 10,
      height: 200,
    },
    rotation: {
      min: -0.25,
      max: 0.25,
    },
    scaling: {
      from: {
        x: 0.5,
        y: 0.5,
      },
      to: {
        x: 1,
        y: 1,
      },
      duration: 1,
    },
  },
};
