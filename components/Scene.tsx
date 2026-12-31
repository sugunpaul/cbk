/** The first sunrise of the year, fixed behind every step. */
export function Scene() {
  return (
    <div className="scene" aria-hidden="true">
      <div className="scene-stars" />
      <div className="scene-sun" />
      <svg viewBox="0 0 1440 420" preserveAspectRatio="none">
        <path fill="#8a5a55" opacity=".75" d="M0 210 C160 150 260 190 400 160 S660 90 800 140 1060 200 1180 150 1360 130 1440 170 V420 H0Z" />
        <path fill="#4b4653" d="M0 270 C140 220 300 250 460 230 S760 180 930 235 1250 270 1440 220 V420 H0Z" />
        <path fill="#1e3342" d="M0 330 C200 270 380 320 560 300 S900 270 1080 315 1320 320 1440 290 V420 H0Z" />
        <path fill="#0a1d29" d="M0 385 C240 340 420 380 700 360 S1200 350 1440 372 V420 H0Z" />
      </svg>
    </div>
  );
}
