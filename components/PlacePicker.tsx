'use client'

import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import type { Place } from '../lib/astro/chart'
import { indexCities, searchCities } from '../lib/places'

type Index = ReturnType<typeof indexCities>

export function PlacePicker({ onPick }: { onPick: (place: Place | null) => void }) {
  const id = useId()
  const [text, setText] = useState('')
  const [index, setIndex] = useState<Index | null>(null)
  const [failed, setFailed] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const loading = useRef(false)
  const matches = useMemo(() => (index && open ? searchCities(index, text) : []), [index, open, text])

  async function load() {
    if (index || loading.current) return
    loading.current = true
    setFailed(false)
    try {
      const response = await fetch('/cities.json')
      if (!response.ok) throw new Error()
      setIndex(indexCities(await response.json()))
    } catch {
      setFailed(true)
    }
    loading.current = false
  }

  function pick(place: Place) {
    setText(place.name)
    setOpen(false)
    onPick(place)
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') setOpen(false)
    if (!matches.length) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      setActive((active + (event.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      pick(matches[active])
    }
  }

  const message = failed
    ? 'The list of places didn’t load. Check your connection and type again.'
    : open && index && text.trim().length > 1 && !matches.length
      ? 'No match. Try the nearest larger town. A few kilometres makes little difference.'
      : ''

  return (
    <div className="place">
      <label htmlFor={id}>Birth place</label>
      <input
        id={id} type="text" role="combobox" autoComplete="off" placeholder="Start typing a town or city" value={text}
        aria-expanded={matches.length > 0} aria-controls={`${id}-list`} aria-autocomplete="list"
        aria-activedescendant={matches.length ? `${id}-${active}` : undefined}
        onFocus={load} onBlur={() => setOpen(false)} onKeyDown={onKeyDown}
        onChange={(event) => {
          load()
          setText(event.target.value)
          setActive(0)
          setOpen(true)
          onPick(null)
        }}
      />
      <ul id={`${id}-list`} role="listbox" aria-label="Matching places" hidden={!matches.length}>
        {matches.map((place, i) => (
          <li
            key={`${place.name}${place.latitude}${place.longitude}`} id={`${id}-${i}`} role="option" aria-selected={i === active}
            onPointerDown={(event) => event.preventDefault()} onClick={() => pick(place)} onPointerEnter={() => setActive(i)}
          >
            {place.name}
          </li>
        ))}
      </ul>
      <p className="small" role="status">{message}</p>
    </div>
  )
}
