"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignOutButton } from "@/components/sign-out-button";

const links = [
  { href: "/dashboard", label: "Dashboard", level: 0 },
  { href: "/admin-files", label: "Admin Files", level: 0 },
  { href: "/admin-files/daily-task", label: "Daily Task", level: 1 },
  {
    href: "/admin-files/daily-task/bai-work-folder",
    label: "Bai Work Folder",
    level: 2,
  },
  {
    href: "/admin-files/daily-task/maid-salary-request",
    label: "Maid Salary Request",
    level: 2,
  },
  { href: "/admin-files/dw-trackers", label: "DW Trackers", level: 1 },
  { href: "/admin-files/dw-trackers/2022", label: "2022", level: 2 },
  { href: "/admin-files/dw-trackers/2023", label: "2023", level: 2 },
  { href: "/admin-files/dw-trackers/2024", label: "2024", level: 2 },
  { href: "/admin-files/dw-trackers/2025", label: "2025", level: 2 },
  { href: "/admin-files/dw-trackers/2026", label: "2026", level: 2 },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-full shrink-0 border-b border-slate-200 bg-white md:sticky md:top-0 md:h-screen md:w-64 md:border-b-0 md:border-r">
      <div className="flex flex-col px-4 py-5 md:h-full md:px-5 md:py-7">
        <Link
          href="/dashboard"
          className="px-3 text-lg font-semibold tracking-tight text-slate-900"
        >
          Admin Records
        </Link>
        <nav aria-label="Main navigation" className="mt-7 flex flex-col gap-1">
          {links.map(({ href, label, level }) => {
            const isActive =
              pathname === href ||
              (href !== "/dashboard" &&
                href !== "/admin-files" &&
                pathname.startsWith(`${href}/`));

            return (
              <Link
                key={href}
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className={`rounded-lg px-3 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${
                  level === 1
                    ? "ml-3"
                    : level === 2
                      ? "ml-6"
                      : "font-medium"
                } ${
                  isActive
                    ? "bg-slate-100 text-slate-950"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-5 border-t border-slate-200 pt-5 md:mt-auto">
          <SignOutButton />
        </div>
      </div>
    </aside>
  );
}
