import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

const postQuery = (id: string) => queryOptions({
  queryKey: ["post", id],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("posts")
      .select("*, profiles:author_id(full_name, headline, university)")
      .eq("id", id).maybeSingle();
    if (error) throw error;
    if (!data) throw notFound();
    return data;
  },
});

const commentsQuery = (id: string) => queryOptions({
  queryKey: ["comments", id],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("comments")
      .select("*, profiles:user_id(full_name)")
      .eq("post_id", id)
      .order("created_at", { ascending: true });
    if (error) throw error;
    return data;
  },
});

export const Route = createFileRoute("/blog/$id")({
  loader: ({ context, params }) => Promise.all([
    context.queryClient.ensureQueryData(postQuery(params.id)),
    context.queryClient.ensureQueryData(commentsQuery(params.id)),
  ]),
  head: ({ loaderData }) => {
    const post = loaderData?.[0];
    return {
      meta: post ? [
        { title: `${post.title} — AlumniPath` },
        { name: "description", content: (post.excerpt || post.content).slice(0, 160) },
        { property: "og:title", content: post.title },
        { property: "og:description", content: (post.excerpt || post.content).slice(0, 160) },
      ] : [{ title: "Story — AlumniPath" }],
    };
  },
  notFoundComponent: () => (
    <div className="min-h-screen bg-snow"><Navbar /><main className="mx-auto max-w-3xl px-6 py-32 text-center">
      <h1 className="font-serif text-4xl text-navy">Story not found</h1>
      <Link to="/blog" className="mt-6 inline-block text-royal hover:underline">← Back to stories</Link>
    </main></div>
  ),
  component: PostDetail,
});

function PostDetail() {
  const { id } = Route.useParams();
  const { data: post } = useSuspenseQuery(postQuery(id));
  const { data: comments } = useSuspenseQuery(commentsQuery(id));
  const { user } = useAuth();
  const router = useRouter();
  const qc = useQueryClient();
  const [text, setText] = useState("");

  const addComment = useMutation({
    mutationFn: async (t: string) => {
      const { error } = await supabase.from("comments").insert({ post_id: id, user_id: user!.id, text: t });
      if (error) throw error;
    },
    onSuccess: () => { setText(""); qc.invalidateQueries({ queryKey: ["comments", id] }); toast.success("Comment posted"); },
    onError: (e: Error) => toast.error(e.message),
  });

  const delComment = useMutation({
    mutationFn: async (cid: string) => {
      const { error } = await supabase.from("comments").delete().eq("id", cid);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["comments", id] }),
  });

  const delPost = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("posts").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Story deleted"); router.navigate({ to: "/blog" }); },
  });

  const isAuthor = user?.id === post.author_id;
  const author = (post as any).profiles;

  return (
    <div className="min-h-screen bg-snow">
      <Navbar />
      <article className="mx-auto max-w-3xl px-6 py-16">
        <Link to="/blog" className="text-sm text-royal hover:underline">← All stories</Link>

        <span className="mt-8 inline-block text-xs font-semibold uppercase tracking-widest text-gold">{post.category}</span>
        <h1 className="mt-3 font-serif text-5xl text-navy text-balance leading-[1.1]">{post.title}</h1>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
          <div>
            <p className="font-semibold text-navy">{author?.full_name || "Anonymous"}</p>
            <p className="text-sm text-ink-3">{author?.university || ""} {author?.headline ? `• ${author.headline}` : ""}</p>
          </div>
          <p className="text-sm text-ink-3">{new Date(post.created_at).toLocaleDateString("en-US", { dateStyle: "long" })}</p>
        </div>

        {isAuthor && (
          <div className="mt-4 flex gap-2">
            <Link to="/dashboard/posts/$id/edit" params={{ id: post.id }} className="rounded-lg border border-line bg-paper px-4 py-2 text-sm font-medium text-navy hover:bg-snow">Edit</Link>
            <button onClick={() => { if (confirm("Delete this story?")) delPost.mutate(); }} className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-2 text-sm font-medium text-destructive hover:bg-destructive/10">Delete</button>
          </div>
        )}

        <div className="mt-10 font-serif text-lg leading-relaxed text-ink-2 whitespace-pre-line">{post.content}</div>

        <section className="mt-16 border-t border-line pt-10">
          <h2 className="font-serif text-2xl text-navy">Comments ({comments.length})</h2>

          {user ? (
            <form
              onSubmit={(e) => { e.preventDefault(); if (text.trim()) addComment.mutate(text.trim()); }}
              className="mt-6"
            >
              <textarea
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder="Share your thoughts…"
                rows={3}
                maxLength={1000}
                className="w-full rounded-lg border border-line bg-paper p-4 text-sm outline-none focus:border-royal focus:ring-2 focus:ring-royal/20"
              />
              <button disabled={!text.trim() || addComment.isPending} className="mt-3 rounded-lg bg-navy px-5 py-2 text-sm font-semibold text-snow hover:bg-royal disabled:opacity-50 transition-colors">
                {addComment.isPending ? "Posting…" : "Post comment"}
              </button>
            </form>
          ) : (
            <p className="mt-6 rounded-lg bg-paper p-4 text-sm text-ink-2 ring-1 ring-line">
              <Link to="/auth" className="font-semibold text-royal hover:underline">Sign in</Link> to join the conversation.
            </p>
          )}

          <div className="mt-8 space-y-6">
            {comments.map(c => {
              const cAuthor = (c as any).profiles;
              const mine = user?.id === c.user_id;
              return (
                <div key={c.id} className="rounded-lg bg-paper p-5 ring-1 ring-line">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-navy">{cAuthor?.full_name || "Anonymous"}</p>
                    <p className="text-xs text-ink-3">{new Date(c.created_at).toLocaleDateString()}</p>
                  </div>
                  <p className="mt-2 text-sm text-ink-2 leading-relaxed whitespace-pre-line">{c.text}</p>
                  {mine && (
                    <button onClick={() => delComment.mutate(c.id)} className="mt-3 text-xs font-medium text-destructive hover:underline">Delete</button>
                  )}
                </div>
              );
            })}
            {comments.length === 0 && <p className="text-sm text-ink-3">No comments yet — be the first.</p>}
          </div>
        </section>
      </article>
      <Footer />
    </div>
  );
}
