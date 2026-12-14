import { useEffect } from 'react'

/** A short message above the bottom bar that clears itself. */
export function Toast({ message, onDone }: { message: string; onDone: () => void }) {
  useEffect(() => {
    const id = setTimeout(onDone, 4000)
    return () => clearTimeout(id)
  }, [message, onDone])
  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-[calc(156px+env(safe-area-inset-bottom))] z-30 mx-auto max-w-[440px] rounded-2xl bg-ink px-4 py-3 text-[15px] text-white shadow-lg"
    >
      {message}
    </div>
  )
}
