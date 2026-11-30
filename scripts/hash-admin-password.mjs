import { randomBytes, pbkdf2Sync } from "node:crypto";
import { stdin, stdout } from "node:process";

if (!stdin.isTTY || typeof stdin.setRawMode !== "function") {
  throw new Error("Run this command in an interactive terminal so the passcode is not echoed.");
}

const password = await new Promise((resolve, reject) => {
  let value = "";
  stdout.write("Admin passcode (hidden): ");
  stdin.setRawMode(true);
  stdin.resume();
  const onData = (chunk) => {
    for (const byte of chunk) {
      if (byte === 3) {
        cleanup();
        reject(new Error("Cancelled."));
        return;
      }
      if (byte === 13 || byte === 10) {
        cleanup();
        stdout.write("\n");
        resolve(value);
        return;
      }
      if (byte === 127 || byte === 8) {
        value = value.slice(0, -1);
      } else if (byte >= 32 && byte <= 126) {
        value += String.fromCharCode(byte);
      }
    }
  };
  function cleanup() {
    stdin.off("data", onData);
    stdin.setRawMode(false);
    stdin.pause();
  }
  stdin.on("data", onData);
});

if (password.length < 10) {
  throw new Error("Use a passcode with at least 10 characters.");
}

const iterations = 600_000;
const salt = randomBytes(16).toString("base64url");
const derived = pbkdf2Sync(password, salt, iterations, 32, "sha256").toString("base64url");
stdout.write("ADMIN_PASSWORD_HASH=pbkdf2$" + iterations + "$" + salt + "$" + derived + "\n");
stdout.write("Copy the hash value into Cloudflare Worker Secret ADMIN_PASSWORD_HASH. Do not commit it.\n");
