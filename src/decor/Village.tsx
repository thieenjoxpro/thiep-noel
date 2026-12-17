/** Three snowy houses with lit windows and two dark pines, sitting on the far hill. */
export function Village({ crest }: { crest: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 390 70"
      width="390"
      height="70"
      className="pointer-events-none absolute left-1/2 -translate-x-1/2 [@media(max-height:720px)]:hidden"
      style={{ bottom: `calc(${crest} + 42px)` }}
    >
      <polygon points="12,66 26,30 40,66" fill="#0F2A22" />
      <polygon points="352,66 368,26 384,66" fill="#0F2A22" />
      <rect x="48" y="40" width="34" height="26" fill="#0E2238" />
      <polygon points="44,42 65,22 86,42" fill="#DCE6EF" />
      <rect x="60" y="48" width="9" height="9" fill="#F7C46C" />
      <rect x="92" y="46" width="26" height="20" fill="#0E2238" />
      <polygon points="88,48 105,32 122,48" fill="#DCE6EF" />
      <rect x="100" y="52" width="7" height="7" fill="#F7C46C" />
      <rect x="298" y="42" width="32" height="24" fill="#0E2238" />
      <polygon points="294,44 314,24 334,44" fill="#DCE6EF" />
      <rect x="309" y="50" width="9" height="9" fill="#F7C46C" />
    </svg>
  );
}
