/** Near snow hill: a very wide ellipse so the crest is almost flat (§6.6). */
export function SnowGround({ crest }: { crest: string }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 h-[400px] w-[1200px] -translate-x-1/2 rounded-[50%] bg-snow-100"
      style={{ bottom: `calc(${crest} - 400px)` }}
    />
  );
}
