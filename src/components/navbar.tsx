import { Link, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/hooks/use-auth";

export function Navbar() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="sticky top-0 z-50 border-b border-line bg-snow/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-6">
        <div className="flex min-w-0 items-center gap-8">
          <Link to="/" className="font-serif text-xl font-semibold tracking-tight text-navy shrink-0">
            AlumniPath
          </Link>
          <div className="hidden gap-6 md:flex">
            <Link to="/jobs" className="text-sm font-medium text-ink-2 transition-colors hover:text-navy" activeProps={{ className: "text-navy" }}>Opportunities</Link>
            <Link to="/blog" className="text-sm font-medium text-ink-2 transition-colors hover:text-navy" activeProps={{ className: "text-navy" }}>Stories</Link>
            {user && (
              <Link to="/dashboard" className="text-sm font-medium text-ink-2 transition-colors hover:text-navy" activeProps={{ className: "text-navy" }}>Dashboard</Link>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <>
              <Link to="/profile" className="hidden sm:block text-sm font-medium text-ink-2 hover:text-navy truncate max-w-[10rem]">
                {profile?.full_name || user.email?.split("@")[0]}
              </Link>
              <button
                onClick={async () => { await signOut(); navigate({ to: "/" }); }}
                className="rounded-full border border-line px-4 py-2 text-sm font-medium text-navy hover:bg-line/50 transition-colors"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/auth" className="text-sm font-medium text-ink-2 hover:text-navy">Sign in</Link>
              <Link to="/auth" className="rounded-full bg-navy px-4 py-2 text-sm font-medium text-snow ring-1 ring-navy transition-transform active:scale-95">
                Join Network
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
