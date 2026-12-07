"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  createAccountAction,
  setAccountEnabledAction,
  updateAccountAction,
} from "@/app/(workspace)/superadmin/actions";

type ManagedAccount = {
  id: string;
  name: string;
  email: string;
  isEnabled: boolean;
  role: "USER" | "ADMIN";
};

type ActionState = { error?: string; success?: string } | undefined;

const inputClassName =
  "mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200";

export function AccountManager({
  accounts,
  currentAdminId,
  enabledAdminCount,
  page,
  totalPages,
  totalUsers,
}: {
  accounts: ManagedAccount[];
  currentAdminId: string;
  enabledAdminCount: number;
  page: number;
  totalPages: number;
  totalUsers: number;
}) {
  const [createState, createAction, isCreating] = useActionState<
    ActionState,
    FormData
  >(createAccountAction, undefined);

  return (
    <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <section className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold">Create account</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          New accounts are disabled until you enable them below.
        </p>
        <form action={createAction} className="mt-6 space-y-4">
          <div>
            <label htmlFor="name" className="text-sm font-medium">
              Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              minLength={2}
              maxLength={100}
              required
              className={inputClassName}
            />
          </div>
          <div>
            <label htmlFor="email" className="text-sm font-medium">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={254}
              required
              className={inputClassName}
            />
          </div>
          <div>
            <label htmlFor="password" className="text-sm font-medium">
              Initial password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              required
              className={inputClassName}
            />
          </div>
          {createState?.error && (
            <p role="alert" className="text-sm text-red-700">
              {createState.error}
            </p>
          )}
          {createState?.success && (
            <p role="status" className="text-sm text-green-700">
              {createState.success}
            </p>
          )}
          <button
            type="submit"
            disabled={isCreating}
            className="w-full rounded-lg bg-slate-900 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isCreating ? "Creating..." : "Create user account"}
          </button>
        </form>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Accounts</h2>
        <ul className="mt-4 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white shadow-sm">
          {accounts.map((account) => (
            <AccountRow
              key={account.id}
              account={account}
              currentAdminId={currentAdminId}
              enabledAdminCount={enabledAdminCount}
            />
          ))}
          {totalUsers === 0 && (
            <li className="p-6 text-sm text-slate-600">
              No accounts have been created.
            </li>
          )}
        </ul>
        <nav
          aria-label="Account list pagination"
          className="mt-4 flex items-center justify-between"
        >
          <span className="text-sm text-slate-600">
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            {page > 1 ? (
              <Link
                href={`/superadmin?page=${page - 1}`}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-100"
              >
                Previous
              </Link>
            ) : (
              <span className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-400">
                Previous
              </span>
            )}
            {page < totalPages ? (
              <Link
                href={`/superadmin?page=${page + 1}`}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-100"
              >
                Next
              </Link>
            ) : (
              <span className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-400">
                Next
              </span>
            )}
          </div>
        </nav>
      </section>
    </div>
  );
}

function AccountRow({
  account,
  currentAdminId,
  enabledAdminCount,
}: {
  account: ManagedAccount;
  currentAdminId: string;
  enabledAdminCount: number;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const action = setAccountEnabledAction.bind(
    null,
    account.id,
    !account.isEnabled,
  );
  const [state, formAction, isPending] = useActionState<ActionState, FormData>(
    action,
    undefined,
  );
  const updateAction = updateAccountAction.bind(null, account.id);
  const [editState, editFormAction, isSaving] = useActionState<
    ActionState,
    FormData
  >(updateAction, undefined);
  const isSelf = account.id === currentAdminId;
  const isLastEnabledAdmin =
    account.role === "ADMIN" && account.isEnabled && enabledAdminCount <= 1;
  const cannotDisable = account.isEnabled && (isSelf || isLastEnabledAdmin);

  return (
    <li className="p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="truncate font-medium">{account.name}</p>
          <p className="truncate text-sm text-slate-600">{account.email}</p>
          <p className="mt-1 text-xs text-slate-500">
            {account.role === "ADMIN" ? "Administrator" : "Normal user"} ·{" "}
            {account.isEnabled ? "Enabled" : "Disabled"}
          </p>
          {state?.error && (
            <p role="alert" className="mt-2 text-sm text-red-700">
              {state.error}
            </p>
          )}
          {state?.success && (
            <p role="status" className="mt-2 text-sm text-green-700">
              {state.success}
            </p>
          )}
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => setIsEditing((editing) => !editing)}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium transition-colors hover:bg-slate-100"
          >
            {isEditing ? "Cancel" : "Edit details"}
          </button>
          <form action={formAction}>
            <button
              type="submit"
              disabled={isPending || cannotDisable}
              title={
                isSelf
                  ? "You cannot disable your own account."
                  : isLastEnabledAdmin
                    ? "At least one enabled administrator is required."
                    : undefined
              }
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending
                ? "Updating..."
                : account.isEnabled
                  ? "Disable"
                  : "Enable"}
            </button>
          </form>
        </div>
      </div>
      {isEditing && (
        <form
          action={editFormAction}
          className="mt-5 grid gap-4 rounded-xl bg-stone-50 p-4 sm:grid-cols-2"
        >
          <label className="text-sm font-medium">
            Name
            <input
              name="name"
              type="text"
              defaultValue={account.name}
              minLength={2}
              maxLength={100}
              required
              className={inputClassName}
            />
          </label>
          <label className="text-sm font-medium">
            Email
            <input
              name="email"
              type="email"
              defaultValue={account.email}
              maxLength={254}
              required
              className={inputClassName}
            />
          </label>
          <label className="text-sm font-medium">
            Role
            <select
              name="role"
              defaultValue={account.role}
              className={inputClassName}
            >
              <option value="USER">Normal user</option>
              <option value="ADMIN">Administrator</option>
            </select>
          </label>
          <label className="text-sm font-medium">
            New password
            <span className="mt-1 block text-xs font-normal text-slate-500">
              Leave blank to keep the current password.
            </span>
            <input
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              className={inputClassName}
            />
          </label>
          {editState?.error && (
            <p role="alert" className="text-sm text-red-700 sm:col-span-2">
              {editState.error}
            </p>
          )}
          {editState?.success && (
            <p role="status" className="text-sm text-green-700 sm:col-span-2">
              {editState.success}
            </p>
          )}
          <button
            type="submit"
            disabled={isSaving}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2"
          >
            {isSaving ? "Saving..." : "Save account changes"}
          </button>
        </form>
      )}
    </li>
  );
}
