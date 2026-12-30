import { useState } from 'react'
import { Button, Dialog, DialogActions } from 'paperglass'

export function DeleteDraft({ onDelete }: { onDelete: () => void }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button variant="secondary" onClick={() => { setOpen(true) }}>Delete draft</Button>
      <Dialog open={open} onOpenChange={setOpen} title="Delete this draft?" closeLabel="Close">
        <p>You cannot get it back.</p>
        <DialogActions>
          {/* The focus starts here, so that Enter does not delete by accident. */}
          <Button autoFocus variant="secondary" onClick={() => { setOpen(false) }}>Keep it</Button>
          <Button variant="danger" onClick={() => { onDelete(); setOpen(false) }}>Delete</Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
