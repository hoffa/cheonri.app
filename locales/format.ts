import type { Language, Line } from "./index.ts";

// Construct Intl objects once per locale, never in a game update.
function numbers(locale: Language) {
  const digits = new Intl.NumberFormat(locale);
  const pair = new Intl.NumberFormat(locale, {
    minimumIntegerDigits: 2,
    useGrouping: false,
  });
  const plurals = new Intl.PluralRules(locale);

  return {
    number: (value: number) => digits.format(value),
    plural: (count: number) => plurals.select(count),
    progress(step: number, total: number) {
      return digits.format(step) + " / " + digits.format(total);
    },

    clock(minutes: number) {
      return (
        pair.format(Math.floor(minutes / 60) % 24) +
        ":" +
        pair.format(minutes % 60)
      );
    },

    metres(distance: number) {
      return digits.format(distance) + " m";
    },
  };
}

type Format = ReturnType<typeof numbers> & {
  coins(count: number): string;
  day(day: number): string;
  summit: string;
  path: string;
  walkHome: string;
  walkTo(name: string): string;
  stop: string;
  buy(name: string, cost: number): string;
  sell(price: number): string;
  deliver(name: string, pay: number): string;
  carry(name: string, pay: number): string;
  giftFish(name: string): string;
  glaze(price: number): string;
  sortPaper(hours: number, pay: number): string;
  bowl(glazed: boolean, score: number): string;
};

const english = numbers("en");
const korean = numbers("ko");
export const formats: Record<Language, Format> = {
  en: {
    ...english,
    sortPaper(hours, pay) {
      const duration =
        english.number(hours) +
        (english.plural(hours) === "one" ? " hour" : " hours");

      return "Sort paper · " + duration + " · +" + this.coins(pay);
    },

    coins(count) {
      return (
        english.number(count) +
        (english.plural(count) === "one" ? " coin" : " coins")
      );
    },
    day: (day) => "Day " + english.number(day),
    summit: "△ Summit",
    path: "Path",
    walkHome: "Walk home",
    walkTo: (name) => "Walk to " + name,
    stop: "Stop walking",
    buy(name, cost) {
      return "Buy " + name + " · " + this.coins(cost);
    },

    sell(price) {
      return "Sell for " + this.coins(price);
    },

    deliver(name, pay) {
      return "Deliver " + name.toLowerCase() + " · +" + this.coins(pay);
    },

    carry(name, pay) {
      return "Carry " + name.toLowerCase() + " · " + this.coins(pay);
    },
    giftFish: (name) => "Give Mother the " + name.toLowerCase(),
    glaze(price) {
      return "Jade glaze · " + this.coins(price);
    },
    bowl: (glazed, score) =>
      (glazed ? "Jade bowl" : "Clay bowl") +
      " · " +
      english.number(score) +
      "/100",
  },
  ko: {
    ...korean,
    sortPaper(hours, pay) {
      const duration = hours === 1 ? "한 시간" : korean.number(hours) + "시간";

      return "한지 고르기 · " + duration + " · +" + this.coins(pay);
    },
    coins: (count) => korean.number(count) + "문",
    day: (day) => korean.number(day) + "일째",
    summit: "△ 정상까지",
    path: "길",
    walkHome: "집까지 걷기",
    walkTo: (name) => name + "까지 걷기",
    stop: "걷기 중지",
    buy(name, cost) {
      return name + " 사기 · " + this.coins(cost);
    },

    sell(price) {
      return this.coins(price) + "에 팔기";
    },

    deliver(name, pay) {
      return name + " 전하기 · +" + this.coins(pay);
    },

    carry(name, pay) {
      return name + " 배달 맡기 · " + this.coins(pay);
    },
    giftFish: (name) => "어머니께 " + name + " 드리기",
    glaze(price) {
      return "비취빛 유약 · " + this.coins(price);
    },
    bowl: (glazed, score) =>
      (glazed ? "비취빛 그릇" : "토기") + " · " + korean.number(score) + "/100",
  },
};

// Dialogue options are defined before a player picks a language.
export function localized(
  render: (format: Format, lang: Language) => string,
): Line {
  return { en: render(formats.en, "en"), ko: render(formats.ko, "ko") };
}
