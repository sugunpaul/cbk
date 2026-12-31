import type { CSSProperties } from "react";

/** The closed card. Holds no promise, because none has been chosen yet. */
export function SealedCard() {
  return (
    <div className="sealed" aria-hidden="true">
      <div className="sealed-frame">
        <svg className="sealed-rays" viewBox="0 0 300 160">
          {Array.from({ length: 25 }, (_, i) => {
            const angle = Math.PI * (i / 24);
            const outer = i % 2 ? 108 : 138;
            const point = (r: number) =>
              `${(150 - Math.cos(angle) * r).toFixed(1)} ${(150 - Math.sin(angle) * r).toFixed(1)}`;
            // --ray counts outward from the middle, so the landing page can draw them in turn.
            const style = { "--ray": Math.abs(i - 12) } as CSSProperties;
            return <path key={i} className="ray" pathLength={1} style={style} d={`M${point(62)} L${point(outer)}`} />;
          })}
          <path d="M100 150 A50 50 0 0 1 200 150" />
          <path d="M20 150 H280" />
        </svg>
        <span className="sealed-year">2027</span>
        <span className="sealed-te" lang="te">దేవుని వాగ్దానం</span>
        <span className="sealed-brand">Chitti Bible Kathalu</span>
      </div>
      <div className="sealed-ribbon" />
      <div className="sealed-wax">
        <svg viewBox="0 0 40 40"><path d="M20 9 V31 M12.5 16.5 H27.5" /></svg>
      </div>
    </div>
  );
}
