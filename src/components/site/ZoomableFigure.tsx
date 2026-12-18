"use client"

import * as React from "react"
import Image from "next/image"
import { Expand, X } from "lucide-react"
import { cn } from "@/lib/utils"

// A figure that opens large when pressed (final round R08: the 大古鑄鐵 修而不丟 data page).
// Same interaction as the founder's certificates (src/components/sustainability/Credentials.tsx):
// a modal <dialog> opened with showModal(), so the rest of the page is inert and focus stays
// inside; Esc, the close button and a click on the backdrop close it, and focus returns to
// the figure. The large image is a sharper file than the one in the page. It is shown at the
// dialog's width on large screens; below that it keeps a minimum width of 1000px so the small
// numbers stay readable, and the reader scrolls the dialog to see the rest.
export function ZoomableFigure({
  src,
  large,
  alt,
  openLabel,
  closeLabel,
  hint,
  className,
}: {
  src: string
  large: { src: string; width: number; height: number }
  alt: string
  /** Prefix of the button's accessible name, e.g. "Enlarge: " */
  openLabel: string
  closeLabel: string
  /** Shown in the dialog on screens where the image is wider than the dialog */
  hint: string
  className?: string
}) {
  const dialogRef = React.useRef<HTMLDialogElement>(null)
  const openerRef = React.useRef<HTMLButtonElement>(null)
  const [open, setOpen] = React.useState(false)
  const titleId = React.useId()

  const show = () => {
    setOpen(true)
    dialogRef.current?.showModal()
  }
  const close = () => dialogRef.current?.close()

  return (
    <>
      <button
        ref={openerRef}
        type="button"
        aria-haspopup="dialog"
        aria-label={`${openLabel}${alt}`}
        onClick={show}
        className={cn(
          "group relative block w-full cursor-zoom-in overflow-hidden rounded-2xl bg-paper outline-none focus-visible:ring-2 focus-visible:ring-ring",
          className,
        )}
      >
        <Image src={src} alt={alt} width={1600} height={1000} sizes="(min-width: 768px) 720px, 92vw" className="w-full object-contain" />
        <span aria-hidden="true" className="absolute bottom-3 right-3 flex size-10 items-center justify-center rounded-full bg-ink/75 text-white transition-colors group-hover:bg-ink">
          <Expand className="size-5" />
        </span>
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={() => {
          setOpen(false)
          openerRef.current?.focus()
        }}
        // A click on the backdrop lands on the <dialog> element itself
        onClick={(event) => {
          if (event.target === event.currentTarget) close()
        }}
        className="m-auto max-h-[94vh] w-[min(96vw,1400px)] overflow-visible bg-transparent p-0 backdrop:bg-ink/80"
      >
        {open && (
          <figure className="rounded-2xl bg-white p-3 sm:p-4">
            <div className="flex items-start justify-between gap-4 px-1 pb-3">
              <div>
                <figcaption id={titleId} className="pt-2 text-sm font-bold text-ink sm:text-base">
                  {alt}
                </figcaption>
                <p className="mt-1 text-xs text-muted-foreground lg:hidden">{hint}</p>
              </div>
              <button
                type="button"
                onClick={close}
                autoFocus
                className="flex size-11 shrink-0 items-center justify-center rounded-full text-ink outline-none hover:bg-ink/[0.06] focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-5" aria-hidden="true" />
                <span className="sr-only">{closeLabel}</span>
              </button>
            </div>
            <div className="max-h-[calc(94vh-7rem)] overflow-auto overscroll-contain">
              <Image
                src={large.src}
                alt={alt}
                width={large.width}
                height={large.height}
                loading="eager"
                sizes="(min-width: 1024px) min(96vw, 1400px), 1000px"
                className="h-auto w-full min-w-[1000px] max-w-none lg:min-w-0"
              />
            </div>
          </figure>
        )}
      </dialog>
    </>
  )
}
