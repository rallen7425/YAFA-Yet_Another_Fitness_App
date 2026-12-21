import { useState } from 'react'
import { X } from 'lucide-react'
import type { WatchSummary } from '../../db/schema'
import { inputClass, NumberField, PrimaryButton } from '../Field'
import { Popup } from '../Popup'

interface Props {
  /** The workout's name so far: the template's, or empty for Blank workout. */
  name: string
  /** What an empty name will show as. */
  fallbackName: string
  /** Shown as the Time hint: the log's own timer. */
  elapsedMinutes: number
  /** Sets saved so far; Discard asks first when there are any. */
  savedCount: number
  /** Offer to save it as a template (v2 R31): the template it changed from, or a Blank workout. */
  offer?: { from: string } | 'blank'
  onSave: (watch: WatchSummary, name: string, asTemplate: boolean) => void
  onKeepGoing: () => void
  onDiscard: () => void
}

const link = 'flex min-h-11 items-center text-[15px] font-semibold text-primary'

const opt = (s: string): number | undefined => (s === '' ? undefined : Number.parseInt(s, 10))

/** Finish pop-up (R16): the workout's name, then Apple Watch summary numbers, all optional. */
export function FinishPopup({ name: initialName, fallbackName, elapsedMinutes, savedCount, offer, onSave, onKeepGoing, onDiscard }: Props) {
  const [confirmDiscard, setConfirmDiscard] = useState(false)
  const [name, setName] = useState(initialName)
  const [minutes, setMinutes] = useState('')
  const [cal, setCal] = useState('')
  const [hr, setHr] = useState('')
  const [asTemplate, setAsTemplate] = useState(false)
  return (
    <Popup
      title="Finish workout"
      subtitle="From your Apple Watch summary. Optional."
      onClose={onKeepGoing}
      corner={
        <button
          type="button"
          aria-label="Back to workout"
          onClick={onKeepGoing}
          className="flex h-11 w-11 items-center justify-center rounded-pill border border-border"
        >
          <X size={18} aria-hidden />
        </button>
      }
    >
      <div className="flex flex-col gap-1.5">
        <label htmlFor="finish-name" className="text-[13px] font-semibold text-muted-text">
          Workout name
        </label>
        <input
          id="finish-name"
          value={name}
          placeholder={fallbackName}
          enterKeyHint="done"
          autoComplete="off"
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          className={`${inputClass} font-semibold`}
        />
      </div>
      <NumberField id="finish-time" label="Time" unit="min" value={minutes} placeholder={String(elapsedMinutes)} onChange={setMinutes} />
      <div className="flex gap-2.5">
        <NumberField id="finish-cal" label="Active Cal" unit="cal" value={cal} onChange={setCal} />
        <NumberField id="finish-hr" label="Avg heart rate" unit="bpm" value={hr} onChange={setHr} />
      </div>
      {offer && (
        <div className="rounded-[14px] bg-primary-tint px-3.5 pt-3 pb-1.5">
          <p className="m-0 text-sm text-muted-text">
            {offer === 'blank' ? (
              'Save this workout as a template for next time?'
            ) : (
              <>
                This workout changed from <span className="font-bold">{offer.from}</span>.
              </>
            )}
          </p>
          <label className="flex min-h-11 items-center gap-3 py-1 text-[15px] leading-5 font-semibold">
            <input
              type="checkbox"
              checked={asTemplate}
              onChange={(e) => setAsTemplate(e.target.checked)}
              className="h-6 w-6 shrink-0 accent-primary"
            />
            Also save changes as new workout template
          </label>
        </div>
      )}
      <PrimaryButton onClick={() => onSave({ minutes: opt(minutes), activeCal: opt(cal), avgHr: opt(hr) }, name, !!offer && asTemplate)}>
        Save workout
      </PrimaryButton>
      {confirmDiscard ? (
        <div className="flex flex-col items-center gap-1 text-center">
          <p className="m-0 text-[15px]">
            Discard this workout and its {savedCount} saved {savedCount === 1 ? 'set' : 'sets'}?
          </p>
          <div className="flex gap-6">
            <button type="button" onClick={() => setConfirmDiscard(false)} className={link}>
              Keep it
            </button>
            <button type="button" onClick={onDiscard} className={`${link} text-ink underline`}>
              Discard
            </button>
          </div>
        </div>
      ) : (
        <div className="-mt-1 flex flex-col items-center">
          <button type="button" onClick={onKeepGoing} className={link}>
            Keep going
          </button>
          <button
            type="button"
            onClick={() => (savedCount > 0 ? setConfirmDiscard(true) : onDiscard())}
            className="flex min-h-11 items-center text-sm text-muted-text underline"
          >
            Discard workout
          </button>
        </div>
      )}
    </Popup>
  )
}
