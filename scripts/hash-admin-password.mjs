import { randomBytes, pbkdf2Sync } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

const prompt = createInterface({ input: stdin, output: stdout });
try {
  const password = await prompt.question("Admin passcode (input hidden is not supported in this terminal): ");
  if (password.length < 10) {
    throw new Error("Use a passcode with at least 10 characters.");
  }
  const iterations = 600_000;
  const salt = randomBytes(16).toString("base64url");
  const derived = pbkdf2Sync(password, salt, iterations, 32, "sha256").toString("base64url");
  stdout.write("\nADMIN_PASSWORD_HASH=pbkdf2$" + iterations + "$" + salt + "$" + derived + "\n");
  stdout.write("Copy the hash value into Cloudflare Worker Secret ADMIN_PASSWORD_HASH. Do not commit it.\n");
} finally {
  prompt.close();
}
