import { Link } from "@tanstack/react-router";

export function Footer() {
  return (
    <footer className="bg-navy py-12 text-ink-3 mt-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col justify-between gap-12 md:flex-row">
          <div className="max-w-[34ch]">
            <span className="font-serif text-xl font-semibold text-snow">AlumniPath</span>
            <p className="mt-4 text-sm leading-relaxed text-snow/60">
              Bridging the gap between academic theory and professional practice for the world&rsquo;s most ambitious students.
            </p>
          </div>
          <div className="flex gap-16">
            <div className="flex flex-col gap-3">
              <span className="text-xs font-semibold text-snow uppercase tracking-wider">Platform</span>
              <Link to="/jobs" className="text-sm transition-colors hover:text-snow">Jobs Board</Link>
              <Link to="/blog" className="text-sm transition-colors hover:text-snow">Placement Stories</Link>
              <Link to="/auth" className="text-sm transition-colors hover:text-snow">Join Network</Link>
            </div>
            <div className="flex flex-col gap-3">
              <span className="text-xs font-semibold text-snow uppercase tracking-wider">Network</span>
              <Link to="/dashboard" className="text-sm transition-colors hover:text-snow">Dashboard</Link>
              <Link to="/profile" className="text-sm transition-colors hover:text-snow">My Profile</Link>
            </div>
          </div>
        </div>
        <div className="mt-12 border-t border-snow/10 pt-8">
          <p className="text-xs text-snow/40">© {new Date().getFullYear()} AlumniPath. Built for the next generation of leaders.</p>
        </div>
      </div>
    </footer>
  );
}
