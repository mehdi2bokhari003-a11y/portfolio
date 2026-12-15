"use client";
/**
 * In-page link (#work, #contact…) that scrolls with Lenis when it is active,
 * and with the browser otherwise. Keyboard focus moves to the target section.
 */
import { useRouter } from "next/navigation";
import { useLang } from "@/components/providers/LangProvider";
import { useLenis } from "@/components/providers/SmoothScroll";
import { paths } from "@/lib/lang";

type Props = React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: `#${string}` };

export function AnchorLink({ href, onClick, children, ...rest }: Props) {
  const lang = useLang();
  const lenis = useLenis();
  const router = useRouter();

  function handleClick(e: React.MouseEvent<HTMLAnchorElement>) {
    onClick?.(e);
    const target = document.querySelector<HTMLElement>(href);
    e.preventDefault();
    if (!target) {
      // Section not on this page (e.g. from /legal): go to it on the home page
      router.push(`${paths.home[lang]}${href}`);
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (lenis) lenis.scrollTo(target, { duration: 1.2 });
    else target.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    // Accessibility: keyboard and screen-reader users land on the section
    target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    history.replaceState(null, "", href);
  }

  return (
    <a href={href} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
