"use client";
/** Under the hero: what the agency promises, in 4 short guarantees. */
import { useI18n } from "./I18n";

const ICONS = [
  // Pick-up place
  "M12 21s-7-5.6-7-11a7 7 0 0 1 14 0c0 5.4-7 11-7 11Z M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  // Deposit
  "M12 3 4 6v6c0 4.4 3.4 8.2 8 9 4.6-.8 8-4.6 8-9V6l-8-3Z M9 12l2 2 4-4",
  // Pay at the desk
  "M3 7h18v10H3z M3 10h18 M7 14h3",
  // WhatsApp help
  "M4 20l1.4-4.2A8 8 0 1 1 8.6 19L4 20Z M9 10h6 M9 13.5h4",
];

export function Trust() {
  const { t } = useI18n();
  return (
    <section
      aria-label={t.trust.label}
      className="border-b border-sd-line bg-white px-4 py-6 md:px-14"
    >
      <ul className="mx-auto grid max-w-[1328px] list-none gap-x-8 gap-y-5 p-0 sm:grid-cols-2 lg:grid-cols-4">
        {t.trust.items.map((it, i) => (
          <li key={it.title} className="flex items-start gap-3">
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="mt-0.5 size-6 shrink-0 fill-none stroke-sd-accent-ink"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d={ICONS[i]} />
            </svg>
            <div>
              <p className="m-0 font-sd-display text-base font-bold">
                {it.title}
              </p>
              <p className="m-0 mt-0.5 text-sm text-sd-mute">{it.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
