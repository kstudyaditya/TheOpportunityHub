import { randomBytes, randomUUID, scrypt as scryptCallback } from "node:crypto";
import { StringDecoder } from "node:string_decoder";
import { createInterface } from "node:readline";
import { loadEnvConfig } from "@next/env";
import { MongoClient } from "mongodb";

loadEnvConfig(process.cwd());

function ask(question) {
  const readline = createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => readline.question(question, (answer) => {
    readline.close();
    resolve(answer);
  }));
}

function askSecret(question) {
  if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== "function") {
    throw new Error("Run this command in an interactive terminal to enter the admin password securely.");
  }

  return new Promise((resolve, reject) => {
    const decoder = new StringDecoder("utf8");
    let value = "";
    process.stdout.write(question);
    process.stdin.setRawMode(true);
    process.stdin.resume();

    function finish(error) {
      process.stdin.setRawMode(false);
      process.stdin.pause();
      process.stdin.removeListener("data", onData);
      process.stdout.write("\n");
      if (error) reject(error);
      else resolve(value);
    }

    function onData(chunk) {
      for (const character of decoder.write(chunk)) {
        if (character === "\u0003") {
          finish(new Error("Admin setup cancelled."));
          return;
        }
        if (character === "\r" || character === "\n") {
          finish();
          return;
        }
        if (character === "\u007f" || character === "\b") {
          value = value.slice(0, -1);
        } else {
          value += character;
        }
      }
    }

    process.stdin.on("data", onData);
  });
}

function derivePassword(password, salt) {
  return new Promise((resolve, reject) => {
    scryptCallback(password, salt, 64, (error, key) => {
      if (error) reject(error);
      else resolve(key.toString("hex"));
    });
  });
}

async function main() {
  const email = String(await ask("Administrator email: ")).trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    throw new Error("Enter a valid email address.");
  }
  const password = await askSecret("Password (minimum 12 characters): ");
  const confirmation = await askSecret("Confirm password: ");
  if (password.length < 12 || password.length > 128) {
    throw new Error("The password must be between 12 and 128 characters.");
  }
  if (password !== confirmation) throw new Error("The passwords do not match.");

  const uri = process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017";
  const databaseName = process.env.MONGODB_DATABASE ?? "opportunity_hub";
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db(databaseName);
    const users = db.collection("users");
    await users.createIndex({ email: 1 }, { unique: true });
    if (await users.findOne({ email })) {
      throw new Error("An account with this email already exists.");
    }

    const salt = randomBytes(16).toString("hex");
    await users.insertOne({
      _id: randomUUID(),
      name: "Administrator",
      email,
      role: "admin",
      passwordSalt: salt,
      passwordHash: await derivePassword(password, salt),
      createdAt: new Date(),
    });
    console.log("Administrator account created in the configured MongoDB database.");
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Unable to create administrator account.");
  process.exitCode = 1;
});
