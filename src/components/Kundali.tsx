/** The empty twelve-house chart used in Nepal and North India. No planets are placed: that takes real birth data. */
export function Kundali({ className }: { className?: string }) {
  const houses = [[100, 55], [50, 28], [28, 50], [55, 100], [28, 150], [50, 174], [100, 145], [150, 174], [172, 150], [145, 100], [172, 50], [150, 28]];
  const digits = "१ २ ३ ४ ५ ६ ७ ८ ९ १० ११ १२".split(" ");
  return (
    <svg viewBox="0 0 200 200" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="1.2">
      <path d="M4 4h192v192H4zM4 4l192 192M196 4L4 196M100 4L4 100l96 96 96-96z" />
      <path d="M0 0h200v200H0z" strokeWidth="2.4" />
      {houses.map(([x, y], i) => (
        <text key={i} x={x} y={y + 4} textAnchor="middle" fontSize="13" fill="currentColor" stroke="none" className="font-display">{digits[i]}</text>
      ))}
    </svg>
  );
}
