"use client";

import { useEffect, useState } from "react";
import { savedCards } from "@/lib/saved-cards";
import type { PromiseCard } from "@/lib/types";
import { deleteDetails } from "./delete-details";

export function MySavedDetails() {
  const [cards, setCards] = useState<PromiseCard[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const refresh = () => setCards(savedCards().filter((card) => card.deleteToken));
  useEffect(refresh, []);

  async function remove(card: PromiseCard) {
    if (!window.confirm(`Permanently delete the details saved for ${card.firstName}?`)) return;
    setBusy(true);
    const error = await deleteDetails(card.deleteToken!);
    setBusy(false);
    setMessage(error ?? `The details for ${card.firstName} were deleted.`);
    refresh();
  }

  return (
    <>
      {cards.length === 0 ? (
        <p>No cards made on this device were found.</p>
      ) : (
        <ul className="my-details">
          {cards.map((card) => (
            <li key={card.deleteToken}>
              <span>{card.firstName}, {card.promise.reference}</span>
              <button type="button" className="glass-button" disabled={busy} onClick={() => remove(card)}>
                Delete details
              </button>
            </li>
          ))}
        </ul>
      )}
      <p role="status">{message}</p>
    </>
  );
}
