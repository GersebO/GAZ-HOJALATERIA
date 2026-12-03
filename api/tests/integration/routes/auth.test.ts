import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import app from "../../../src/app";
import * as AuthService from "../../../src/services/auth";
import { generateTokenPair } from "../../../src/utils/jwt";
import { UnauthorizedError } from "../../../src/utils/errors";

vi.mock("../../../src/services/auth");

const tokens = () => generateTokenPair({ sub: "u1", email: "a@b.cl", role: "admin" });
const credentials = { email: "a@b.cl", password: "clave-correcta" };

describe("Rutas de autenticación", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(AuthService.isTokenRevoked).mockResolvedValue(false);
  });

  it("login entrega el access token y el refresh en cookie httpOnly", async () => {
    vi.mocked(AuthService.login).mockResolvedValue(tokens());
    const res = await request(app).post("/api/v1/auth/login").send(credentials);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty("accessToken");
    expect(res.body.data).not.toHaveProperty("refreshToken");
    expect(res.headers["set-cookie"][0]).toContain("HttpOnly");
  });

  it("401 con el formato estándar", async () => {
    vi.mocked(AuthService.login).mockRejectedValue(new UnauthorizedError("Credenciales inválidas"));
    const res = await request(app).post("/api/v1/auth/login").send(credentials);
    expect(res.status).toBe(401);
    expect(res.body).toMatchObject({ success: false, data: null, error: "Credenciales inválidas" });
  });

  it("refresh sin cookie → 401; con cookie renueva", async () => {
    expect((await request(app).post("/api/v1/auth/refresh")).status).toBe(401);
    vi.mocked(AuthService.refresh).mockResolvedValue(tokens());
    expect((await request(app).post("/api/v1/auth/refresh").set("Cookie", "refreshToken=x")).status).toBe(200);
  });

  it("me y logout con sesión", async () => {
    vi.mocked(AuthService.me).mockResolvedValue({ id: "u1", email: "a@b.cl", role: "admin" });
    const header = `Bearer ${tokens().accessToken}`;
    expect((await request(app).get("/api/v1/auth/me").set("Authorization", header)).status).toBe(200);
    expect((await request(app).post("/api/v1/auth/logout").set("Authorization", header)).status).toBe(200);
  });

  it("JSON mal formado → 400 y cuerpo enorme → 413, nunca 500", async () => {
    const post = (body: string) => request(app).post("/api/v1/events/register").set("Content-Type", "application/json").send(body);
    const bad = await post("{bad");
    expect(bad.status).toBe(400);
    expect(bad.body).toMatchObject({ success: false, data: null });
    expect((await post(JSON.stringify({ a: "x".repeat(20_000) }))).status).toBe(413);
  });
});
