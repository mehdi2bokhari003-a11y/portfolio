/**
 * StraitDrive logo: the S of the name drawn as a road bend (pink), in a rounded frame, and the
 * name in capitals with DRIVE in pink. The frame and STRAIT follow the text colour
 * (currentColor), so the same logo works on the photo (white) and on the cream page (ink).
 */
const S = "M34 14H21a6 6 0 0 0 0 12h6a6 6 0 0 1 0 12H14";

/** The mark alone (tab icon, chat avatar). `pink`: the S colour, lighter on dark backgrounds. */
export function LogoMark({
  size = 32,
  pink = "#C2507A",
  className = "",
}: {
  size?: number;
  pink?: string;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <rect
        x="1.5"
        y="1.5"
        width="45"
        height="45"
        rx="12"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      />
      <path
        d={S}
        fill="none"
        stroke={pink}
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Mark + name. `dark`: on a dark background (lighter pink for contrast). */
export function Logo({
  dark = false,
  size = 32,
  className = "",
}: {
  dark?: boolean;
  size?: number;
  className?: string;
}) {
  const pink = dark ? "#F2A7C3" : "#C2507A";
  return (
    <span
      className={`inline-flex items-center gap-2.5 font-sd-display font-bold tracking-[.06em] uppercase ${className}`}
    >
      <LogoMark size={size} pink={pink} />
      <span>
        Strait
        <span style={{ color: dark ? pink : "var(--color-sd-accent-ink)" }}>
          Drive
        </span>
      </span>
    </span>
  );
}
