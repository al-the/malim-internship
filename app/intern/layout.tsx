import { redirect } from "next/navigation";
import { auth, signOut } from "@/lib/auth";
import { getInternByEmail } from "@/lib/cosmos";
import Link from "next/link";

export default async function InternLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const email = session?.user?.email;

  if (!email) redirect("/login");

  const intern = await getInternByEmail(email);

  if (!intern) redirect("/access-denied");

  if (intern.status === "onboarding") redirect("/onboarding");
  if (intern.status === "pending_review") redirect("/onboarding/submitted");
  if (intern.status === "rejected") redirect("/access-denied?reason=rejected");
  if (intern.status === "withdrawn") redirect("/access-denied?reason=withdrawn");

  if (intern.status !== "active" && intern.status !== "completed") {
    redirect("/access-denied");
  }

  return (
    <div className="min-h-screen bg-malim-bg flex flex-col">
      {/* Top nav */}
      <header className="bg-white border-b border-malim-border px-6 md:px-12 h-14 flex items-center justify-between shrink-0">
        <Link href="/intern" className="flex items-center gap-2.5">
          <div className="w-7 h-7 bg-malim-black flex items-center justify-center font-bold text-xs text-white">M</div>
          <span className="font-sans font-medium text-malim-black text-sm">Internship Portal</span>
        </Link>

        <div className="flex items-center gap-4">
          <span className="font-sans text-sm text-malim-secondary hidden sm:inline">{intern.fullName}</span>
          <form action={async () => { "use server"; await signOut({ redirectTo: "/" }); }}>
            <button type="submit" className="font-sans text-sm text-malim-subtle hover:text-malim-black transition-colors">
              Sign out
            </button>
          </form>
        </div>
      </header>

      {/* Nav links */}
      <nav className="bg-white border-b border-malim-border px-6 md:px-12">
        <div className="flex gap-1 max-w-4xl">
          {[
            { href: "/intern", label: "Home" },
            { href: "/intern/report-title", label: "Report title" },
            { href: "/intern/submit", label: "Submit work" },
            { href: "/intern/databank", label: "Databank" },
            { href: "/intern/progress", label: "Progress" },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="px-4 py-3 font-sans text-sm font-medium text-malim-subtle hover:text-malim-black transition-colors border-b-2 border-transparent hover:border-malim-border"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </nav>

      <main className="flex-1 px-6 md:px-12 py-8 max-w-4xl w-full mx-auto">{children}</main>
    </div>
  );
}
