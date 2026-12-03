// Refleja el jsonb de app.event_get_summary (migrations/005_event.sql)
export interface EventSummary {
  from: string;
  to: string;
  whatsappClicks: number;
  formSubmits: number;
  detailOpens: number;
}
