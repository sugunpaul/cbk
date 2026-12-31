import type { PromiseCard } from "./types";

// Cards made on this device, so a refresh doesn't lose them and people can delete
// their details later. Date of birth and location are never kept here.
const KEY = "cbk-cards";
const MAX = 10;

export function savedCards(): PromiseCard[] {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((card) => card?.firstName && card?.promise) : [];
  } catch {
    return [];
  }
}

function store(cards: PromiseCard[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(cards.slice(0, MAX)));
  } catch {
    // Private browsing can block storage. The card still works without it.
  }
}

export function rememberCard({ alreadyMade, ...card }: PromiseCard) {
  const same = (other: PromiseCard) =>
    other.firstName === card.firstName && other.promise.reference === card.promise.reference;
  const cards = savedCards();
  // A repeat visit has no delete token, so keep the one from the first visit.
  const known = alreadyMade ? cards.find(same) : undefined;
  store([known ?? card, ...cards.filter((other) => other !== known)]);
}

export function forgetCard(token: string) {
  store(savedCards().filter((card) => card.deleteToken !== token));
}
