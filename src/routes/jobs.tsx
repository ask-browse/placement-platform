import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

const jobsQuery = queryOptions({
  queryKey: ["jobs"],
  queryFn: async () => {
    const { data, error } = await supabase.from("jobs").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
});

export const Route = createFileRoute("/jobs")({
  head: () => ({
    meta: [
      { title: "Opportunities — AlumniPath" },
      { name: "description", content: "Browse internships and full-time roles at top companies. Filter by category, role type, and location." },
      { property: "og:title", content: "Opportunities — AlumniPath" },
      { property: "og:description", content: "Browse internships and full-time roles at top companies." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(jobsQuery),
  component: JobsPage,
});

function JobsPage() {
  const { data: jobs } = useSuspenseQuery(jobsQuery);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("all");

  const categories = ["all", ...Array.from(new Set(jobs.map(j => j.category)))];
  const filtered = jobs.filter(j => {
    const matchQ = !q || `${j.title} ${j.company} ${j.location}`.toLowerCase().includes(q.toLowerCase());
    const matchC = cat === "all" || j.category === cat;
    return matchQ && matchC;
  });

  return (
    <div className="min-h-screen bg-snow">
      <Navbar />
      <main className="mx-auto max-w-7xl px-6 py-16">
        <header className="mb-12 max-w-2xl">
          <h1 className="font-serif text-5xl text-navy text-balance">Opportunities</h1>
          <p className="mt-4 text-lg text-ink-2">Curated internships and full-time placements from our partner network.</p>
        </header>

        <div className="mb-8 flex flex-col gap-3 sm:flex-row">
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Search role, company, location"
            className="flex-1 rounded-lg border border-line bg-paper px-4 py-3 text-sm outline-none focus:border-royal focus:ring-2 focus:ring-royal/20"
          />
          <select
            value={cat}
            onChange={e => setCat(e.target.value)}
            className="rounded-lg border border-line bg-paper px-4 py-3 text-sm font-medium outline-none focus:border-royal"
          >
            {categories.map(c => <option key={c} value={c}>{c === "all" ? "All categories" : c}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map(j => (
            <Link
              key={j.id}
              to="/jobs/$id"
              params={{ id: j.id }}
              className="group block rounded-2xl bg-paper p-6 ring-1 ring-line transition-all hover:ring-royal hover:-translate-y-0.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="size-12 shrink-0 rounded-lg bg-navy grid place-items-center font-serif text-snow text-lg">
                  {j.company.charAt(0)}
                </div>
                <span className="rounded-full bg-gold/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-navy">
                  {j.role_type.replace("_", " ")}
                </span>
              </div>
              <h3 className="mt-5 font-serif text-xl text-navy group-hover:text-royal transition-colors">{j.title}</h3>
              <p className="mt-1 text-sm text-ink-3">{j.company} • {j.location}</p>
              <div className="mt-5 flex items-center justify-between text-xs">
                <span className="text-ink-2 font-medium">{j.category}</span>
                {j.salary && <span className="font-semibold text-navy">{j.salary}</span>}
              </div>
            </Link>
          ))}
        </div>

        {filtered.length === 0 && (
          <p className="py-16 text-center text-ink-3">No roles match your filters.</p>
        )}
      </main>
      <Footer />
    </div>
  );
}
