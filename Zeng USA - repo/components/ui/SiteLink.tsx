"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { scrollToTarget } from "@/components/SmoothScroll";

type Props = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  /** A homepage section ("#contact") or a route ("/about"). */
  href: string;
  /** Element to scroll to when it differs from href (e.g. href "#contact", scroll "#inquiry"). */
  scrollTarget?: string;
  /** Runs before navigating (e.g. closing the mobile menu). */
  onNavigate?: () => void;
};

/**
 * Route-aware link for the shared Nav and Footer.
 * On the homepage, section links keep their original smooth-scroll behaviour.
 * On any other page they become "/#section" links, and route links ("/about")
 * navigate client-side (or scroll to top when already on that route).
 */
export default function SiteLink({ href, scrollTarget, onNavigate, children, ...rest }: Props) {
  const pathname = usePathname();
  const isHash = href.startsWith("#");
  const target = scrollTarget ?? href;

  if (isHash && pathname === "/") {
    return (
      <a
        href={href}
        onClick={(e) => {
          if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          onNavigate?.();
          scrollToTarget(target);
        }}
        {...rest}
      >
        {children}
      </a>
    );
  }

  const to = isHash ? `/${target}` : scrollTarget ? `${href.split("#")[0]}${scrollTarget}` : href;
  const [toPath, toHash] = to.split("#");
  return (
    <Link
      href={to}
      onClick={(e) => {
        onNavigate?.();
        if (!isHash && toPath === pathname) {
          // Already on this route: glide to the section (or the top) instead of re-navigating.
          if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          scrollToTarget(toHash ? `#${toHash}` : 0);
        }
      }}
      {...rest}
    >
      {children}
    </Link>
  );
}
