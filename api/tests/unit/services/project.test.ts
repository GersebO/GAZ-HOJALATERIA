import { describe, it, expect, vi, beforeEach } from "vitest";
import sharp from "sharp";
import * as ProjectService from "../../../src/services/project";
import * as ProjectModel from "../../../src/models/project";
import * as storage from "../../../src/utils/storage";
import { ConflictError, ValidationError } from "../../../src/utils/errors";

vi.mock("../../../src/models/project");
vi.mock("../../../src/utils/storage");

const png = () => sharp({ create: { width: 40, height: 30, channels: 3, background: "#ff6b00" } }).png().toBuffer();

describe("Trabajos", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(storage.saveImage).mockResolvedValue("/uploads/a.webp");
  });

  it("guarda la foto convertida a WebP", async () => {
    await ProjectService.addImage("p1", await png(), "Frente");
    const saved = vi.mocked(storage.saveImage).mock.calls[0][0];
    expect((await sharp(saved).metadata()).format).toBe("webp");
    expect(ProjectModel.insertImage).toHaveBeenCalledWith("p1", "/uploads/a.webp", "Frente");
  });

  it("borra el archivo si la base rechaza la foto", async () => {
    vi.mocked(ProjectModel.insertImage).mockRejectedValue(new ConflictError("x"));
    await expect(ProjectService.addImage("p1", await png(), "")).rejects.toBeInstanceOf(ConflictError);
    expect(storage.deleteImage).toHaveBeenCalledWith("/uploads/a.webp");
  });

  it("rechaza un archivo que no es imagen", async () => {
    await expect(ProjectService.addImage("p1", Buffer.from("hola"), "")).rejects.toBeInstanceOf(ValidationError);
    expect(storage.saveImage).not.toHaveBeenCalled();
  });

  it("delega lecturas y borrados en el model", async () => {
    await ProjectService.getAll(); await ProjectService.getAllAdmin(); await ProjectService.getBySlug("a");
    await ProjectService.remove("1"); await ProjectService.removeImage("2");
    expect(ProjectModel.removeImage).toHaveBeenCalledWith("2");
  });
});
