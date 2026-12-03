export const insert = "SELECT app.lead_insert($1, $2, $3, $4) AS data";
export const getAll = "SELECT app.lead_get_all($1, $2, $3, $4, $5, $6) AS data";
export const updateStatus = "SELECT app.lead_update_status($1, $2, $3) AS data";
export const remove = "SELECT app.lead_delete_by_id($1) AS data";
export const claimPending = "SELECT app.lead_claim_pending($1) AS data";
export const notifySuccess = "SELECT app.lead_notify_success($1) AS data";
export const notifyFailure = "SELECT app.lead_notify_failure($1) AS data";
