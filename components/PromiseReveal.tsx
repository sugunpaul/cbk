"use client";

import { useEffect, useRef, useState } from "react";
import { CARD_HEIGHT, CARD_WIDTH, drawPromiseCard } from "@/lib/draw-card";
import type { PromiseCard } from "@/lib/types";
import { SealedCard } from "./SealedCard";

const FILE_NAME = "chitti-bible-kathalu-promise-2027.png";

type Props = { card: PromiseCard; onAnother: () => void; onHome: () => void };

export function PromiseReveal({ card, onAnother, onHome }: Props) {
  const [image, setImage] = useState<{ url: string; file: File } | null>(null);
  const [message, setMessage] = useState(
    card.alreadyMade ? "You already have your 2027 card, so here it is again. Each person gets one card." : "",
  );
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    let url = "";
    let cancelled = false;
    setFailed(false);
    drawPromiseCard(card)
      .then((blob) => {
        if (cancelled) return;
        url = URL.createObjectURL(blob);
        setImage({ url, file: new File([blob], FILE_NAME, { type: "image/png" }) });
      })
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [card, attempt]);

  useEffect(() => heading.current?.focus({ preventScroll: true }), []);

  const { promise, firstName } = card;
  const shareText = `My Bible promise for 2027: ${promise.referenceTe} (${promise.reference}). Open yours with Chitti Bible Kathalu:`;

  async function share() {
    if (!image) return;
    const link = window.location.origin;
    try {
      if (navigator.canShare?.({ files: [image.file] })) {
        await navigator.share({ files: [image.file], text: `${shareText} ${link}` });
      } else if (navigator.share) {
        await navigator.share({ text: shareText, url: link });
      } else {
        await navigator.clipboard.writeText(`${shareText} ${link}`);
        setMessage("Message copied. Download the card and paste the message with it.");
      }
    } catch (error) {
      if ((error as Error).name !== "AbortError") {
        setMessage("Sharing isn't available in this browser. Download the card and share it from your gallery.");
      }
    }
  }

  return (
    <main className="reveal">
      <h1 ref={heading} tabIndex={-1} className="sr-only">Your 2027 promise card</h1>
      <div className={`flip${image ? " is-open" : ""}`}>
        <div className="flip-inner">
          <div className="flip-back"><SealedCard /></div>
          <div className="flip-front">
            {image && (
              <img
                src={image.url}
                width={CARD_WIDTH}
                height={CARD_HEIGHT}
                alt={`Dear ${firstName}, may God’s promises guide your journey in 2027. ${promise.te} ${promise.referenceTe}. ${promise.en} ${promise.reference}. Chitti Bible Kathalu.`}
              />
            )}
          </div>
        </div>
      </div>

      <div className="reveal-actions">
        {failed ? (
          <>
            <p>Your details are saved, but the card image didn’t load.</p>
            <button type="button" className="gold-button" onClick={() => setAttempt(attempt + 1)}>Show my card</button>
          </>
        ) : (
          <>
            <a className="gold-button" href={image?.url} download={FILE_NAME} aria-disabled={!image}>Download card</a>
            <button type="button" className="glass-button" onClick={share} disabled={!image}>Share card</button>
            <p className="hint">If the download doesn’t start, press and hold the card to save it.</p>
          </>
        )}
        <p className="reveal-message" role="status">{message}</p>
        <div className="reveal-more">
          <button type="button" className="text-button" onClick={onAnother}>Card for someone else</button>
          <button type="button" className="text-button" onClick={onHome}>Home page</button>
        </div>
      </div>
    </main>
  );
}
