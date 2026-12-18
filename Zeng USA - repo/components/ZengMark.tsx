/** ZenG "Z" mark, traced from the official logo. Orange uses the site's signal tone. */
export default function ZengMark({ className = "", top = "#ff5a1f", bottom = "#0e1013" }: { className?: string; top?: string; bottom?: string }) {
  return (
    <svg viewBox="6 3 228 228" aria-hidden className={className}>
      <path fill={top} d="M11 180.4 9 180.1 8.5 178 8.5 139 9.8 136 129.7 62 127 60.9 18 60.9 17 60 17.5 59 22 54.7 69 15.8 75 12.1 187 12 195 13.6 202.3 19 205.4 24 206.4 29 206.5 46 205.3 52 200.9 58 11 180.4Z" />
      <path fill={bottom} d="M120 221.3 118 221.4 109 218.3 23 187.2 20.9 186 21.1 185 70 153.7 73 152.5 122 169.1 126 169.4 190 133.3 194.1 130 119.3 129 121.6 127 183 88.7 230.7 89 231.5 91 231.5 148 230.4 151 120 221.3Z" />
    </svg>
  );
}
