import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import app from "../../../src/app";
import * as ProjectService from "../../../src/services/project";
import * as AuthService from "../../../src/services/auth";
import { generateTokenPair } from "../../../src/utils/jwt";
import { MAX_IMAGE_BYTES } from "../../../src/middlewares/uploadImage";

vi.mock("../../../src/services/project");
vi.mock("../../../src/services/auth");

const id = "11111111-1111-4111-8111-111111111111";
const auth = () => `Bearer ${generateTokenPair({ sub: "u1", email: "a@b.cl", role: "admin" }).accessToken}`;
const upload = () => request(app).post(`/api/v1/projects/uploadImage/${id}`).set("Authorization", auth());
const project = { title: "A", slug: "a", service: "ductos-canaletas" };

describe("Trabajos (administración)", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(AuthService.isTokenRevoked).mockResolvedValue(false);
  });

  it("recibe una foto; sin archivo o demasiado grande → 400", async () => {
    expect((await upload().attach("image", Buffer.from("x"), "a.jpg")).status).toBe(201);
    expect((await upload()).status).toBe(400);
    expect((await upload().attach("image", Buffer.alloc(MAX_IMAGE_BYTES + 1), "a.jpg")).status).toBe(400);
  });

  it("crea (201), edita (200), lista y quita", async () => {
    const post = (body: object) => request(app).post("/api/v1/projects/upsert").set("Authorization", auth()).send(body);
    expect((await post(project)).status).toBe(201);
    expect((await post({ ...project, id })).status).toBe(200);
    expect((await post({ ...project, service: "general" })).status).toBe(400);
    expect((await request(app).get("/api/v1/projects/getAllAdmin").set("Authorization", auth())).status).toBe(200);
    expect((await request(app).delete(`/api/v1/projects/remove/${id}`).set("Authorization", auth())).status).toBe(200);
    expect((await request(app).delete(`/api/v1/projects/removeImage/${id}`).set("Authorization", auth())).status).toBe(200);
    expect(ProjectService.removeImage).toHaveBeenCalledWith(id);
  });

  it("rechaza token ausente, falso o revocado y ruta inexistente", async () => {
    const get = (header: string) => request(app).get("/api/v1/projects/getAllAdmin").set("Authorization", header);
    expect((await get("Bearer falso")).status).toBe(401);
    vi.mocked(AuthService.isTokenRevoked).mockResolvedValue(true);
    expect((await get(auth())).status).toBe(401);
    expect((await request(app).get("/api/v1/nada")).status).toBe(404);
  });
});
