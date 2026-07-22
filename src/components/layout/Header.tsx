"use client";

import { useEffect, useRef, useState } from "react";

import { ScrollProgress } from "@/components/layout/ScrollProgress";
import type { NavigationItem } from "@/types/trip";

type HeaderProps = {
  siteName: string;
  navigation?: NavigationItem[];
};

const DEFAULT_NAVIGATION: NavigationItem[] = [
  { id: "top", href: "#top", label: "Trang đầu" },
  { id: "journey", href: "#journey", label: "Hành trình" },
  { id: "gallery", href: "#gallery", label: "Album" },
  { id: "members", href: "#members", label: "Thành viên" },
  { id: "memories", href: "#memories", label: "Kỷ niệm" },
] as const;

export function Header({
  siteName,
  navigation = DEFAULT_NAVIGATION,
}: HeaderProps) {
  const navigationItems =
    navigation.length > 0 ? navigation : DEFAULT_NAVIGATION;
  const [brandTitle, ...brandTaglineParts] = siteName.split(" — ");
  const brandTagline = brandTaglineParts.join(" — ");
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("top");
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const mobilePanelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let animationFrame = 0;
    const firstNavigationTarget = document.getElementById(
      navigationItems[0]?.href.slice(1) ?? "",
    );

    const updateScrollState = () => {
      animationFrame = 0;
      setIsScrolled(window.scrollY > 24);

      if (
        firstNavigationTarget &&
        firstNavigationTarget.getBoundingClientRect().top >
          window.innerHeight * 0.5
      ) {
        setActiveSection("top");
      }
    };

    const handleScroll = () => {
      if (animationFrame === 0) {
        animationFrame = window.requestAnimationFrame(updateScrollState);
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.cancelAnimationFrame(animationFrame);
    };
  }, [navigationItems]);

  useEffect(() => {
    const sections = navigationItems.map(({ href }) =>
      document.getElementById(href.slice(1)),
    ).filter((section): section is HTMLElement => section !== null);

    if (sections.length === 0 || !("IntersectionObserver" in window)) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (first, second) =>
              second.intersectionRatio - first.intersectionRatio,
          )[0];

        if (visibleEntry) {
          setActiveSection(visibleEntry.target.id);
        }
      },
      {
        rootMargin: "-20% 0px -65% 0px",
        threshold: [0, 0.15, 0.5],
      },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [navigationItems]);

  useEffect(() => {
    const desktopMedia = window.matchMedia("(min-width: 1024px)");
    const handleDesktopChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setIsMenuOpen(false);
      }
    };

    desktopMedia.addEventListener("change", handleDesktopChange);
    return () => desktopMedia.removeEventListener("change", handleDesktopChange);
  }, []);

  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }

    const body = document.body;
    const previousOverflow = body.style.overflow;
    const previousPaddingRight = body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    body.classList.add("has-open-mobile-menu");
    body.dataset.mobileMenuOpen = "true";
    body.style.overflow = "hidden";

    if (scrollbarWidth > 0) {
      const currentPadding = Number.parseFloat(
        window.getComputedStyle(body).paddingRight,
      );
      body.style.paddingRight = `${currentPadding + scrollbarWidth}px`;
    }

    const focusFrame = window.requestAnimationFrame(() => {
      mobilePanelRef.current?.querySelector<HTMLAnchorElement>("a")?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsMenuOpen(false);
        menuButtonRef.current?.focus();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const focusableElements = [
        menuButtonRef.current,
        ...(mobilePanelRef.current
          ? Array.from(
              mobilePanelRef.current.querySelectorAll<HTMLElement>(
                'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
              ),
            )
          : []),
      ].filter((element): element is HTMLElement => element !== null);

      if (focusableElements.length === 0) {
        return;
      }

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.removeEventListener("keydown", handleKeyDown);
      body.classList.remove("has-open-mobile-menu");
      delete body.dataset.mobileMenuOpen;
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPaddingRight;
    };
  }, [isMenuOpen]);

  const closeMenu = () => setIsMenuOpen(false);

  const focusNavigationTarget = (href: string) => {
    const section = document.getElementById(href.slice(1));
    const target =
      section?.querySelector<HTMLElement>("h1, h2, h3") ?? section;

    if (!target) {
      menuButtonRef.current?.focus();
      return;
    }

    const hadTabIndex = target.hasAttribute("tabindex");
    if (!hadTabIndex) {
      target.setAttribute("tabindex", "-1");
    }

    target.focus({ preventScroll: true });

    if (!hadTabIndex) {
      target.addEventListener(
        "blur",
        () => target.removeAttribute("tabindex"),
        { once: true },
      );
    }
  };

  return (
    <header
      className={`site-header${isScrolled ? " site-header--scrolled" : ""}${
        isMenuOpen ? " site-header--menu-open" : ""
      }`}
      data-menu-open={isMenuOpen}
      data-scrolled={isScrolled}
    >
      <ScrollProgress />
      <div className="site-header__inner">
        <a
          className="site-header__brand"
          href="#top"
          aria-label={`${siteName} — về trang đầu`}
          onClick={closeMenu}
        >
          <span className="site-header__brand-mark" aria-hidden="true">
            ĐL
          </span>
          <span className="site-header__brand-name">
            <span>{brandTitle}</span>
            {brandTagline ? (
              <span className="site-header__brand-tagline">
                {` — ${brandTagline}`}
              </span>
            ) : null}
          </span>
        </a>

        <nav className="site-header__nav" aria-label="Điều hướng chính">
          <ul className="site-header__nav-list">
            {navigationItems.map((item) => {
              const isActive = activeSection === item.href.slice(1);

              return (
                <li key={item.id} className="site-header__nav-item">
                  <a
                    className={`site-header__nav-link${
                      isActive ? " is-active" : ""
                    }`}
                    href={item.href}
                    aria-current={isActive ? "location" : undefined}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <button
          ref={menuButtonRef}
          className="site-header__menu-toggle"
          type="button"
          aria-controls="mobile-navigation"
          aria-expanded={isMenuOpen}
          aria-label={isMenuOpen ? "Đóng menu" : "Mở menu"}
          onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
        >
          <span className="site-header__menu-icon" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </button>
      </div>

      <nav
        ref={mobilePanelRef}
        id="mobile-navigation"
        className="site-header__mobile-panel"
        aria-label="Điều hướng trên điện thoại"
        hidden={!isMenuOpen}
      >
        <ul className="site-header__mobile-list">
          {navigationItems.map((item) => {
            const isActive = activeSection === item.href.slice(1);

            return (
              <li key={item.id} className="site-header__mobile-item">
                <a
                  className={`site-header__mobile-link${
                    isActive ? " is-active" : ""
                  }`}
                  href={item.href}
                  aria-current={isActive ? "location" : undefined}
                  onClick={() => {
                    closeMenu();
                    window.requestAnimationFrame(() => {
                      focusNavigationTarget(item.href);
                    });
                  }}
                >
                  <span>{item.label}</span>
                  <span aria-hidden="true">↘</span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
