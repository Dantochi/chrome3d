import Link from "next/link";

/** Ring mark built from print layers, beside a spaced wordmark (Atlas-style lockup). */
export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 text-paper" aria-label="Chrome3d home">
      <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden>
        <defs>
          <clipPath id="logo-ring">
            <path
              d="M12 1a11 11 0 1 1 0 22 11 11 0 0 1 0-22Zm0 5.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Z"
              fillRule="evenodd"
            />
          </clipPath>
        </defs>
        <g clipPath="url(#logo-ring)" fill="currentColor">
          {Array.from({ length: 8 }, (_, i) => (
            <rect key={i} x="0" y={1 + i * 2.8} width="24" height="2" />
          ))}
        </g>
      </svg>
      <span className="text-[15px] font-normal uppercase tracking-[0.24em]">Chrome3d</span>
    </Link>
  );
}
