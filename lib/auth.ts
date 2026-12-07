import "server-only";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { betterAuth } from "better-auth/minimal";
import { prisma } from "@/lib/prisma";

function createAuth(disableSignUp: boolean) {
  return betterAuth({
    database: prismaAdapter(prisma, {
      provider: "postgresql",
    }),
    emailAndPassword: {
      enabled: true,
      disableSignUp,
      autoSignIn: false,
    },
    hooks: {
      before: createAuthMiddleware(async (context) => {
        if (context.path !== "/sign-in/email") {
          return;
        }

        const email = context.body?.email;
        if (typeof email !== "string") {
          return;
        }

        const user = await prisma.user.findUnique({
          where: { email: email.trim().toLowerCase() },
          select: { isEnabled: true },
        });

        if (!user?.isEnabled) {
          throw new APIError("FORBIDDEN", {
            message: "Invalid email or password.",
          });
        }
      }),
    },
  });
}

export const auth = createAuth(true);
export const adminAuth = createAuth(false);
