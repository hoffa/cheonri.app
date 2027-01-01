// Outer layers replace covered cloth so a skirt or jacket cannot poke through.
export const coats = {
  none: null,
  vest: { color: 0x8e5147, edge: 0x583c3a, tie: 0xe3bb8c, cut: "vest" },
  cream: { color: 0xded3b9, edge: 0xb6a687, tie: 0x785a45, cut: "robe" },
  ink: { color: 0x3f5469, edge: 0x303746, tie: 0xadbfc3, cut: "robe" },
  pine: { color: 0x386057, edge: 0x263d3c, tie: 0xdab486, cut: "winter" },
  plum: { color: 0x794354, edge: 0x502c3c, tie: 0xffdeb1, cut: "winter" },
} as const;
export const wraps = {
  none: null,
  ivory: { cloth: 0xffead0, edge: 0xc9ac8d },
  red: { cloth: 0xb24041, edge: 0x782933 },
  lake: { cloth: 0x537d94, edge: 0x32495e },
} as const;
export const shoes = {
  leather: { upper: 0x482f3a, sole: 0x322331, edge: 0x442838 },
  straw: { upper: 0xc39857, sole: 0x745033, edge: 0xedd18b },
  cloth: { upper: 0xede2c9, sole: 0x745d4a, edge: 0x9b8b7c },
  red: { upper: 0xa63036, sole: 0x4e272a, edge: 0xe8bb75 },
  jade: { upper: 0x407d79, sole: 0x263946, edge: 0xecbd82 },
} as const;
export const hairColors = {
  ink: 0x241d2b,
  chestnut: 0x4c302c,
  ash: 0x736c73,
  silver: 0xd7d3c9,
};
