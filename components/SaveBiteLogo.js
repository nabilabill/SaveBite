export default function SaveBiteLogo({ className = 'h-12 w-12' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Logo SaveBite"
    >
      {/* Bentuk huruf S organik dengan daun & donat tergigit sesuai PPT halaman 1 */}
      <path
        d="M39 14C34 10 23 11 21 19C19 26 27 29 34 31C42 33 47 38 44 46C41 53 29 55 21 50"
        stroke="#4CAF50"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      {/* Daun kanan */}
      <path
        d="M36 14C39 8 46 6 50 9C49 15 43 18 36 14Z"
        fill="#8BC34A"
      />
      {/* Daun kiri */}
      <path
        d="M30 15C26 9 19 9 16 12C18 17 24 18 30 15Z"
        fill="#66BB6A"
      />
      {/* Donat hijau kecil dengan gigitan di bagian bawah S */}
      <circle cx="29" cy="43" r="8.5" fill="#7CB342" />
      <circle cx="29" cy="43" r="3" fill="#1B4332" />
      <circle cx="35.5" cy="39.5" r="3.2" fill="#1B4332" />
      <circle cx="25" cy="39" r="0.9" fill="#FFF8E1" />
      <circle cx="31" cy="48" r="0.9" fill="#FFF8E1" />
      <circle cx="24" cy="45.5" r="0.9" fill="#FFF8E1" />
    </svg>
  );
}
