import type { HTMLAttributes, ReactNode } from "react";

type ContainerProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  size?: "default" | "narrow" | "wide";
};

export default function Container({
  children,
  className = "",
  size = "default",
  ...props
}: ContainerProps) {
  const classes = ["site-container", `site-container--${size}`, className]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
}
