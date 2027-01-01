export default function Logo({ size = 40 }: { size?: number }) {
  return (
    // Self-hosted photographic equipment image; no vector/SVG artwork.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/images/nq/login-totalstation.png"
      alt="نشان نقشیران با دوربین نقشه‌برداری"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className="shrink-0 rounded-full bg-white object-contain"
    />
  );
}
