import { describe, it, expect, vi, beforeEach } from "vitest";
import { dbQuery } from "../../src/utils/database";
import * as Lead from "../../src/models/lead";
import * as Project from "../../src/models/project";
import * as Event from "../../src/models/event";
import * as User from "../../src/models/user";
import * as LeadService from "../../src/services/lead";
import * as EventService from "../../src/services/event";

describe("models y services delegan en las funciones de la base", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(dbQuery).mockResolvedValue([]);
  });

  const lastCall = () => vi.mocked(dbQuery).mock.calls.at(-1)!;

  it("solicitudes: filtros ausentes llegan como NULL", async () => {
    await LeadService.getAll({ page: 1, pageSize: 20 });
    expect(lastCall()).toEqual([expect.stringContaining("lead_get_all"), [null, null, null, null, 1, 20]]);
    await LeadService.updateStatus("1", { status: "ganado" });
    expect(lastCall()[1]).toEqual(["1", "ganado", null]);
    await LeadService.remove("1");
    expect(lastCall()[0]).toContain("lead_delete_by_id");
    await Lead.claimPending(5); await Lead.notifySuccess("1"); await Lead.notifyFailure("1");
    await Lead.insert({ name: "Ana", phone: "+56912345678", service: "general", message: "", website: "" });
    expect(lastCall()[1]).toEqual(["Ana", "+56912345678", "general", ""]);
  });

  it("trabajos", async () => {
    await Project.getAll(); await Project.getAllAdmin(); await Project.getBySlug("a"); await Project.remove("1");
    await Project.insertImage("1", "/uploads/a.webp", ""); await Project.removeImage("2");
    await Project.upsert({ slug: "a", service: "ductos-canaletas", title: "A", material: "", description: "", isActive: true, sortOrder: 0 });
    expect(lastCall()[1]).toEqual([null, "a", "ductos-canaletas", "A", "", "", true, 0]);
  });

  it("medición: sin fechas resume 30 días", async () => {
    await EventService.register({ type: "form_submit", origin: "form", slug: null });
    expect(lastCall()[1]).toEqual(["form_submit", "form", null]);
    await EventService.getSummary(undefined, "2026-12-02");
    expect(lastCall()[1]).toEqual(["2026-11-03", "2026-12-02"]);
    await Event.getSummary("2026-01-01", "2026-01-02");
  });

  it("usuarios y tokens", async () => {
    await User.upsert(null, "a@b.cl", "admin", "hash", true);
    expect(lastCall()[0]).toContain("user_upsert");
  });
});
