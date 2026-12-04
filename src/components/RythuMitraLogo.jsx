/**
 * Custom Rythu Mitra Brand Logo (Circular Profile Emblem from /rythu-mitra-logo.png).
 */
export function RythuMitraLogo({ className = 'h-10 w-10', badge = false }) {
  const img = (
    <img
      src="/rythu-mitra-logo.png"
      alt="Rythu Mitra"
      className={`rounded-full object-cover ring-1 ring-[#1B7A3E]/20 ${className}`}
      draggable={false}
    />
  );

  if (!badge) return img;

  return (
    <div className="inline-flex items-center justify-center rounded-full shadow-sm">
      {img}
    </div>
  );
}
