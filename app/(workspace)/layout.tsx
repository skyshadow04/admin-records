import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { WorkspaceLoading } from "@/components/workspace-loading";
import { getEnabledSession } from "@/lib/authorization";

export default function WorkspaceLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <AppShell>
      <Suspense fallback={<WorkspaceLoading />}>
        <AuthenticatedWorkspaceContent>{children}</AuthenticatedWorkspaceContent>
      </Suspense>
    </AppShell>
  );
}

async function AuthenticatedWorkspaceContent({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getEnabledSession();

  if (!session) {
    redirect("/auth/login");
  }

  return children;
}
