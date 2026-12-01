import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { controlClass } from '@/components/ui/controlClass'

export function NoteForm({ onSubmit, label = 'Add a note' }: { onSubmit(note: string): boolean | void; label?: string }) {
  const [note, setNote] = useState('')
  const handle = (e: FormEvent) => {
    e.preventDefault()
    if (!note.trim()) return
    if (onSubmit(note) !== false) setNote('')
  }
  return (
    <form onSubmit={handle} className="flex gap-2">
      <label className="sr-only" htmlFor="note-input">
        {label}
      </label>
      <input id="note-input" value={note} onChange={(e) => setNote(e.target.value)} placeholder={`${label}…`} className={controlClass} />
      <Button type="submit" disabled={!note.trim()}>
        Add
      </Button>
    </form>
  )
}
