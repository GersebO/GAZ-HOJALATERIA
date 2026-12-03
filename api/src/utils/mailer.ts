import nodemailer from "nodemailer";
import config from "./config";

export const mailConfigured = (): boolean => Boolean(config.mail.host && config.mail.to);

export async function sendMail(subject: string, text: string): Promise<void> {
  const { host, port, user, pass, to } = config.mail;
  const transport = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    requireTLS: port !== 465 && Boolean(user), // nunca enviar la clave sin cifrar
    auth: user ? { user, pass } : undefined,
    connectionTimeout: 10_000,
    socketTimeout: 20_000,
  });
  await transport.sendMail({ from: user || to, to, subject, text });
}
