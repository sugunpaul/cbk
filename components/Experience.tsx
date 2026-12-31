"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { rememberCard, savedCards } from "@/lib/saved-cards";
import type { PromiseCard } from "@/lib/types";
import { DetailsForm } from "./DetailsForm";
import { PromiseReveal } from "./PromiseReveal";
import { SealedCard } from "./SealedCard";

type Step = "landing" | "form" | "card";

export function Experience() {
  const [step, setStep] = useState<Step>("landing");
  const [card, setCard] = useState<PromiseCard | null>(null);
  const [saved, setSaved] = useState<PromiseCard | null>(null);

  useEffect(() => {
    setSaved(savedCards()[0] ?? null);
    // The phone's back button returns to the landing page instead of leaving the site.
    const onBack = () => setStep("landing");
    window.addEventListener("popstate", onBack);
    return () => window.removeEventListener("popstate", onBack);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);

  function open(next: "form" | "card") {
    if (step === "landing") window.history.pushState(null, "");
    setStep(next);
  }

  function reveal(next: PromiseCard) {
    rememberCard(next);
    setSaved(next);
    setCard(next);
    setStep("card");
  }

  return (
    <div className="page">
      <header className="brand">
        <span>Chitti Bible Kathalu</span>
        <span lang="te">చిట్టి బైబిల్ కథలు</span>
      </header>

      {step === "landing" && (
        <main className="landing">
          <div className="landing-text">
            <p className="greeting" lang="te">నూతన సంవత్సర శుభాకాంక్షలు</p>
            <h1>Your Bible promise for 2027</h1>
            <p className="lead">Begin the new year with God’s word, on a card that carries your name.</p>
          </div>
          <div className="landing-card"><SealedCard /></div>
          <div className="landing-action">
            <button type="button" className="gold-button" onClick={() => open("form")}>
              Open my promise card
            </button>
            {saved && (
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  setCard(saved);
                  open("card");
                }}
              >
                See {saved.firstName}’s saved card
              </button>
            )}
          </div>
        </main>
      )}

      {step === "form" && <DetailsForm onSaved={reveal} />}

      {step === "card" && card && (
        <PromiseReveal
          key={card.deleteToken ?? card.firstName}
          card={card}
          onAnother={() => setStep("form")}
          onHome={() => window.history.back()}
        />
      )}

      <footer className="foot">
        <Link href="/privacy">Privacy and deleting your details</Link>
      </footer>
    </div>
  );
}
