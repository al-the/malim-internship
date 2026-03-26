import { redirect } from "next/navigation";
import { auth, signIn } from "@/lib/auth";
import Link from "next/link";

export const metadata = { title: "Sign in — MALIM Internship" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
}) {
  const session = await auth();
  const params = await searchParams;

  if (session?.user?.email) {
    redirect(params.callbackUrl || "/");
  }

  return (
    <main className="min-h-screen bg-malim-bg flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-12">
          <div className="w-9 h-9 bg-malim-black flex items-center justify-center font-bold text-sm text-white">M</div>
          <span className="font-sans font-medium text-malim-black">Internship Portal</span>
        </div>

        <h1 className="font-display text-3xl font-normal text-malim-black mb-2">Welcome back.</h1>
        <p className="font-sans font-light text-malim-secondary text-sm leading-relaxed mb-10">
          Sign in to access your intern dashboard or admin panel.
        </p>

        {params.error && (
          <div className="mb-6 px-4 py-3 bg-white border border-malim-danger/30 rounded-lg text-sm text-malim-danger">
            {params.error === "AccessDenied"
              ? "Access denied. Your account doesn't have access to this portal."
              : "Something went wrong. Please try again."}
          </div>
        )}

        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: params.callbackUrl || "/" });
          }}
        >
          <button
            type="submit"
            className="w-full flex items-center justify-center gap-3 bg-malim-black text-white font-sans font-medium text-sm py-3 px-4 hover:bg-[#2C2C2A] transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" fill="#fff" fillOpacity=".9"/>
              <path d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z" fill="#fff" fillOpacity=".7"/>
              <path d="M3.964 10.707A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.707V4.961H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.039l3.007-2.332z" fill="#fff" fillOpacity=".6"/>
              <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.961L3.964 7.293C4.672 5.163 6.656 3.58 9 3.58z" fill="#fff" fillOpacity=".8"/>
            </svg>
            Sign in with Google
          </button>
        </form>

        <p className="font-sans font-light text-malim-subtle text-sm text-center mt-6">
          Don&rsquo;t have access?{" "}
          <Link href="/apply" className="text-malim-secondary hover:text-malim-black transition-colors">
            Apply →
          </Link>
        </p>
      </div>
    </main>
  );
}
