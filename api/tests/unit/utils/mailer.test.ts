import { describe, it, expect, vi } from "vitest";
import nodemailer from "nodemailer";
import config from "../../../src/utils/config";
import { mailConfigured, sendMail } from "../../../src/utils/mailer";

vi.mock("nodemailer");

const set = (mail: Partial<typeof config.mail>) => Object.assign(config.mail, { to: "", host: "", port: 587, user: "", pass: "" }, mail);

describe("correo", () => {
  it("necesita servidor y destino", () => {
    set({ host: "smtp.test" });
    expect(mailConfigured()).toBe(false);
    set({ host: "smtp.test", to: "a@b.cl" });
    expect(mailConfigured()).toBe(true);
  });

  it.each([[587, "u@b.cl", false, true], [465, "u@b.cl", true, false]])(
    "puerto %i: cifra siempre que hay clave",
    async (port, user, secure, requireTLS) => {
      const send = vi.fn();
      vi.mocked(nodemailer.createTransport).mockReturnValue({ sendMail: send } as never);
      set({ host: "smtp.test", to: "a@b.cl", port, user, pass: "x" });
      await sendMail("asunto", "texto");
      expect(vi.mocked(nodemailer.createTransport).mock.calls.at(-1)![0]).toMatchObject({ secure, requireTLS });
      expect(send).toHaveBeenCalledWith({ from: user, to: "a@b.cl", subject: "asunto", text: "texto" });
    },
  );
});
