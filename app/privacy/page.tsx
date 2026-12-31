import type { Metadata } from "next";
import Link from "next/link";
import { MySavedDetails } from "@/components/MySavedDetails";
import { Scene } from "@/components/Scene";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  const contact = process.env.PRIVACY_CONTACT_EMAIL;
  return (
    <>
      <Scene />
      <div className="page">
        <header className="brand">
          <Link href="/">Chitti Bible Kathalu</Link>
          <span lang="te">చిట్టి బైబిల్ కథలు</span>
        </header>
        <main className="glass prose">
          <h1>Your privacy</h1>

          <h2>What we collect</h2>
          <p>
            Your full name, date of birth, location, your consent, and the time you submitted the form.
            To stop abuse, we also keep a scrambled form of your network address for up to 15 minutes.
          </p>

          <h2>How we use it</h2>
          <p>
            Only for the New Year Bible Promise Card. Your card shows your first name, never your date of
            birth or location. We don’t sell your details or use them for marketing. Agreeing to make a card
            is not agreeing to receive messages; we would ask you separately for that.
          </p>

          <h2>Where it is kept</h2>
          <p>
            In a private database that only the Chitti Bible Kathalu team can open. Your browser also
            remembers your card, without your date of birth or location, so you can see it again.
          </p>

          <h2>Children</h2>
          <p>If you are under 18, ask a parent or guardian to fill in the form for you.</p>

          <h2>Delete your details</h2>
          <p>You can delete details for cards made on this device here:</p>
          <MySavedDetails />
          <p>
            Using a different device?{" "}
            {contact ? (
              <>Email <a href={`mailto:${contact}`}>{contact}</a> with the name and location you entered.</>
            ) : (
              <>Contact the Chitti Bible Kathalu channel with the name and location you entered.</>
            )}
          </p>

          <p><Link href="/">Back to the promise card</Link></p>
        </main>
      </div>
    </>
  );
}
