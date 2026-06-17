import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

const jobQuery = (id: string) => queryOptions({
  queryKey: ["job", id],
  queryFn: async () => {
    const { data, error } = await supabase.from("jobs").select("*").eq("id", id).maybeSingle();
    if (error) throw error;
    if (!data) throw notFound();
    return data;
  },
});

export const Route = createFileRoute("/jobs/$id")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(jobQuery(params.id)),
  head: ({ loaderData }) => ({
    meta: loaderData ? [
      { title: `${loaderData.title} at ${loaderData.company} — AlumniPath` },
      { name: "description", content: loaderData.description.slice(0, 160) },
      { property: "og:title", content: `${loaderData.title} at ${loaderData.company}` },
      { property: "og:description", content: loaderData.description.slice(0, 160) },
    ] : [{ title: "Role — AlumniPath" }],
  }),
  notFoundComponent: () => (
    <div className="min-h-screen bg-snow"><Navbar /><main className="mx-auto max-w-3xl px-6 py-32 text-center">
      <h1 className="font-serif text-4xl text-navy">Role not found</h1>
      <Link to="/jobs" className="mt-6 inline-block text-royal hover:underline">← Back to jobs</Link>
    </main></div>
  ),
  component: JobDetail,
});

function JobDetail() {
  const { id } = Route.useParams();
  const { data: j } = useSuspenseQuery(jobQuery(id));
  return (
    <div className="min-h-screen bg-snow">
      <Navbar />
      <main className="mx-auto max-w-3xl px-6 py-16">
        <Link to="/jobs" className="text-sm text-royal hover:underline">← All opportunities</Link>
        <div className="mt-6 flex items-start gap-5">
          <div className="size-16 shrink-0 rounded-xl bg-navy grid place-items-center font-serif text-snow text-2xl">
            {j.company.charAt(0)}
          </div>
          <div className="min-w-0">
            <h1 className="font-serif text-4xl text-navy text-balance">{j.title}</h1>
            <p className="mt-2 text-lg text-ink-2">{j.company} • {j.location}</p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <span className="rounded-full bg-navy px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-snow">{j.role_type.replace("_", " ")}</span>
          <span className="rounded-full bg-gold/20 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-navy">{j.category}</span>
          {j.salary && <span className="rounded-full bg-line px-4 py-1.5 text-xs font-semibold text-navy">{j.salary}</span>}
        </div>

        <div className="mt-10 prose prose-slate max-w-none">
          <h2 className="font-serif text-2xl text-navy">About the role</h2>
          <p className="mt-4 whitespace-pre-line text-ink-2 leading-relaxed">{j.description}</p>
        </div>

        {j.apply_url && (
          <a href={j.apply_url} target="_blank" rel="noreferrer" className="mt-10 inline-block rounded-lg bg-navy px-8 py-3 text-sm font-semibold text-snow hover:bg-royal transition-colors">
            Apply now →
          </a>
        )}
      </main>
      <Footer />
    </div>
  );
}
