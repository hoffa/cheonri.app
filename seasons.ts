export const seasons = ["spring", "summer", "autumn", "winter"] as const;
export type Season = (typeof seasons)[number];

export const scenery = {
  spring: {
    grass: "#9cb46b",
    flecks: ["#98b066", "#a4b96c", "#b4c978", "#87a35f"],
    plum: [0xd66c78, 0xffabb0, 0xffd9c2],
    litter: "#ffd2b9",
    path: "#d8b784",
  },
  summer: {
    grass: "#7fa859",
    flecks: ["#78a052", "#91b95e", "#a5c873", "#70974f"],
    plum: [0x396833, 0x699c42, 0xa1bf57],
    litter: "#b2c963",
    path: "#d4ae77",
  },
  autumn: {
    grass: "#c6a353",
    flecks: ["#cca953", "#d9b363", "#eac575", "#b19048"],
    plum: [0x942e22, 0xd95124, 0xff9a29],
    litter: "#ce4e24",
    path: "#deb887",
  },
  winter: {
    grass: "#dae5ee",
    flecks: ["#d5dfe9", "#e6eff6", "#f9fcff", "#c1d4e6"],
    plum: [0x8296ae, 0xd1deef, 0xffffff],
    litter: "#faffff",
    path: "#bfae9d",
  },
} as const;
