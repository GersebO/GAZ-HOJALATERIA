import { describe, it, expect, vi, beforeEach } from "vitest";
import bcrypt from "bcryptjs";
import * as AuthService from "../../../src/services/auth";
import * as UserModel from "../../../src/models/user";
import { generateTokenPair, hashToken } from "../../../src/utils/jwt";
import { ConflictError, NotFoundError, UnauthorizedError } from "../../../src/utils/errors";

vi.mock("../../../src/models/user");

const user = { id: "u1", email: "a@b.cl", role: "admin" as const };
const stored = { id: "t1", userId: "u1", expiresAt: new Date(), revokedAt: null };
const withPassword = async (isActive = true) => ({
  ...user, isActive, passwordHash: await bcrypt.hash("clave-correcta", 4), createdAt: new Date(), updatedAt: null,
});

describe("AuthService", () => {
  beforeEach(() => vi.resetAllMocks());

  it("login correcto emite tokens y guarda solo el hash del refresh", async () => {
    vi.mocked(UserModel.getByEmail).mockResolvedValue(await withPassword());
    const tokens = await AuthService.login(user.email, "clave-correcta");
    expect(UserModel.insertRefreshToken).toHaveBeenCalledWith("u1", hashToken(tokens.refreshToken), expect.any(Date));
  });

  it("clave mala, usuario inactivo o correo inexistente → 401 genérico", async () => {
    vi.mocked(UserModel.getByEmail).mockResolvedValueOnce(await withPassword());
    await expect(AuthService.login(user.email, "mala")).rejects.toThrow("Credenciales inválidas");
    vi.mocked(UserModel.getByEmail).mockResolvedValueOnce(await withPassword(false));
    await expect(AuthService.login(user.email, "clave-correcta")).rejects.toBeInstanceOf(UnauthorizedError);
    vi.mocked(UserModel.getByEmail).mockRejectedValueOnce(new NotFoundError());
    await expect(AuthService.login("x@y.cl", "clave")).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it("refresh rota el token", async () => {
    vi.mocked(UserModel.getRefreshTokenByHash).mockResolvedValue(stored);
    vi.mocked(UserModel.getActiveById).mockResolvedValue(user);
    await AuthService.refresh(generateTokenPair({ sub: "u1", email: user.email, role: "admin" }).refreshToken);
    expect(UserModel.revokeRefreshToken).toHaveBeenCalledWith("t1");
    expect(UserModel.insertRefreshToken).toHaveBeenCalled();
  });

  it("reusar un token revocado cierra todas las sesiones", async () => {
    vi.mocked(UserModel.getRefreshTokenByHash).mockResolvedValue({ ...stored, revokedAt: new Date() });
    const { refreshToken } = generateTokenPair({ sub: "u1", email: user.email, role: "admin" });
    await expect(AuthService.refresh(refreshToken)).rejects.toBeInstanceOf(UnauthorizedError);
    expect(UserModel.revokeAllRefreshTokens).toHaveBeenCalledWith("u1");
  });

  it("refresh inválido, desconocido, ajeno o concurrente → 401", async () => {
    const { refreshToken } = generateTokenPair({ sub: "u1", email: user.email, role: "admin" });
    await expect(AuthService.refresh("basura")).rejects.toBeInstanceOf(UnauthorizedError);
    vi.mocked(UserModel.getRefreshTokenByHash).mockRejectedValueOnce(new NotFoundError());
    await expect(AuthService.refresh(refreshToken)).rejects.toBeInstanceOf(UnauthorizedError);
    vi.mocked(UserModel.getRefreshTokenByHash).mockResolvedValueOnce({ ...stored, userId: "otro" });
    await expect(AuthService.refresh(refreshToken)).rejects.toBeInstanceOf(UnauthorizedError);
    vi.mocked(UserModel.getRefreshTokenByHash).mockResolvedValueOnce(stored);
    vi.mocked(UserModel.revokeRefreshToken).mockRejectedValueOnce(new ConflictError());
    await expect(AuthService.refresh(refreshToken)).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it("logout bloquea el access token y revoca las sesiones", async () => {
    await AuthService.logout({ sub: "u1", email: user.email, role: "admin", jti: "j1", exp: 2_000_000_000 });
    expect(UserModel.blacklistToken).toHaveBeenCalledWith("j1", "u1", expect.any(Date));
    expect(UserModel.revokeAllRefreshTokens).toHaveBeenCalledWith("u1");
  });

  it("me de un usuario eliminado → 401; limpieza y blacklist delegan en el model", async () => {
    vi.mocked(UserModel.getActiveById).mockRejectedValue(new NotFoundError());
    await expect(AuthService.me("u1")).rejects.toBeInstanceOf(UnauthorizedError);
    vi.mocked(UserModel.isTokenBlacklisted).mockResolvedValue(true);
    expect(await AuthService.isTokenRevoked("j")).toBe(true);
    await AuthService.cleanupTokens();
    expect(UserModel.cleanupTokens).toHaveBeenCalled();
  });
});
