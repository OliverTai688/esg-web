"use client"

import * as React from "react"
import Image from "next/image"
import { Dialog } from "radix-ui"
import { Quote, X, ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"

interface Testimonial {
  highlight: string
  quote: string
  name: string
  title: string
  tag: string
  /** Empty for a person without a brand: shown as a text card, not a petal. */
  client?: string
  outcomeLabel?: string
  outcome?: string
}

interface Logo {
  src: string
  alt: string
  /** Width ÷ height of the logo file. Given: the logo fills the largest box that fits in the
      disc (final round R01, 臺灣休閒農業學會 and 齊禾). Not given: the box is 64% of the disc. */
  ratio?: number
}

// The largest box of this aspect ratio whose corners stay inside the disc, as % of the disc,
// with a small margin (94%).
function logoBox(ratio: number) {
  const diagonal = Math.sqrt(1 + ratio * ratio)
  return { width: `${(94 * ratio) / diagonal}%`, height: `${94 / diagonal}%` }
}

// S7 · Client feedback: four partners are four petals around one centre
// (home-v2 decision S7-A). Each petal carries the partner's logo on a white
// disc (client request: logos open the feedback); partners whose logo file has
// not arrived show their first character instead. Hover or focus previews the highlight on the left;
// clicking a petal opens the full feedback. Petals gather from the outside as
// the section scrolls in (transition 6); at rest the flower is complete.
// Each petal's pointed corners face the centre and the outside.
// Logos sit on a white disc with padding of 18% a side: the logo's box is then
// 64% of the disc, so even its corners stay well inside the circle (rev2 #23).
// Feedback from a person without a brand (no `client`) is a text card below
// the flower, with no logo drawn for it (rev2 #22).
//
// Final round R01: the Chinese name sits inside the petal on every screen, wrapping
// after four characters (臺灣休閒／農業學會), and the discs are larger. A petal is a
// narrow lens along one diagonal (its two pointed corners), so the disc and the name
// are placed along that diagonal: the disc a little towards the upper pointed corner,
// the name towards the lower one, where the lens still has room for two lines. `dx`
// is the lower corner's side: 1 = bottom right, -1 = bottom left. Positions are in %
// of the petal, so they hold at every size. English names are long and stay off the
// petal (as before); the quote beside the flower and the button's label carry them.
const PETALS = [
  { radius: "rounded-tr-[100%] rounded-bl-[100%] rounded-tl-none rounded-br-none", tone: "bg-brand-orange text-ink", dx: 1, gather: { "--gx": "-10%", "--gy": "-10%", "--gr": "-15deg" } },
  { radius: "rounded-tl-[100%] rounded-br-[100%] rounded-tr-none rounded-bl-none", tone: "bg-brand-yellow text-ink", dx: -1, gather: { "--gx": "10%", "--gy": "-10%", "--gr": "15deg" } },
  { radius: "rounded-tl-[100%] rounded-br-[100%] rounded-tr-none rounded-bl-none", tone: "bg-ink text-white", dx: -1, gather: { "--gx": "-10%", "--gy": "10%", "--gr": "15deg" } },
  { radius: "rounded-tr-[100%] rounded-bl-[100%] rounded-tl-none rounded-br-none", tone: "bg-brand-grey text-white", dx: 1, gather: { "--gx": "10%", "--gy": "10%", "--gr": "-15deg" } },
]
// Centre of the disc and of the name, in % of the petal, for dx = 1 (mirrored for -1).
const DISC = { x: 43, y: 43, size: 52 }
const NAME = { x: 75, y: 75 }

export function TestimonialFlower({
  items,
  logos,
  openLabel,
  closeLabel,
}: {
  items: readonly Testimonial[]
  /** Same order as `items`; null where there is no logo yet. */
  logos?: readonly (Logo | null)[]
  openLabel: string
  closeLabel: string
}) {
  const petals = items.map((item, i) => ({ item, logo: logos?.[i] ?? null })).filter((p) => p.item.client).slice(0, 4)
  const textCards = items.filter((item) => !item.client)
  const [active, setActive] = React.useState(0)
  const [open, setOpen] = React.useState(false)
  const current = petals[active].item
  const currentLogo = petals[active].logo
  const colon = /[\u4e00-\u9fff]/.test(openLabel) ? "：" : ": "

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1fr_minmax(0,460px)]">
      {/* Preview of the highlighted partner */}
      <div aria-live="polite" className="order-2 lg:order-1">
        <Quote className="size-8 text-brand-orange" aria-hidden="true" />
        <p className="mt-4 text-2xl font-black leading-[1.55] text-ink sm:text-[1.75rem]">{current.highlight}</p>
        <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span className="font-bold text-ink">{current.name}</span>
          {current.title && <span className="text-muted-foreground">{current.title}</span>}
          {current.tag && <span className="rounded-full bg-sand px-2.5 py-0.5 text-xs font-bold text-ink/80">{current.tag}</span>}
        </p>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-link focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {openLabel}
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>

      {/* The flower */}
      <ul className="relative order-1 mx-auto grid w-full max-w-[460px] grid-cols-2 gap-2 lg:order-2">
        {petals.map(({ item, logo }, i) => {
          const petal = PETALS[i]
          const chinese = /[\u4e00-\u9fff]/.test(item.name)
          const at = (p: { x: number; y: number }) => ({ left: `${petal.dx > 0 ? p.x : 100 - p.x}%`, top: `${p.y}%` })
          return (
            <li key={item.name} className="scroll-gather" style={petal.gather as React.CSSProperties}>
              <button
                type="button"
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => {
                  setActive(i)
                  setOpen(true)
                }}
                aria-label={`${openLabel}${colon}${item.name}`}
                aria-pressed={active === i}
                className={cn(
                  "relative block aspect-square w-full transition-transform duration-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/60",
                  petal.radius,
                  petal.tone,
                  active === i ? "scale-100" : "scale-[0.94] hover:scale-100",
                )}
              >
                <span
                  className="absolute flex aspect-square -translate-x-1/2 -translate-y-1/2 items-center justify-center overflow-hidden rounded-full bg-white"
                  style={{ ...at(DISC), width: `${DISC.size}%` }}
                >
                  {logo ? (
                    logo.ratio ? (
                      <span className="relative block" style={logoBox(logo.ratio)}>
                        <Image src={logo.src} alt="" fill sizes="120px" className="object-contain" />
                      </span>
                    ) : (
                      <Image src={logo.src} alt="" fill sizes="120px" className="object-contain p-[18%]" />
                    )
                  ) : (
                    <span aria-hidden="true" className="text-4xl font-black text-ink sm:text-5xl">
                      {item.name.slice(0, 1)}
                    </span>
                  )}
                </span>
                {chinese && (
                  <span
                    className="absolute w-max max-w-[4em] -translate-x-1/2 -translate-y-1/2 text-center text-xs font-bold leading-snug sm:text-sm"
                    style={at(NAME)}
                  >
                    {item.name}
                  </span>
                )}
              </button>
            </li>
          )
        })}
        <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 size-8 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-background bg-brand-orange" />
      </ul>

      {textCards.map((item) => (
        <figure key={item.name} className="order-3 rounded-3xl border border-border bg-card p-7 sm:p-9 lg:col-span-2">
          <Quote className="size-8 text-brand-orange" aria-hidden="true" />
          <blockquote className="mt-4 text-base leading-[1.9] text-ink/85 sm:text-lg">{item.quote}</blockquote>
          <figcaption className="mt-6 border-t border-border pt-5">
            <p className="font-bold text-ink">{item.name}</p>
            {item.outcome && (
              <p className="mt-2 text-sm leading-[1.85] text-muted-foreground">
                <span className="font-bold text-ink">
                  {item.outcomeLabel}
                  {colon}
                </span>
                {item.outcome}
              </p>
            )}
          </figcaption>
        </figure>
      ))}

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[60] bg-ink/60 backdrop-blur-sm" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-[61] w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 -translate-y-1/2 rounded-3xl bg-card p-8 shadow-2xl focus:outline-none sm:p-10">
            <Quote className="size-8 text-brand-orange" aria-hidden="true" />
            <Dialog.Title className="mt-4 text-xl font-black leading-[1.5] text-ink sm:text-2xl">{current.highlight}</Dialog.Title>
            <Dialog.Description className="mt-4 text-base leading-[1.9] text-ink/80">{current.quote}</Dialog.Description>
            <div className="mt-8 flex items-center gap-4 border-t border-border pt-6">
              {currentLogo ? (
                <span className="relative block h-12 w-20 shrink-0 overflow-hidden rounded-xl bg-white ring-1 ring-border">
                  <Image src={currentLogo.src} alt={currentLogo.alt} fill sizes="80px" className="object-contain p-1.5" />
                </span>
              ) : (
                <span aria-hidden="true" className="flex size-12 items-center justify-center rounded-tr-full rounded-bl-full bg-orange-soft text-xl font-black text-primary">
                  {current.name.slice(0, 1)}
                </span>
              )}
              <div>
                <p className="font-bold text-ink">{current.name}</p>
                {current.title && <p className="text-sm text-muted-foreground">{current.title}</p>}
              </div>
            </div>
            <Dialog.Close
              className="absolute right-4 top-4 rounded-full p-2 text-muted-foreground transition-colors hover:bg-sand hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={closeLabel}
            >
              <X className="size-5" />
            </Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  )
}
