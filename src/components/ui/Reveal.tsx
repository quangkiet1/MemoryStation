"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from "react";

type RevealProps = HTMLAttributes<HTMLElement> & {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "section" | "article" | "li" | "header" | "footer" | "p";
  variant?: "slide-up" | "fade" | "scale-subtle";
};

export function Reveal({
  children,
  className,
  delay = 0,
  as: Component = "div",
  variant = "slide-up",
  style,
  ...props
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
          setRevealState("waiting");
        }
      },
      {
        rootMargin: "0px 0px -8% 0px",
        threshold: 0.01,
      },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const revealStyle = {
    "--reveal-delay": `${Math.max(0, delay)}ms`,
    ...style,
  } as CSSProperties;

  const variantClass = variant !== "slide-up" ? ` reveal--${variant}` : "";

  return (
    <Component
      ref={setElementRef}
      className={`reveal${variantClass}${
        revealState === "visible" ? " is-visible" : ""
      }${className ? ` ${className}` : ""}`}
      data-reveal={revealState}
      data-visible={revealState === "visible"}
      style={revealStyle}
      {...props}
    >
      {children}
    </Component>
  );
}
