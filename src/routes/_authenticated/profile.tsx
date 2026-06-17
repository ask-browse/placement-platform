import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({ meta: [{ title: "My profile — AlumniPath" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user, profile, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState("");
  const [headline, setHeadline] = useState("");
  const [bio, setBio] = useState("");
  const [university, setUniversity] = useState("");
  const [gradYear, setGradYear] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [resumeUrl, setResumeUrl] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name ?? "");
      setHeadline(profile.headline ?? "");
      setBio(profile.bio ?? "");
      setUniversity(profile.university ?? "");
      setGradYear(profile.graduation_year ? String(profile.graduation_year) : "");
      setResumeUrl(profile.resume_url ?? null);
    }
  }, [profile]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const { error } = await supabase.from("profiles").update({
      full_name: fullName, headline, bio, university,
      graduation_year: gradYear ? Number(gradYear) : null,
    }).eq("id", user!.id);
    setSaving(false);
    if (error) return toast.error(error.message);
    await refreshProfile();
    toast.success("Profile updated");
  };

  const uploadResume = async (file: File) => {
    if (file.size > 5 * 1024 * 1024) return toast.error("Max 5MB");
    setUploading(true);
    const path = `${user!.id}/resume-${Date.now()}.pdf`;
    const { error: upErr } = await supabase.storage.from("resumes").upload(path, file, { upsert: true, contentType: file.type });
    if (upErr) { setUploading(false); return toast.error(upErr.message); }
    await supabase.from("profiles").update({ resume_url: path }).eq("id", user!.id);
    await refreshProfile();
    setResumeUrl(path);
    setUploading(false);
    toast.success("Resume uploaded");
  };

  const downloadResume = async () => {
    if (!resumeUrl) return;
    const { data, error } = await supabase.storage.from("resumes").createSignedUrl(resumeUrl, 60);
    if (error) return toast.error(error.message);
    window.open(data.signedUrl, "_blank");
  };

  return (
    <div className="min-h-screen bg-snow">
      <Navbar />
      <main className="mx-auto max-w-3xl px-6 py-16">
        <header className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold">Your profile</p>
          <h1 className="mt-2 font-serif text-4xl text-navy">{fullName || "Untitled student"}</h1>
          <p className="mt-1 text-ink-3">{user?.email}</p>
        </header>

        <form onSubmit={save} className="space-y-5 rounded-2xl bg-paper p-8 ring-1 ring-line">
          <Field label="Full name"><input value={fullName} onChange={e => setFullName(e.target.value)} className={inputCls} /></Field>
          <Field label="Headline"><input value={headline} onChange={e => setHeadline(e.target.value)} placeholder="Aspiring quant researcher · Class of '26" className={inputCls} /></Field>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field label="University"><input value={university} onChange={e => setUniversity(e.target.value)} className={inputCls} /></Field>
            <Field label="Graduation year"><input type="number" value={gradYear} onChange={e => setGradYear(e.target.value)} className={inputCls} /></Field>
          </div>
          <Field label="Bio"><textarea value={bio} onChange={e => setBio(e.target.value)} rows={5} className={inputCls} /></Field>
          <button disabled={saving} className="rounded-lg bg-navy px-8 py-3 text-sm font-semibold text-snow hover:bg-royal disabled:opacity-50 transition-colors">
            {saving ? "Saving…" : "Save profile"}
          </button>
        </form>

        <section className="mt-8 rounded-2xl bg-paper p-8 ring-1 ring-line">
          <h2 className="font-serif text-2xl text-navy">Resume</h2>
          <p className="mt-2 text-sm text-ink-3">PDF, max 5MB. Stored privately — only you can access it.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <label className="cursor-pointer rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold text-navy hover:bg-gold-soft transition-colors">
              {uploading ? "Uploading…" : resumeUrl ? "Replace resume" : "Upload resume"}
              <input type="file" accept="application/pdf" className="hidden" onChange={e => e.target.files?.[0] && uploadResume(e.target.files[0])} />
            </label>
            {resumeUrl && (
              <button type="button" onClick={downloadResume} className="rounded-lg border border-line px-5 py-2.5 text-sm font-semibold text-navy hover:bg-snow">View current resume</button>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

const inputCls = "mt-2 w-full rounded-lg border border-line bg-snow px-4 py-3 text-sm outline-none focus:border-royal focus:ring-2 focus:ring-royal/20";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs font-semibold uppercase tracking-widest text-ink-3">{label}</label>
      {children}
    </div>
  );
}
