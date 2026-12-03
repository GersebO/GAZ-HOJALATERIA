import { useLeadStore } from '@/store/zustand/lead.store'

export const useLead = () => {
  const leadPage = useLeadStore((s) => s.leadPage)
  const filters = useLeadStore((s) => s.filters)
  const isSent = useLeadStore((s) => s.isSent)
  const isLoading = useLeadStore((s) => s.isLoading)
  const hasError = useLeadStore((s) => s.hasError)
  const errorMessage = useLeadStore((s) => s.errorMessage)
  const fieldErrors = useLeadStore((s) => s.fieldErrors)
  const leadCreate = useLeadStore((s) => s.leadCreate)
  const leadGetAll = useLeadStore((s) => s.leadGetAll)
  const leadUpdateStatus = useLeadStore((s) => s.leadUpdateStatus)
  const leadRemove = useLeadStore((s) => s.leadRemove)
  const leadReset = useLeadStore((s) => s.leadReset)

  return { leadPage, filters, isSent, isLoading, hasError, errorMessage, fieldErrors, leadCreate, leadGetAll, leadUpdateStatus, leadRemove, leadReset }
}
