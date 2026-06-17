import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import heroImg from "@/assets/hero-architecture.jpg";

const homeData = queryOptions({
  queryKey: ["home-data"],
  queryFn: async () => {
    const [jobsRes, postsRes] = await Promise.all([
      supabase.from("jobs").select("*").order("created_at", { ascending: false }).limit(4),
      supabase.from("posts").select("id, title, excerpt, category, author_id, created_at, profiles:author_id(full_name)").order("created_at", { ascending: false }).limit(1),
    ]);
    return { jobs: jobsRes.data ?? [], featured: postsRes.data?.[0] ?? null };
  },
});

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AlumniPath — Where academic excellence meets professional destiny" },
      { name: "description", content: "The placement assistance platform built for ambitious students. Browse top internships, full-time roles, and learn from peers who got hired." },
      { property: "og:title", content: "AlumniPath — Placement Assistance Platform" },
      { property: "og:description", content: "Top internships, full-time roles, and real placement stories." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(homeData),
  component: Home,
});

function Home() {
  const { data } = useSuspenseQuery(homeData);
  return (
    <div className="min-h-screen bg-snow">
      <Navbar />
      <main>
        {/* Hero bento */}
        <section className="bg-navy py-12 md:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="flex flex-col justify-center rounded-3xl bg-royal p-8 lg:col-span-7 lg:p-12">
                <span className="mb-6 text-xs font-medium tracking-widest text-snow/70 uppercase">Academic Year 2025—26</span>
                <h1 className="max-w-[20ch] font-serif text-4xl leading-tight text-snow md:text-5xl text-balance">
                  Where academic excellence meets <span className="italic text-gold">professional</span> destiny.
                </h1>
                <p className="mt-6 max-w-[48ch] text-base text-snow/80 text-pretty">
                  Connect with premier recruiters from fintech, engineering, and design. Built exclusively for the next generation of industry leaders.
                </p>
                <div className="mt-10 flex flex-wrap gap-3">
                  <Link to="/jobs" className="rounded-lg bg-gold px-6 py-3 text-sm font-semibold text-navy ring-1 ring-gold hover:bg-gold-soft transition-colors">
                    Browse Roles
                  </Link>
                  <Link to="/blog" className="rounded-lg border border-snow/30 bg-snow/10 px-6 py-3 text-sm font-semibold text-snow backdrop-blur-sm hover:bg-snow/20 transition-colors">
                    Read Stories
                  </Link>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-3xl bg-snow/5 p-8 ring-1 ring-snow/10 lg:col-span-5">
                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="size-2 rounded-full bg-gold animate-pulse"></div>
                    <span className="text-xs font-medium tracking-widest text-snow/70 uppercase">Live Placements</span>
                  </div>
                  <div className="grid grid-cols-2 gap-8">
                    <div>
                      <div className="font-serif text-3xl text-snow">{data.jobs.length}+</div>
                      <div className="text-xs text-snow/60">Active Listings</div>
                    </div>
                    <div>
                      <div className="font-serif text-3xl text-snow">$92k</div>
                      <div className="text-xs text-snow/60">Avg. Starting</div>
                    </div>
                  </div>
                </div>
                <div className="mt-8 aspect-[2/1] w-full overflow-hidden rounded-2xl ring-1 ring-snow/10">
                  <img src={heroImg} alt="University architecture in navy and gold" className="h-full w-full object-cover" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Partners */}
        <section className="border-b border-line bg-paper py-12">
          <div className="mx-auto max-w-7xl px-6">
            <p className="text-center text-xs font-semibold tracking-widest text-ink-3 uppercase">Institutional Partners</p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-12 opacity-50">
              {["GOLDMAN", "STRIPE", "BLACKROCK", "MCKINSEY", "LINEAR"].map(n => (
                <span key={n} className="text-lg font-bold text-navy tracking-tight">{n}</span>
              ))}
            </div>
          </div>
        </section>

        {/* Jobs + Story */}
        <section className="py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-3 lg:gap-16">
              <div className="lg:col-span-2">
                <div className="mb-8 flex items-end justify-between">
                  <h2 className="font-serif text-3xl text-navy">New Opportunities</h2>
                  <Link to="/jobs" className="text-sm font-medium text-royal hover:underline">View all jobs</Link>
                </div>
                <div className="divide-y divide-line rounded-2xl bg-paper ring-1 ring-line">
                  {data.jobs.length === 0 && (
                    <p className="p-6 text-sm text-ink-3">No opportunities posted yet.</p>
                  )}
                  {data.jobs.map(j => (
                    <Link
                      key={j.id}
                      to="/jobs/$id"
                      params={{ id: j.id }}
                      className="flex items-center justify-between gap-4 p-6 transition-colors hover:bg-snow"
                    >
                      <div className="flex min-w-0 gap-4">
                        <div className="size-12 shrink-0 rounded-lg bg-navy grid place-items-center font-serif text-snow text-lg">
                          {j.company.charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-semibold text-navy">{j.title}</h3>
                          <p className="truncate text-xs text-ink-3">{j.company} • {j.location} • {j.role_type.replace("_", " ")}</p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full px-4 py-1.5 text-xs font-medium text-navy ring-1 ring-line">View</span>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-1">
                <div className="mb-8">
                  <h2 className="font-serif text-3xl text-navy text-balance">Student Experiences</h2>
                </div>
                {data.featured ? (
                  <Link to="/blog/$id" params={{ id: data.featured.id }} className="group block overflow-hidden rounded-2xl bg-paper ring-1 ring-line transition-shadow hover:shadow-lg">
                    <div className="aspect-[4/5] w-full bg-gradient-to-br from-navy via-royal to-navy-2 grid place-items-center">
                      <span className="font-serif italic text-snow/90 text-5xl px-6 text-center text-balance">{data.featured.title.split(" ").slice(0, 3).join(" ")}</span>
                    </div>
                    <div className="p-6">
                      <div className="flex items-center gap-2 text-xs font-medium text-gold">
                        <span>{data.featured.category}</span>
                        <span>•</span>
                        <span>5 min read</span>
                      </div>
                      <h3 className="mt-3 font-serif text-xl leading-tight text-navy">{data.featured.title}</h3>
                      <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-ink-2">{data.featured.excerpt || ""}</p>
                      <div className="mt-6 flex items-center gap-3">
                        <div className="size-8 rounded-full bg-line"></div>
                        <span className="text-xs font-medium text-navy">
                          {(data.featured as any).profiles?.full_name || "Anonymous"}
                        </span>
                      </div>
                    </div>
                  </Link>
                ) : (
                  <div className="rounded-2xl bg-paper p-8 ring-1 ring-line">
                    <p className="font-serif text-lg text-navy">No stories yet — be the first to share.</p>
                    <Link to="/dashboard" className="mt-4 inline-block text-sm font-medium text-royal hover:underline">Write a story →</Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
