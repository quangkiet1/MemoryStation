"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "section";
};

export function Reveal({
  children,
  className,
  delay = 0,
  as: Component = "div",
}: RevealProps) {
  const elementRef = useRef<HTMLElement | null>(null);
  const [revealState, setRevealState] = useState<
    "idle" | "waiting" | "visible"
  >("idle");

  const setElementRef = useCallback((element: HTMLElement | null) => {
    elementRef.current = element;
  }, []);

  useEffect(() => {
    const element = elementRef.current;

    if (!element) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      const frame = window.requestAnimationFrame(() =>
        setRevealState("visible"),
      );
      return () => window.cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setRevealState("visible");
          observer.disconnect();
        } else {
          // Only hide after IntersectionObserver has confirmed it is working.
          // Server-rendered content therefore stays visible if JavaScript fails.
          setRevealState("waiting");
        }
      },
      {
        rootMargin: "0px 0px -8% 0px",
        threshold: 0.12,
      },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const revealStyle = {
    "--reveal-delay": `${Math.max(0, delay)}ms`,
  } as CSSProperties;

  return (
    <Component
      ref={setElementRef}
      className={`reveal${revealState === "visible" ? " is-visible" : ""}${
        className ? ` ${className}` : ""
      }`}
      data-reveal={revealState}
      data-visible={revealState === "visible"}
      style={revealStyle}
    >
      {children}
    </Component>
  );
}
