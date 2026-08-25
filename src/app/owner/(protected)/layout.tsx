import { redirect } from "next/navigation";
import { getOwnerSession } from "@/lib/auth";
import AuthProvider from "@/components/AuthProvider";
import OwnerNav from "@/components/OwnerNav";

// This layout wraps every /owner/** route except /owner/login (which has
// its own minimal layout below it in the tree). Middleware already
// blocks unauthenticated requests before they reach here — this is a
// second, independent check so the dashboard still refuses to render
// even if middleware config is ever misapplied.
export default async function OwnerLayout({ children }: { children: React.ReactNode }) {
  const session = await getOwnerSession();
  if (!session?.user) redirect("/owner/login");

  return (
    <AuthProvider>
      <div className="mx-auto flex max-w-7xl gap-8 px-5 py-8">
        <OwnerNav />
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </AuthProvider>
  );
}
