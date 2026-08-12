type LogoProps = {
  size?: number;
  className?: string;
};

/** Perplexity spike-mark glyph, exported from the Figma sidebar (node 48:460). Not a Lucide icon. */
export default function Logo({ size = 20, className = '' }: LogoProps) {
  const height = size;
  const width = size * (20.6582 / 24);
  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center ${className}`}
      style={{ width, height }}
    >
      <svg viewBox="0 0 20.6582 24" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M2.81073 0L9.64481 6.29658V6.29514V0.0145291H10.9751V6.32476L17.8398 0V7.17904H20.6582V17.5341H17.8485V23.9267L10.9751 17.888V23.9961H9.64481V17.9875L2.81848 24V17.5341H0V7.17904H2.81073V0ZM8.6419 8.49311H1.33032V16.2201H2.81681V13.7827L8.6419 8.49311ZM4.14873 14.3657V21.0677L9.64481 16.227V9.37375L4.14873 14.3657ZM11.0134 16.1629V9.36729L16.5111 14.3596V17.5341H16.5182V20.9993L11.0134 16.1629ZM17.8485 16.2201H19.3279V8.49311H12.0708L17.8485 13.7279V16.2201ZM16.5095 7.17904V3.02266L11.9983 7.17904H16.5095ZM8.65223 7.17904H4.14106V3.02266L8.65223 7.17904Z"
          fill="currentColor"
        />
      </svg>
    </div>
  );
}
