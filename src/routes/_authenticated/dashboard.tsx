import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — AlumniPath" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { user, profile } = useAuth();
  const qc = useQueryClient();

  const { data: myPosts = [] } = useQuery({
    queryKey: ["my-posts", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase.from("posts").select("*").eq("author_id", user!.id).order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("posts").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["my-posts"] }); qc.invalidateQueries({ queryKey: ["posts"] }); toast.success("Deleted"); },
  });

  return (
    <div className="min-h-screen bg-snow">
      <Navbar />
      <main className="mx-auto max-w-5xl px-6 py-16">
        <header className="mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold">Dashboard</p>
          <h1 className="mt-2 font-serif text-4xl text-navy">Welcome back, {profile?.full_name || user?.email?.split("@")[0]}.</h1>
        </header>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-12">
          <Link to="/dashboard/posts/new" className="rounded-2xl bg-navy p-6 text-snow hover:bg-royal transition-colors">
            <p className="text-xs uppercase tracking-widest text-gold">Action</p>
            <p className="mt-2 font-serif text-xl">Write a story →</p>
          </Link>
          <Link to="/profile" className="rounded-2xl bg-paper p-6 ring-1 ring-line hover:ring-royal transition-all">
            <p className="text-xs uppercase tracking-widest text-ink-3">Manage</p>
            <p className="mt-2 font-serif text-xl text-navy">Edit profile →</p>
          </Link>
          <Link to="/jobs" className="rounded-2xl bg-paper p-6 ring-1 ring-line hover:ring-royal transition-all">
            <p className="text-xs uppercase tracking-widest text-ink-3">Browse</p>
            <p className="mt-2 font-serif text-xl text-navy">Opportunities →</p>
          </Link>
        </div>

        <div className="rounded-2xl bg-paper ring-1 ring-line">
          <div className="flex items-center justify-between border-b border-line px-6 py-4">
            <h2 className="font-serif text-xl text-navy">Your stories</h2>
            <Link to="/dashboard/posts/new" className="text-sm font-medium text-royal hover:underline">+ New</Link>
          </div>
          {myPosts.length === 0 ? (
            <p className="p-6 text-sm text-ink-3">You haven&rsquo;t published a story yet.</p>
          ) : (
            <div className="divide-y divide-line">
              {myPosts.map(p => (
                <div key={p.id} className="flex items-center justify-between gap-4 p-6">
                  <div className="min-w-0">
                    <Link to="/blog/$id" params={{ id: p.id }} className="block truncate font-serif text-lg text-navy hover:text-royal">{p.title}</Link>
                    <p className="mt-1 text-xs text-ink-3">{new Date(p.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Link to="/dashboard/posts/$id/edit" params={{ id: p.id }} className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-navy hover:bg-snow">Edit</Link>
                    <button onClick={() => { if (confirm("Delete?")) del.mutate(p.id); }} className="rounded-lg border border-destructive/30 px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
