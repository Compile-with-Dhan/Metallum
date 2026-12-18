import Image from "next/image";

export function MetallumLogo({
  className = "h-7 w-7",
  variant = "brand",
}: {
  className?: string;
  variant?: "brand" | "metallic";
}) {
  const isMetallic = variant === "metallic";
  const wrapperClass = isMetallic
    ? `inline-flex items-center justify-center overflow-hidden rounded-full bg-transparent ${className}`
    : `metallum-logo-circle inline-flex items-center justify-center overflow-hidden rounded-full bg-transparent ${className}`;
  const imageClass = isMetallic
    ? "h-full w-full select-none rounded-full bg-transparent object-contain drop-shadow-[0_2px_8px_rgba(0,0,0,0.55)]"
    : "h-full w-full select-none rounded-full bg-transparent object-contain";

  return (
    <span aria-hidden="true" className={wrapperClass}>
      <Image
        src="/images/metallum-logo.webp"
        alt=""
        width={64}
        height={64}
        unoptimized
        className={imageClass}
      />
    </span>
  );
}
