export const register = "SELECT app.event_register($1, $2, $3) AS data";
export const getSummary = "SELECT app.event_get_summary($1, $2) AS data";
