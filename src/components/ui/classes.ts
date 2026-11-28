// Shared class strings for the look borrowed from caldr: quiet fills, hairlines, the ring for focus.

/** A text field: a faint fill and a hairline that firms up on hover; the ring marks focus. 16 px
 *  text on a phone, so iOS does not zoom in. */
export const inputClass =
  'h-9 min-w-0 rounded-md border border-foreground/10 bg-input px-2.5 text-base sm:text-sm tabular-nums transition-colors duration-100 outline-none placeholder:text-muted-foreground/70 hover:border-foreground/20 focus-visible:border-transparent focus-visible:ring-2 focus-visible:ring-ring read-only:pointer-events-none read-only:opacity-50'

/** A row of choices that reads as one control; `segmentClass(isChosen)` styles each choice. */
export const segmentedClass = 'rounded-md bg-muted p-0.5'

export const segmentClass = (isChosen: boolean) => [
  'flex h-8 items-center justify-center rounded-[5px] px-2.5 text-xs font-medium whitespace-nowrap transition-colors duration-100 outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:h-10',
  isChosen
    ? 'bg-card text-foreground shadow-sm'
    : 'text-muted-foreground hover:text-foreground',
]

/** A small heading over a group, as Raycast's list sections. */
export const sectionLabelClass = 'text-xs font-medium text-muted-foreground'
