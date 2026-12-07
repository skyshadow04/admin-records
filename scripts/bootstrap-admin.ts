import "dotenv/config";
import { createInterface } from "node:readline/promises";
import { PrismaPg } from "@prisma/adapter-pg";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { betterAuth } from "better-auth/minimal";
import { PrismaClient } from "../generated/prisma/client";

function ask(question: string) {
  const readline = createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return readline.question(question).finally(() => readline.close());
}

function askHidden(question: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const input = process.stdin;
    if (!input.isTTY || typeof input.setRawMode !== "function") {
      reject(new Error("Run this command in an interactive terminal."));
      return;
    }

    let value = "";
    process.stdout.write(question);
    input.setRawMode(true);
    input.setEncoding("utf8");
    input.resume();

    function onData(data: string) {
      for (const character of data) {
        if (character === "\u0003") {
          input.setRawMode(false);
          input.pause();
          input.off("data", onData);
          process.stdout.write("\n");
          reject(new Error("Bootstrap cancelled."));
          return;
        }

        if (character === "\r" || character === "\n") {
          input.setRawMode(false);
          input.pause();
          input.off("data", onData);
          process.stdout.write("\n");
          resolve(value);
          return;
        }

        if (character === "\u007f" || character === "\b") {
          value = value.slice(0, -1);
        } else if (character >= " ") {
          value += character;
        }
      }
    }

    input.on("data", onData);
  });
}

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL must be set before bootstrapping an admin.");
}
if ((process.env.BETTER_AUTH_SECRET?.length ?? 0) < 32) {
  throw new Error("BETTER_AUTH_SECRET must be at least 32 characters.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

try {
  const existingAdmin = await prisma.account.findFirst({
    where: { providerId: "credential", role: "ADMIN" },
    select: { id: true },
  });

  if (existingAdmin) {
    throw new Error(
      "An administrator already exists. Use the superadmin page to manage accounts.",
    );
  }

  const name = (await ask("Administrator name: ")).trim();
  const email = (await ask("Administrator email: ")).trim().toLowerCase();
  const password = await askHidden("Administrator password (hidden): ");
  const passwordConfirmation = await askHidden("Confirm password (hidden): ");

  if (name.length < 2 || name.length > 100) {
    throw new Error("Name must be between 2 and 100 characters.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    throw new Error("Enter a valid email address.");
  }
  if (password.length < 8 || password.length > 128) {
    throw new Error("Password must be between 8 and 128 characters.");
  }
  if (password !== passwordConfirmation) {
    throw new Error("The passwords do not match.");
  }

  const auth = betterAuth({
    database: prismaAdapter(prisma, { provider: "postgresql" }),
    emailAndPassword: {
      enabled: true,
      disableSignUp: false,
      autoSignIn: false,
    },
  });

  const { user } = await auth.api.signUpEmail({
    body: { name, email, password },
  });

  await prisma.$transaction([
    prisma.account.updateMany({
      where: { userId: user.id, providerId: "credential" },
      data: { role: "ADMIN" },
    }),
    prisma.user.update({
      where: { id: user.id },
      data: { isEnabled: true },
    }),
  ]);

  console.log(`Administrator account created for ${email}.`);
} finally {
  await prisma.$disconnect();
}
