import { redirect } from "next/navigation";
import { auth, signOut } from "@/lib/auth";
import { isAdmin } from "@/lib/cosmos";
import Link from "next/link";

const navItems = [
  { href: "/admin", label: "Dashboard", exact: true },
  { href: "/admin/interns", label: "Interns" },
  { href: "/admin/report-titles", label: "Report Titles" },
  { href: "/admin/weekly-submissions", label: "Weekly Submissions" },
  { href: "/admin/databank", label: "Databank" },
  { href: "/admin/settings", label: "Settings" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const email = session?.user?.email;

  if (!email) redirect("/login");

  const admin = await isAdmin(email);
  if (!admin) {
    return (
      <main className="min-h-screen bg-malim-bg flex items-center justify-center px-6">
        <div className="text-center">
          <h1 className="font-display text-2xl font-normal text-malim-black mb-3">Access denied.</h1>
          <p className="font-sans font-light text-malim-secondary text-sm mb-6">
            Your account doesn&rsquo;t have admin access.
          </p>
          <Link href="/" className="font-sans text-sm text-malim-secondary hover:text-malim-black">
            ← Back to home
          </Link>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-malim-bg flex">
      {/* Sidebar — desktop */}
      <aside className="hidden md:flex flex-col w-60 shrink-0 bg-white border-r border-malim-border">
        <div className="px-5 h-14 flex items-center border-b border-malim-border">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-malim-black flex items-center justify-center text-white font-bold text-xs">M</div>
            <span className="font-sans font-medium text-malim-black text-sm">Admin</span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-0.5">
          {navItems.map((item) => (
            <NavLink key={item.href} href={item.href} label={item.label} exact={item.exact} />
          ))}
        </nav>

        <div className="px-5 py-4 border-t border-malim-border">
          <p className="font-sans text-xs text-malim-subtle mb-0.5 truncate">{email}</p>
          <form action={async () => { "use server"; await signOut({ redirectTo: "/" }); }}>
            <button type="submit" className="font-sans text-xs text-malim-secondary hover:text-malim-black transition-colors">
              Sign out
            </button>
          </form>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile top bar */}
        <header className="md:hidden bg-white border-b border-malim-border px-4 h-14 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-malim-black flex items-center justify-center text-white font-bold text-xs">M</div>
            <span className="font-sans font-medium text-malim-black text-sm">Admin</span>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-6 md:p-8">{children}</main>

        {/* Mobile bottom nav */}
        <nav className="md:hidden bg-white border-t border-malim-border flex">
          {navItems.slice(0, 4).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex-1 flex flex-col items-center py-2 text-[10px] font-sans text-malim-subtle hover:text-malim-black"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}

function NavLink({ href, label, exact }: { href: string; label: string; exact?: boolean }) {
  // Active state is handled client-side; server renders neutral style
  return (
    <Link
      href={href}
      className="flex items-center px-3 py-2 rounded-lg text-sm font-sans font-medium text-malim-secondary hover:bg-malim-hover hover:text-malim-black transition-colors"
    >
      {label}
    </Link>
  );
}
