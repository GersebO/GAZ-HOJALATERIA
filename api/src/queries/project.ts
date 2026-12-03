export const getAll = "SELECT app.project_get_all() AS data";
export const getAllAdmin = "SELECT app.project_get_all_admin() AS data";
export const getBySlug = "SELECT app.project_get_by_slug($1) AS data";
export const upsert = "SELECT app.project_upsert($1, $2, $3, $4, $5, $6, $7, $8) AS data";
export const remove = "SELECT app.project_delete_by_id($1) AS data";
export const insertImage = "SELECT app.project_image_insert($1, $2, $3) AS data";
export const removeImage = "SELECT app.project_image_delete_by_id($1) AS data";
