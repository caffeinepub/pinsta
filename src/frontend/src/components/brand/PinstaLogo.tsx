interface PinstaLogoProps {
  className?: string;
}

export default function PinstaLogo({ className = '' }: PinstaLogoProps) {
  return (
    <img
      src="/assets/generated/pinsta-wordmark.dim_1200x300.png"
      alt="Pinsta"
      className={className}
    />
  );
}
