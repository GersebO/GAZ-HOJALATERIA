import { useEventStore } from '@/store/zustand/event.store'

export const useEvent = () => {
  const summary = useEventStore((s) => s.summary)
  const hasError = useEventStore((s) => s.hasError)
  const errorMessage = useEventStore((s) => s.errorMessage)
  const eventTrack = useEventStore((s) => s.eventTrack)
  const eventGetSummary = useEventStore((s) => s.eventGetSummary)

  return { summary, hasError, errorMessage, eventTrack, eventGetSummary }
}
