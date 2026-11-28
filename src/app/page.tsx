const features = [
  {
    icon: "📍",
    title: "Pin every stop",
    body: "Add the cities and countries from each trip and watch your map fill up.",
  },
  {
    icon: "🍜",
    title: "Tell the story",
    body: "Answer prompts like “Favorite meal” with a photo or a few words.",
  },
  {
    icon: "🧳",
    title: "Tag your crew",
    body: "Invite the people you traveled with so everyone can add their side.",
  },
  {
    icon: "📲",
    title: "Tap the map",
    body: "Put an NFC sticker on your pin board. One tap opens your trips.",
  },
];

// Rough positions on the decorative map below (percent of width/height).
const pins = [
  { x: 22, y: 38 },
  { x: 47, y: 30 },
  { x: 53, y: 52 },
  { x: 74, y: 40 },
  { x: 84, y: 70 },
];

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-5 pt-6 pb-28">
      <header className="flex items-center justify-between">
        <span className="text-lg font-semibold tracking-tight">
          Map<span className="text-pin">Tap</span>
        </span>
        <span className="rounded-full border border-line px-3 py-1 text-xs text-muted">
          Coming soon
        </span>
      </header>

      <section className="mt-10">
        <h1 className="text-4xl leading-tight font-bold tracking-tight">
          Every pin has a story.
        </h1>
        <p className="mt-3 text-base text-muted">
          A travel journal for the places you&apos;ve been and the people you
          went with.
        </p>
      </section>

      <div
        aria-hidden="true"
        className="relative mt-8 aspect-[16/10] overflow-hidden rounded-2xl border border-line bg-[radial-gradient(circle,var(--line)_1px,transparent_1px)] bg-[length:14px_14px]"
      >
        {pins.map((pin, i) => (
          <span
            key={i}
            className="absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-pin shadow-[0_0_0_4px_color-mix(in_srgb,var(--pin)_25%,transparent)]"
            style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
          />
        ))}
      </div>

      <ul className="mt-10 space-y-6">
        {features.map((f) => (
          <li key={f.title} className="flex gap-4">
            <span className="text-2xl leading-none" aria-hidden="true">
              {f.icon}
            </span>
            <div>
              <h2 className="font-semibold">{f.title}</h2>
              <p className="mt-1 text-sm text-muted">{f.body}</p>
            </div>
          </li>
        ))}
      </ul>

      {/* Fixed at the bottom so it's always within thumb reach on a phone. */}
      <div className="fixed inset-x-0 bottom-0 border-t border-line bg-paper/90 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur">
        <div className="mx-auto max-w-md">
          <button
            type="button"
            disabled
            className="w-full rounded-xl bg-pin py-3.5 font-semibold text-white disabled:opacity-60"
          >
            Sign in (coming soon)
          </button>
        </div>
      </div>
    </main>
  );
}
