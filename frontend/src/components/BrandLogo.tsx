export type BrandLogoVariant =
  | "full"
  | "symbol"
  | "header"
  | "login"
  | "registration"
  | "dashboard"
  | "sidebar";

type BrandLogoProps = {
  variant?: BrandLogoVariant;
  className?: string;
  alt?: string;
};

const logoPaths: Record<BrandLogoVariant, string> = {
  full: "/brand/safeher-full.svg",
  symbol: "/brand/safeher-symbol.svg",
  header: "/brand/safeher-header.svg",
  login: "/brand/safeher-full.svg",
  registration: "/brand/safeher-full.svg",
  dashboard: "/brand/safeher-dashboard.svg",
  sidebar: "/brand/safeher-dashboard.svg",
};

export function BrandLogo({
  variant = "header",
  className = "",
  alt = "SAFEHER — Together We Rise. Together We Lead. Together We Are Safe.",
}: BrandLogoProps) {
  const classes = ["brand-logo", `brand-logo-${variant}`, className].filter(Boolean).join(" ");

  return <img className={classes} src={logoPaths[variant]} alt={alt} />;
}
