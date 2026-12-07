/** Kill Switch mark: a guarded toggle seen from above, the lever thrown down. */
export function Logo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="1" y="1" width="30" height="30" rx="9" fill="#141416" stroke="#313137" />
      <rect x="9" y="6" width="14" height="20" rx="7" fill="#0A0A0B" stroke="#3A3A42" />
      <path d="M16 10v7" stroke="#F4F4F5" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="16" cy="21" r="3.2" fill="#EF4444" />
    </svg>
  );
}
