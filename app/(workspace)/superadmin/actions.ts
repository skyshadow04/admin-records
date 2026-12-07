"use server";

import { APIError } from "better-auth/api";
import { hashPassword } from "better-auth/crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { adminAuth } from "@/lib/auth";
import { requireAdminUser } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";

type ActionState = { error?: string; success?: string } | undefined;

function getStringField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : null;
}

export async function createAccountAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdminUser();

  const name = formData.get("name");
  const email = formData.get("email");
  const password = formData.get("password");

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return { error: "Enter a name, email, and password." };
  }

  const normalizedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();

  if (normalizedName.length < 2 || normalizedName.length > 100) {
    return { error: "Name must be between 2 and 100 characters." };
  }

  if (
    normalizedEmail.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
  ) {
    return { error: "Enter a valid email address." };
  }

  if (password.length < 8 || password.length > 128) {
    return { error: "Password must be between 8 and 128 characters." };
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    select: { id: true },
  });

  if (existingUser) {
    return { error: "An account with that email already exists." };
  }

  try {
    await adminAuth.api.signUpEmail({
      body: {
        name: normalizedName,
        email: normalizedEmail,
        password,
      },
      headers: await headers(),
    });
  } catch (error) {
    if (error instanceof APIError) {
      return { error: error.message || "Unable to create the account." };
    }

    throw error;
  }

  revalidatePath("/superadmin");
  return { success: "Account created. Enable it below before the user signs in." };
}

export async function updateAccountAction(
  userId: string,
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { userId: adminUserId } = await requireAdminUser();

  if (typeof userId !== "string" || userId.length === 0) {
    return { error: "Invalid account." };
  }

  const rawName = getStringField(formData, "name");
  const rawEmail = getStringField(formData, "email");
  const password = getStringField(formData, "password");
  const role = getStringField(formData, "role");

  if (
    rawName === null ||
    rawEmail === null ||
    password === null ||
    role === null
  ) {
    return { error: "Complete the account details." };
  }

  const name = rawName.trim();
  const email = rawEmail.trim().toLowerCase();

  if (name.length < 2 || name.length > 100) {
    return { error: "Name must be between 2 and 100 characters." };
  }
  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return { error: "Enter a valid email address." };
  }
  if (password.length > 0 && (password.length < 8 || password.length > 128)) {
    return { error: "Password must be between 8 and 128 characters." };
  }
  if (role !== "USER" && role !== "ADMIN") {
    return { error: "Choose a valid account role." };
  }

  const passwordHash = password.length > 0 ? await hashPassword(password) : null;

  const result = await prisma.$transaction(
    async (transaction) => {
      const user = await transaction.user.findUnique({
        where: { id: userId },
        select: {
          email: true,
          isEnabled: true,
          accounts: {
            where: { providerId: "credential" },
            select: { id: true, role: true },
          },
        },
      });

      const credentialAccount = user?.accounts[0];
      if (!user || !credentialAccount) {
        return { error: "Credential account not found." };
      }

      const existingUser = await transaction.user.findUnique({
        where: { email },
        select: { id: true },
      });
      if (existingUser && existingUser.id !== userId) {
        return { error: "An account with that email already exists." };
      }

      if (userId === adminUserId && credentialAccount.role !== role) {
        return { error: "You cannot change your own role." };
      }

      if (
        user.isEnabled &&
        credentialAccount.role === "ADMIN" &&
        role === "USER"
      ) {
        const otherEnabledAdmins = await transaction.user.count({
          where: {
            id: { not: userId },
            isEnabled: true,
            accounts: {
              some: { providerId: "credential", role: "ADMIN" },
            },
          },
        });

        if (otherEnabledAdmins === 0) {
          return {
            error: "The last enabled administrator cannot be changed to a user.",
          };
        }
      }

      await transaction.user.update({
        where: { id: userId },
        data: {
          name,
          email,
          ...(email !== user.email ? { emailVerified: false } : {}),
        },
      });

      await transaction.account.update({
        where: { id: credentialAccount.id },
        data: {
          role,
          ...(passwordHash ? { password: passwordHash } : {}),
        },
      });

      if (passwordHash) {
        await transaction.session.deleteMany({ where: { userId } });
      }

      return { success: "Account details updated." };
    },
    { isolationLevel: "Serializable" },
  );

  if (result.success) {
    revalidatePath("/superadmin");
    revalidatePath("/dashboard");
  }
  return result;
}

export async function setAccountEnabledAction(
  userId: string,
  isEnabled: boolean,
  _previousState: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  void _previousState;
  void _formData;
  const { userId: adminUserId } = await requireAdminUser();

  if (typeof userId !== "string" || typeof isEnabled !== "boolean") {
    return { error: "Invalid account update." };
  }

  if (!isEnabled && userId === adminUserId) {
    return { error: "You cannot disable your own account." };
  }

  const result = await prisma.$transaction(
    async (transaction) => {
      const user = await transaction.user.findUnique({
        where: { id: userId },
        select: {
          isEnabled: true,
          accounts: {
            where: { providerId: "credential" },
            select: { role: true },
          },
        },
      });

      if (!user) {
        return { error: "Account not found." };
      }

      if (user.isEnabled === isEnabled) {
        return { success: `Account is already ${isEnabled ? "enabled" : "disabled"}.` };
      }

      const isAdmin = user.accounts[0]?.role === "ADMIN";
      if (!isEnabled && isAdmin) {
        const enabledAdminCount = await transaction.user.count({
          where: {
            isEnabled: true,
            accounts: {
              some: { providerId: "credential", role: "ADMIN" },
            },
          },
        });

        if (enabledAdminCount <= 1) {
          return { error: "The last enabled administrator cannot be disabled." };
        }
      }

      await transaction.user.update({
        where: { id: userId },
        data: { isEnabled },
      });

      if (!isEnabled) {
        await transaction.session.deleteMany({
          where: { userId },
        });
      }

      return { success: `Account ${isEnabled ? "enabled" : "disabled"}.` };
    },
    { isolationLevel: "Serializable" },
  );

  revalidatePath("/superadmin");
  revalidatePath("/dashboard");
  return result;
}
