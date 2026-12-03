import { describe, it, expect, vi, beforeEach } from "vitest";
import * as LeadService from "../../../src/services/lead";
import * as NotificationService from "../../../src/services/notification";
import * as LeadModel from "../../../src/models/lead";
import * as mailer from "../../../src/utils/mailer";
import { createLeadSchema } from "../../../src/schemas/lead";

vi.mock("../../../src/models/lead");
vi.mock("../../../src/utils/mailer");

const input = createLeadSchema.parse({ name: "Juan Pérez", phone: "9 1234 5678", message: "12 m de canaleta" });
const pending = {
  id: "l1", name: "Juan\r\nPérez", phone: "+56912345678", service: "ductos-canaletas" as const,
  message: "12 m de canaleta", createdAt: "2026-12-02T22:56:00-03:00",
};

describe("Solicitudes", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(mailer.mailConfigured).mockReturnValue(true);
    vi.mocked(LeadModel.claimPending).mockResolvedValue([]);
    vi.mocked(LeadModel.insert).mockResolvedValue({ id: "l1", status: "nuevo", createdAt: pending.createdAt });
  });

  it.each(["9 1234 5678", "+56 9 1234 5678", "56912345678", "(+56) 9-1234-5678"])("normaliza el teléfono %s", (phone) => {
    expect(createLeadSchema.parse({ name: "Ana", phone }).phone).toBe("+56912345678");
  });

  it.each(["22 345 6789", "1234", "+54 9 1234 5678", "abc"])("rechaza el teléfono %s", (phone) => {
    expect(createLeadSchema.safeParse({ name: "Ana", phone }).success).toBe(false);
  });

  it("guarda antes de notificar", async () => {
    await LeadService.create(input);
    expect(LeadModel.insert).toHaveBeenCalledWith(input);
    await vi.waitFor(() => expect(LeadModel.claimPending).toHaveBeenCalled());
    expect(vi.mocked(LeadModel.insert).mock.invocationCallOrder[0])
      .toBeLessThan(vi.mocked(LeadModel.claimPending).mock.invocationCallOrder[0]);
  });

  it("si no se puede guardar, no se notifica ni se confirma", async () => {
    vi.mocked(LeadModel.insert).mockRejectedValue(new Error("base caída"));
    await expect(LeadService.create(input)).rejects.toThrow("base caída");
    expect(LeadModel.claimPending).not.toHaveBeenCalled();
  });

  it("propaga los errores al cambiar estado y eliminar", async () => {
    vi.mocked(LeadModel.updateStatus).mockRejectedValue(new Error("AP404"));
    vi.mocked(LeadModel.remove).mockRejectedValue(new Error("AP404"));
    await expect(LeadService.updateStatus("1", { status: "ganado" })).rejects.toThrow("AP404");
    await expect(LeadService.remove("1")).rejects.toThrow("AP404");
  });

  it("descarta el spam del campo trampa sin guardar ni notificar", async () => {
    const receipt = await LeadService.create({ ...input, website: "http://spam" });
    expect(receipt.status).toBe("nuevo");
    expect(LeadModel.insert).not.toHaveBeenCalled();
    expect(LeadModel.claimPending).not.toHaveBeenCalled();
  });

  it("si el correo falla, la solicitud se guarda igual y queda para reintento", async () => {
    vi.mocked(LeadModel.claimPending).mockResolvedValueOnce([pending]);
    vi.mocked(mailer.sendMail).mockRejectedValue(new Error("SMTP caído"));
    await expect(LeadService.create(input)).resolves.toMatchObject({ id: "l1" });
    await vi.waitFor(() => expect(LeadModel.notifyFailure).toHaveBeenCalledWith("l1"));
    expect(LeadModel.notifySuccess).not.toHaveBeenCalled();
  });

  it("envía el correo con los datos y marca la solicitud como notificada", async () => {
    vi.mocked(LeadModel.claimPending).mockResolvedValueOnce([pending]);
    await NotificationService.processPending();
    const [subject, text] = vi.mocked(mailer.sendMail).mock.calls[0];
    expect(subject).not.toMatch(/[\r\n]/);
    for (const part of ["+56912345678", "https://wa.me/56912345678", "Ductos y Canaletas", "12 m de canaleta", "2026"]) {
      expect(text).toContain(part);
    }
    expect(LeadModel.notifySuccess).toHaveBeenCalledWith("l1");
  });

  it("sin SMTP configurado no consume intentos", async () => {
    vi.mocked(mailer.mailConfigured).mockReturnValue(false);
    await NotificationService.processPending();
    expect(LeadModel.claimPending).not.toHaveBeenCalled();
  });
});
