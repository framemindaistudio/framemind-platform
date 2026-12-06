/** Every carousel story: BasketOS first (newest), then the original ten, 5 styles each. */
import { CLASS, DORM, FIT, TABLE, TRADE } from "./stories-a";
import { DEAL, GLOW, SAMPLE, SMILE, TOKEN } from "./stories-b";
import { BASKET } from "./stories-c";
import type { IndustryStories } from "./types";

export const CAROUSELS: IndustryStories[] = [BASKET, TRADE, TABLE, FIT, DORM, CLASS, DEAL, TOKEN, SMILE, SAMPLE, GLOW];

export * from "./types";
