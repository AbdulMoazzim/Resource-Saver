import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { auth } from "../lib/auth";
import { headers } from "next/headers";

export default async function ProtectedRoute({ children }: { children: ReactNode }) {
  const session = await auth.api.getSession({
        headers: await headers()
    });
  if (!session) return redirect("/login");
  return <>{children}</>;
}