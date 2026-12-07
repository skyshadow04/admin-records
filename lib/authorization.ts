import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function getEnabledSession() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { isEnabled: true },
  });

  return user?.isEnabled ? session : null;
}

export async function requireAdminUser() {
  const session = await getEnabledSession();

  if (!session) {
    redirect("/auth/login");
  }

  const account = await prisma.account.findFirst({
    where: {
      userId: session.user.id,
      providerId: "credential",
    },
    select: { role: true },
  });

  if (account?.role !== "ADMIN") {
    redirect("/dashboard");
  }

  return { userId: session.user.id };
}
