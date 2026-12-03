// Crea un usuario administrador del panel. Uso: yarn create-admin
// La contraseña se pide por teclado (sin eco) y nunca queda en el historial de la terminal.
import bcrypt from "bcryptjs";
import readline from "readline";
import { Writable } from "stream";
import * as UserModel from "../models/user";
import pool from "../utils/database";

let muted = false;
const output = new Writable({
  write(chunk, _encoding, done) {
    if (!muted) process.stdout.write(chunk);
    done();
  },
});
// Una sola interfaz con iterador: también funciona si las respuestas llegan por tubería
const rl = readline.createInterface({ input: process.stdin, output, terminal: process.stdin.isTTY });
const lines = rl[Symbol.asyncIterator]();

async function ask(question: string, hidden = false): Promise<string> {
  process.stdout.write(question);
  muted = hidden;
  const { value } = await lines.next();
  muted = false;
  if (hidden) process.stdout.write("\n");
  return value ?? "";
}

async function main(): Promise<void> {
  const email = (await ask("Correo del administrador: ")).trim().toLowerCase();
  const password = await ask("Contraseña (mínimo 10 caracteres): ", true);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Correo inválido");
  if (password.length < 10 || Buffer.byteLength(password) > 72) {
    throw new Error("La contraseña debe tener entre 10 y 72 caracteres");
  }
  await UserModel.upsert(null, email, "admin", await bcrypt.hash(password, 12), true);
  process.stdout.write(`Administrador ${email} creado.\n`);
}

main()
  .catch((err: Error) => {
    process.stderr.write(`Error: ${err.message}\n`);
    process.exitCode = 1;
  })
  .finally(() => {
    rl.close();
    return pool.end();
  });
