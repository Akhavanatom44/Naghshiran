export default function Logo({ size = 40 }: { size?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/images/nq/logo-s.webp" alt="لوگوی نقشیران" width={size} height={size} style={{ width: size, height: size }} className="shrink-0 rounded-full object-cover shadow-[0_6px_18px_-8px_rgba(0,0,0,.6)]" />
  );
}
