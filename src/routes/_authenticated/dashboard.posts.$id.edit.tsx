import { createFileRoute, useRouter, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Navbar } from "@/components/navbar";

export const Route = createFileRoute("/_authenticated/dashboard/posts/$id/edit")({
  head: () => ({ meta: [{ title: "Edit story — AlumniPath" }] }),
  component: EditPost,
});

function EditPost() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const router = useRouter();
  const qc = useQueryClient();
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("Experience");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase.from("posts").select("*").eq("id", id).maybeSingle();
      if (error || !data) { toast.error("Not found"); router.navigate({ to: "/dashboard" }); return; }
      if (data.author_id !== user?.id) { toast.error("Not authorized"); router.navigate({ to: "/dashboard" }); return; }
      setTitle(data.title); setExcerpt(data.excerpt ?? ""); setContent(data.content); setCategory(data.category ?? "Experience");
      setLoading(false);
    })();
  }, [id, user, router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const { error } = await supabase.from("posts").update({ title, excerpt, content, category }).eq("id", id);
    setSaving(false);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["posts"] });
    qc.invalidateQueries({ queryKey: ["post", id] });
    qc.invalidateQueries({ queryKey: ["my-posts"] });
    toast.success("Saved");
    router.navigate({ to: "/blog/$id", params: { id } });
  };

  if (loading) return <div className="min-h-screen bg-snow"><Navbar /><p className="p-16 text-center text-ink-3">Loading…</p></div>;

  return (
    <div className="min-h-screen bg-snow">
      <Navbar />
      <main className="mx-auto max-w-3xl px-6 py-16">
        <h1 className="font-serif text-4xl text-navy">Edit story</h1>
        <form onSubmit={submit} className="mt-10 space-y-5">
          <input required value={title} onChange={e => setTitle(e.target.value)} maxLength={200} className="w-full rounded-lg border border-line bg-paper px-4 py-3 text-lg font-serif text-navy outline-none focus:border-royal focus:ring-2 focus:ring-royal/20" />
          <select value={category} onChange={e => setCategory(e.target.value)} className="w-full rounded-lg border border-line bg-paper px-4 py-3 text-sm outline-none focus:border-royal">
            <option>Experience</option><option>Interview Prep</option><option>Career Path</option><option>Resume & Cover Letter</option><option>Networking</option>
          </select>
          <textarea value={excerpt} onChange={e => setExcerpt(e.target.value)} rows={2} maxLength={300} placeholder="Excerpt" className="w-full rounded-lg border border-line bg-paper px-4 py-3 text-sm outline-none focus:border-royal focus:ring-2 focus:ring-royal/20" />
          <textarea required value={content} onChange={e => setContent(e.target.value)} rows={16} className="w-full rounded-lg border border-line bg-paper px-4 py-3 text-base font-serif leading-relaxed outline-none focus:border-royal focus:ring-2 focus:ring-royal/20" />
          <button disabled={saving} className="rounded-lg bg-navy px-8 py-3 text-sm font-semibold text-snow hover:bg-royal disabled:opacity-50 transition-colors">{saving ? "Saving…" : "Save changes"}</button>
        </form>
      </main>
    </div>
  );
}
