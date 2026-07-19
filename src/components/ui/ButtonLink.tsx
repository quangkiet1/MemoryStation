import type { AnchorHTMLAttributes, ReactNode } from "react";

type ButtonLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  children: ReactNode;
  variant?: "primary" | "secondary" | "light" | "text";
  showArrow?: boolean;
};

export default function ButtonLink({
  children,
  className = "",
  variant = "primary",
  showArrow = false,
  ...props
}: ButtonLinkProps) {
  const classes = ["button-link", `button-link--${variant}`, className]
    .filter(Boolean)
    .join(" ");

  return (
    <a className={classes} {...props}>
      <span>{children}</span>
      {showArrow ? (
        <span className="button-link__arrow" aria-hidden="true">
          ↗
        </span>
      ) : null}
    </a>
  );
}
