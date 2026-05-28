type BrandMarkProps = {
  compact?: boolean;
  className?: string;
};

export const brand = {
  name: "DeadLine",
  slogan: "Un seul franchira la ligne d'arrivée.",
  logo: "/assets/brand/deadline-logo.png",
};

export function BrandMark({ compact = false, className = "" }: BrandMarkProps) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <img
        src={brand.logo}
        alt="DeadLine"
        className={compact ? "h-12 w-auto object-contain" : "h-24 w-auto object-contain sm:h-32"}
      />
      {!compact ? (
        <div className="sr-only">
          <h1>{brand.name}</h1>
          <p>{brand.slogan}</p>
        </div>
      ) : null}
    </div>
  );
}
