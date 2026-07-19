"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type TouchEvent,
} from "react";
import { createPortal } from "react-dom";

import type { TripImage } from "@/types/trip";
import { SafeImage } from "./SafeImage";

type LightboxProps = {
  images: TripImage[];
  initialIndex: number;
  onClose: () => void;
};

type TouchPoint = {
  x: number;
  y: number;
};

function normalizeIndex(index: number, length: number) {
  if (length === 0) {
    return 0;
  }

  return ((index % length) + length) % length;
}

export function Lightbox({ images, initialIndex, onClose }: LightboxProps) {
  const [isMounted, setIsMounted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(() =>
    normalizeIndex(initialIndex, images.length),
  );
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const touchStartRef = useRef<TouchPoint | null>(null);

  const showPrevious = useCallback(() => {
    setCurrentIndex((index) => normalizeIndex(index - 1, images.length));
  }, [images.length]);

  const showNext = useCallback(() => {
    setCurrentIndex((index) => normalizeIndex(index + 1, images.length));
  }, [images.length]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setIsMounted(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!isMounted) {
      return;
    }

    const body = document.body;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const previousOverflow = body.style.overflow;
    const previousPaddingRight = body.style.paddingRight;
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;

    body.classList.add("has-open-lightbox");
    body.dataset.lightboxOpen = "true";
    body.style.overflow = "hidden";

    if (scrollbarWidth > 0) {
      const currentPadding = Number.parseFloat(
        window.getComputedStyle(body).paddingRight,
      );
      body.style.paddingRight = `${currentPadding + scrollbarWidth}px`;
    }

    const focusFrame = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    return () => {
      window.cancelAnimationFrame(focusFrame);
      body.classList.remove("has-open-lightbox");
      delete body.dataset.lightboxOpen;
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPaddingRight;
      previouslyFocused?.focus();
    };
  }, [isMounted]);

  useEffect(() => {
    if (!isMounted) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        showPrevious();
        return;
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        showNext();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const focusableElements = dialogRef.current
        ? Array.from(
            dialogRef.current.querySelectorAll<HTMLElement>(
              'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
            ),
          )
        : [];

      if (focusableElements.length === 0) {
        event.preventDefault();
        dialogRef.current?.focus();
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
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isMounted, onClose, showNext, showPrevious]);

  if (!isMounted || images.length === 0 || typeof document === "undefined") {
    return null;
  }

  const safeIndex = normalizeIndex(currentIndex, images.length);
  const currentImage = images[safeIndex];
  const metadata = [
    currentImage.date,
    currentImage.time,
    currentImage.location,
  ].filter((value): value is string => Boolean(value));

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    touchStartRef.current = touch
      ? { x: touch.clientX, y: touch.clientY }
      : null;
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    const touch = event.changedTouches[0];
    touchStartRef.current = null;

    if (!start || !touch) {
      return;
    }

    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;

    if (Math.abs(deltaX) < 48 || Math.abs(deltaX) <= Math.abs(deltaY) * 1.2) {
      return;
    }

    if (deltaX < 0) {
      showNext();
    } else {
      showPrevious();
    }
  };

  return createPortal(
    <div
      className="lightbox"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget ||
          (event.target instanceof HTMLElement &&
            event.target.dataset.lightboxBackdrop === "true")
        ) {
          onClose();
        }
      }}
    >
      <div
        className="lightbox__backdrop"
        data-lightbox-backdrop="true"
        aria-hidden="true"
      />
      <div
        ref={dialogRef}
        className="lightbox__dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Trình xem album ảnh"
        aria-describedby="lightbox-caption lightbox-keyboard-hint"
        tabIndex={-1}
      >
        <button
          ref={closeButtonRef}
          className="lightbox__close"
          type="button"
          aria-label="Đóng trình xem ảnh"
          onClick={onClose}
        >
          <span aria-hidden="true">×</span>
        </button>

        <div className="lightbox__stage">
          <button
            className="lightbox__previous"
            type="button"
            aria-label="Xem ảnh trước"
            disabled={images.length < 2}
            onClick={showPrevious}
          >
            <span aria-hidden="true">←</span>
          </button>

          <div
            className="lightbox__image-wrap"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <SafeImage
              key={currentImage.id}
              className="lightbox__image"
              src={currentImage.src}
              alt={currentImage.alt}
              width={currentImage.width}
              height={currentImage.height}
              sizes="100vw"
              style={
                currentImage.objectPosition
                  ? { objectPosition: currentImage.objectPosition }
                  : undefined
              }
            />
          </div>

          <button
            className="lightbox__next"
            type="button"
            aria-label="Xem ảnh tiếp theo"
            disabled={images.length < 2}
            onClick={showNext}
          >
            <span aria-hidden="true">→</span>
          </button>
        </div>

        <div className="lightbox__details">
          <p className="lightbox__counter">
            {String(safeIndex + 1).padStart(2, "0")} /{" "}
            {String(images.length).padStart(2, "0")}
          </p>
          <p id="lightbox-caption" className="lightbox__caption">
            {currentImage.caption}
          </p>
          {metadata.length > 0 ? (
            <p className="lightbox__meta">{metadata.join(" · ")}</p>
          ) : null}
          <p id="lightbox-keyboard-hint" className="lightbox__hint">
            Dùng phím mũi tên để chuyển ảnh, phím Esc để đóng.
          </p>
          <p className="sr-only" aria-live="polite" aria-atomic="true">
            Ảnh {safeIndex + 1} trên {images.length}: {currentImage.alt}
          </p>
        </div>
      </div>
    </div>,
    document.body,
  );
}
