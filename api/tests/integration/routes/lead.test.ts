import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import app from "../../../src/app";
import * as LeadService from "../../../src/services/lead";
import * as ProjectService from "../../../src/services/project";
import * as AuthService from "../../../src/services/auth";
import * as EventService from "../../../src/services/event";
import { generateTokenPair } from "../../../src/utils/jwt";

vi.mock("../../../src/services/lead");
vi.mock("../../../src/services/project");
vi.mock("../../../src/services/event");
vi.mock("../../../src/services/auth");

const bearer = (role: "admin" | "viewer" = "admin") => `Bearer ${generateTokenPair({ sub: "u1", email: "a@b.cl", role }).accessToken}`;
const id = "11111111-1111-4111-8111-111111111111";

describe("Rutas", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(AuthService.isTokenRevoked).mockResolvedValue(false);
    vi.mocked(LeadService.create).mockResolvedValue({ id: "l1", status: "nuevo", createdAt: "2026-12-02T00:00:00Z" });
  });

  it("201 al crear y el teléfono llega normalizado", async () => {
    const res = await request(app).post("/api/v1/leads/create").send({ name: "Ana", phone: "9 1234 5678" });
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ id: "l1", status: "nuevo" });
    expect(vi.mocked(LeadService.create).mock.calls[0][0]).toMatchObject({ phone: "+56912345678", service: "general" });
  });

  it("400 señala el campo inválido", async () => {
    const res = await request(app).post("/api/v1/leads/create").send({ name: "A", phone: "123", message: "x".repeat(1001) });
    expect(res.status).toBe(400);
    expect(res.body.details.map((d: { field: string }) => d.field).sort()).toEqual(["message", "name", "phone"]);
    expect(LeadService.create).not.toHaveBeenCalled();
  });

  it("el panel exige sesión y rol administrador", async () => {
    for (const [method, url] of [
      ["get", "/api/v1/leads/getAll"], ["post", `/api/v1/leads/updateStatus/${id}`], ["delete", `/api/v1/leads/remove/${id}`],
      ["get", "/api/v1/projects/getAllAdmin"], ["delete", `/api/v1/projects/remove/${id}`],
      ["post", `/api/v1/projects/uploadImage/${id}`], ["delete", `/api/v1/projects/removeImage/${id}`], ["post", "/api/v1/projects/upsert"], ["get", "/api/v1/events/getSummary"],
    ] as const) {
      expect((await request(app)[method](url)).status, url).toBe(401);
    }
    for (const url of ["/api/v1/leads/getAll", "/api/v1/projects/getAllAdmin", "/api/v1/events/getSummary"]) {
      expect((await request(app).get(url).set("Authorization", bearer("viewer"))).status, url).toBe(403);
    }
    expect((await request(app).delete("/api/v1/leads/remove/abc").set("Authorization", bearer())).status).toBe(400);
  });

  it("lista con filtros y paginación", async () => {
    vi.mocked(LeadService.getAll).mockResolvedValue({ items: [], total: 0, page: 2, pageSize: 20 });
    const res = await request(app).get("/api/v1/leads/getAll?status=nuevo&page=2").set("Authorization", bearer());
    expect(res.status).toBe(200);
    expect(vi.mocked(LeadService.getAll).mock.calls[0][0]).toMatchObject({ status: "nuevo", page: 2, pageSize: 20 });
  });

  it("cambia estado y elimina", async () => {
    const auth = bearer();
    expect((await request(app).post(`/api/v1/leads/updateStatus/${id}`).set("Authorization", auth).send({ status: "contactado" })).status).toBe(200);
    expect((await request(app).post(`/api/v1/leads/updateStatus/${id}`).set("Authorization", auth).send({ status: "otro" })).status).toBe(400);
    expect((await request(app).delete(`/api/v1/leads/remove/${id}`).set("Authorization", auth)).status).toBe(200);
  });

  it("la galería es pública", async () => {
    vi.mocked(ProjectService.getAll).mockResolvedValue([]);
    expect((await request(app).get("/api/v1/projects/getAll")).status).toBe(200);
    expect((await request(app).get("/api/v1/projects/getBySlug/canaletas")).status).toBe(200);
  });

  it("la medición rechaza datos personales", async () => {
    vi.mocked(EventService.register).mockResolvedValue({ id: "e1" });
    const post = (body: object) => request(app).post("/api/v1/events/register").send(body);
    expect((await post({ type: "form_submit", origin: "form" })).status).toBe(201);
    expect((await post({ type: "form_submit", origin: "form", phone: "+56912345678" })).status).toBe(400);
  });

  it("429 tras demasiadas solicitudes", async () => {
    let last = 0;
    for (let i = 0; i < 12; i++) last = (await request(app).post("/api/v1/leads/create").send({ name: "Ana", phone: "912345678" })).status;
    expect(last).toBe(429);
  });
});
