const WORDS = ['3D EXPERIENCES', 'MOTION DESIGN', 'CREATIVE CODE', 'WEB DEVELOPMENT', 'UI / UX', 'BRAND IDENTITY', 'INTERACTIVE ART']

function Row({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul className="marquee-row" aria-hidden={hidden || undefined}>
      {WORDS.map((word) => <li key={word}>{word}<span className="marquee-glyph" /></li>)}
    </ul>
  )
}

/** Infinite CSS marquee. Second row is aria-hidden so screen readers read the list once. */
function MarqueeStrip() {
  return (
    <div className="marquee-strip">
      <div className="marquee-track"><Row /><Row hidden /></div>
    </div>
  )
}

export default MarqueeStrip
