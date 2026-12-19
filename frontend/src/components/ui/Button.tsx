import type { ComponentProps, ReactNode } from "react";
import { Link } from "@/i18n/navigation";

type Variant = "primary" | "accent" | "ghost";

function classes(variant: Variant, small?: boolean, extra?: string) {
  return [
    "btn",
    variant === "accent" && "btn-accent",
    variant === "ghost" && "btn-ghost",
    small && "btn-sm",
    extra,
  ]
    .filter(Boolean)
    .join(" ");
}

interface Props extends Omit<ComponentProps<typeof Link>, "className"> {
  variant?: Variant;
  small?: boolean;
  className?: string;
}

/** Internal (locale-aware) link styled as a button. */
export function LinkButton({ variant = "primary", small, className, ...props }: Props) {
  return <Link {...props} className={classes(variant, small, className)} />;
}

interface ExternalProps extends Omit<ComponentProps<"a">, "className"> {
  variant?: Variant;
  small?: boolean;
  className?: string;
  children: ReactNode;
}

/** External link / file download styled as a button. */
export function ExternalButton({ variant = "primary", small, className, ...props }: ExternalProps) {
  const external = props.target === "_blank";
  return (
    <a
      {...props}
      rel={external ? "noopener noreferrer" : props.rel}
      className={classes(variant, small, className)}
    />
  );
}
