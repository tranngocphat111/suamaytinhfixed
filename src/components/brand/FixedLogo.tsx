import React from "react";

interface FixedLogoProps {
  showTagline?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * Exact geometric brand wordmark for FIXED:
 * Clean light-weight uppercase F I  [open-center 4-bar tall X]  E D
 * plus bold tagline "Repair and care your laptop!"
 */
export function FixedLogo({
  showTagline = false,
  size = "md",
  className = "",
}: FixedLogoProps) {
  const svgHeightClass =
    size === "sm"
      ? "h-6 sm:h-8"
      : size === "lg"
        ? "h-12"
        : "h-10";

  const taglineClass =
    size === "sm"
      ? "text-[9px] tracking-[0.06em]"
      : size === "lg"
        ? "text-[13px] tracking-[0.07em]"
        : "text-[11px] tracking-[0.065em]";

  return (
    <div
      className={`inline-flex flex-col items-center leading-none select-none text-foreground ${className}`}
    >
      <svg
        viewBox="0 0 264 56"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="FIXED"
        className={`${svgHeightClass} w-auto`}
      >
        {/* Letter F */}
        <path
          d="M12 11.5H36.5V15.2H16.2V26.2H33.5V29.8H16.2V45.5H12V11.5Z"
          fill="currentColor"
        />

        {/* Letter I */}
        <path d="M62 11.5H66.3V45.5H62V11.5Z" fill="currentColor" />

        {/* Tall Open-Center 4-Bar X */}
        {/* Top-left bold bar */}
        <polygon points="94,3 105.5,3 121.5,21.5 113.5,26.8" fill="currentColor" />
        {/* Top-right bold bar */}
        <polygon points="154,3 142.5,3 126.5,21.5 134.5,26.8" fill="currentColor" />
        {/* Bottom-left bold bar */}
        <polygon points="94,53 105.5,53 121.5,34.5 113.5,29.2" fill="currentColor" />
        {/* Bottom-right bold bar */}
        <polygon points="154,53 142.5,53 126.5,34.5 134.5,29.2" fill="currentColor" />

        {/* Letter E */}
        <path
          d="M180 11.5H204.5V15.2H184.2V26.1H202V29.7H184.2V41.8H205V45.5H180V11.5Z"
          fill="currentColor"
        />

        {/* Letter D */}
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M229 11.5H241.5C251.5 11.5 257.5 18 257.5 28.5C257.5 39 251.5 45.5 241.5 45.5H229V11.5ZM233.2 15.2V41.8H241.2C248.8 41.8 253.2 36.8 253.2 28.5C253.2 20.2 248.8 15.2 241.2 15.2H233.2Z"
          fill="currentColor"
        />
      </svg>

      {showTagline && (
        <span
          className={`mt-1.5 font-sans font-bold text-foreground ${taglineClass}`}
        >
          Repair and care your laptop!
        </span>
      )}
    </div>
  );
}
