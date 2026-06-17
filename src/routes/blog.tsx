import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

const postsQuery = queryOptions({
  queryKey: ["posts"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("posts")
      .select("id, title, excerpt, category, created_at, author_id, profiles:author_id(full_name, university)")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
});

export const Route = createFileRoute("/blog")({
  head: () => ({
    meta: [
      { title: "Placement Stories — AlumniPath" },
      { name: "description", content: "Real placement experiences from students who landed roles at top companies." },
      { property: "og:title", content: "Placement Stories — AlumniPath" },
      { property: "og:description", content: "Real placement experiences from students who landed roles at top companies." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(postsQuery),
  component: BlogList,
});

function BlogList() {
  const { data: posts } = useSuspenseQuery(postsQuery);
  return (
    <div className="min-h-screen bg-snow">
      <Navbar />
      <main className="mx-auto max-w-5xl px-6 py-16">
        <header className="mb-12 max-w-2xl">
          <h1 className="font-serif text-5xl text-navy text-balance">Placement Stories</h1>
          <p className="mt-4 text-lg text-ink-2">Lessons, breakdowns, and journeys from students who&rsquo;ve been there.</p>
        </header>

        {posts.length === 0 ? (
          <div className="rounded-2xl bg-paper p-12 text-center ring-1 ring-line">
            <p className="font-serif text-2xl text-navy">No stories yet.</p>
            <p className="mt-2 text-ink-3">Be the first to share your placement journey.</p>
            <Link to="/dashboard" className="mt-6 inline-block rounded-lg bg-navy px-6 py-3 text-sm font-semibold text-snow hover:bg-royal transition-colors">Write a story</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {posts.map(p => (
              <Link key={p.id} to="/blog/$id" params={{ id: p.id }} className="group block rounded-2xl bg-paper p-8 ring-1 ring-line transition-all hover:ring-royal hover:-translate-y-0.5">
                <span className="text-xs font-semibold uppercase tracking-widest text-gold">{p.category}</span>
                <h2 className="mt-3 font-serif text-2xl text-navy text-balance group-hover:text-royal transition-colors">{p.title}</h2>
                {p.excerpt && <p className="mt-3 line-clamp-3 text-sm text-ink-2 leading-relaxed">{p.excerpt}</p>}
                <div className="mt-6 flex items-center justify-between text-xs text-ink-3">
                  <span>{(p as any).profiles?.full_name || "Anonymous"}</span>
                  <span>{new Date(p.created_at).toLocaleDateString()}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
