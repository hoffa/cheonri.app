import { lines, names } from "../content/market.ts";
import { buy, goods, price, prices, useBowl } from "./inventory.ts";
import type { Context, Menu } from "./actions.ts";

export function market(
  { state, activity, hour }: Context,
  menu: Menu,
  advance: (hour: number) => void,
) {
  if (activity !== "market") {
    return;
  }
  const bag = state.inventory;
  const bowl = bag.carried;
  if (bowl) {
    const amount = String(price(bowl));
    menu.actions.push({
      label: { en: "Sell for " + amount + " coins", ko: amount + "문에 팔기" },
      command: "sell",
      run: () => (useBowl(bag, bowl.id, "sell") ? lines.sale : undefined),
    });
  }
  for (const item of goods) {
    const cost = prices[item];
    if (bag.goods[item] || bag.coins < cost) {
      continue;
    }
    const unit = cost === 1 ? " coin" : " coins";
    menu.actions.push({
      label: {
        en: "Buy " + names[item].en + " · " + String(cost) + unit,
        ko: names[item].ko + " 사기 · " + String(cost) + "문",
      },
      command: `buy-${item}`,
      run() {
        if (!buy(bag, item)) {
          return undefined;
        }
        return item === "yakgwa" ? lines.sweet : lines.tea;
      },
    });
  }
  if (hour < 18.75) {
    menu.actions.push({
      label: lines.dusk,
      command: "dusk",
      run() {
        advance(18.75);
        return lines.evening;
      },
    });
  }
}
