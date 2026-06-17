import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Navbar } from "@/components/navbar";

export const Route = createFileRoute("/_authenticated/dashboard/posts/new")({
  head: () => ({ meta: [{ title: "New story — AlumniPath" }] }),
  component: NewPost,
});

function NewPost() {
  const { user } = useAuth();
  const router = useRouter();
  const qc = useQueryClient();
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("Experience");
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const { data, error } = await supabase.from("posts").insert({
      title, excerpt, content, category, author_id: user!.id,
    }).select().single();
    setSaving(false);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["posts"] });
    qc.invalidateQueries({ queryKey: ["my-posts"] });
    qc.invalidateQueries({ queryKey: ["home-data"] });
    toast.success("Published");
    router.navigate({ to: "/blog/$id", params: { id: data.id } });
  };

  return (
    <div className="min-h-screen bg-snow">
      <Navbar />
      <main className="mx-auto max-w-3xl px-6 py-16">
        <h1 className="font-serif text-4xl text-navy">Write a placement story</h1>
        <form onSubmit={submit} className="mt-10 space-y-5">
          <div>
            <label className="text-xs font-semibold uppercase tracking-widest text-ink-3">Title</label>
            <input required value={title} onChange={e => setTitle(e.target.value)} maxLength={200} className="mt-2 w-full rounded-lg border border-line bg-paper px-4 py-3 text-lg font-serif text-navy outline-none focus:border-royal focus:ring-2 focus:ring-royal/20" />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-widest text-ink-3">Category</label>
            <select value={category} onChange={e => setCategory(e.target.value)} className="mt-2 w-full rounded-lg border border-line bg-paper px-4 py-3 text-sm outline-none focus:border-royal">
              <option>Experience</option>
              <option>Interview Prep</option>
              <option>Career Path</option>
              <option>Resume & Cover Letter</option>
              <option>Networking</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-widest text-ink-3">Excerpt</label>
            <textarea value={excerpt} onChange={e => setExcerpt(e.target.value)} rows={2} maxLength={300} className="mt-2 w-full rounded-lg border border-line bg-paper px-4 py-3 text-sm outline-none focus:border-royal focus:ring-2 focus:ring-royal/20" />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-widest text-ink-3">Story</label>
            <textarea required value={content} onChange={e => setContent(e.target.value)} rows={16} className="mt-2 w-full rounded-lg border border-line bg-paper px-4 py-3 text-base font-serif leading-relaxed outline-none focus:border-royal focus:ring-2 focus:ring-royal/20" />
          </div>
          <div className="flex gap-3">
            <button disabled={saving} className="rounded-lg bg-navy px-8 py-3 text-sm font-semibold text-snow hover:bg-royal disabled:opacity-50 transition-colors">
              {saving ? "Publishing…" : "Publish story"}
            </button>
            <button type="button" onClick={() => router.navigate({ to: "/dashboard" })} className="rounded-lg border border-line bg-paper px-6 py-3 text-sm font-semibold text-navy hover:bg-snow">
              Cancel
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
