"use client";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SettingsSkeleton } from "@/app/components/skeletons";
import { useSession, signOut } from "next-auth/react";
import { CldUploadWidget } from "next-cloudinary";
import { toast } from "react-hot-toast";
import {
  Camera,
  Download,
  FileText,
  Heart,
  Lock,
  LogOut,
  ShieldCheck,
  Trash2,
  User,
} from "lucide-react";

type Me = {
  kind: "user" | "admin";
  name: string;
  email: string;
  image: string;
  hasPassword: boolean;
  stats: { posts: number; likes: number };
};

const FALLBACK_AVATAR =
  "https://thumbs.dreamstime.com/b/default-avatar-profile-icon-vector-social-media-user-image-182145777.jpg";

const TABS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "security", label: "Security", icon: ShieldCheck },
  { id: "data", label: "Your data", icon: FileText },
] as const;
type TabId = (typeof TABS)[number]["id"];

function strength(pw: string) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return Math.min(4, s);
}
const STRENGTH_LABEL = ["Too short", "Weak", "Okay", "Good", "Strong"];
const STRENGTH_COLOR = ["bg-zinc-300", "bg-red-500", "bg-amber-500", "bg-lime-500", "bg-emerald-600"];

export default function SettingsPage() {
  const router = useRouter();
  const { data: session, status, update } = useSession();
  const [me, setMe] = useState<Me | null>(null);
  const [loadError, setLoadError] = useState("");
  const [tab, setTab] = useState<TabId>("profile");

  const isGuest = (session?.user as any)?.isGuest === true;

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
  }, [status, router]);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/me", { cache: "no-store" });
      if (!res.ok) throw new Error((await res.json()).error || "Could not load your profile");
      setMe(await res.json());
    } catch (e: any) {
      setLoadError(e.message || "Could not load your profile");
    }
  }, []);

  useEffect(() => {
    if (status === "authenticated" && !isGuest) load();
  }, [status, isGuest, load]);

  if (status === "loading") return <SettingsSkeleton />;

  if (isGuest) {
    return (
      <main className="page-narrow">
        <h1 className="page-title">Settings</h1>
        <div className="surface mt-6 p-6 text-center">
          <User className="mx-auto h-10 w-10 text-muted-foreground" aria-hidden />
          <h2 className="mt-3 text-lg font-semibold">You&apos;re browsing as a guest</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
            Guests can read posts. Create a free account to write, comment, like and personalise your
            profile.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Link href="/register" className="btn btn-primary">Create an account</Link>
            <Link href="/login" className="btn btn-secondary">Sign in</Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      {/* Header card */}
      <section className="surface flex flex-col items-center gap-4 p-5 text-center sm:flex-row sm:text-left">
        <Image
          width={72}
          height={72}
          src={me?.image || session?.user?.image || FALLBACK_AVATAR}
          alt=""
          className="h-[72px] w-[72px] rounded-full object-cover ring-2 ring-border"
        />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-xl font-bold sm:text-2xl">{me?.name || session?.user?.name || "Your account"}</h1>
          <p className="truncate text-sm text-muted-foreground">{me?.email || session?.user?.email}</p>
        </div>
        <dl className="flex gap-3">
          <div className="rounded-xl bg-muted px-4 py-2 text-center">
            <dt className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
              <FileText size={12} aria-hidden /> Posts
            </dt>
            <dd className="text-lg font-bold">{me ? me.stats.posts : "–"}</dd>
          </div>
          <div className="rounded-xl bg-muted px-4 py-2 text-center">
            <dt className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
              <Heart size={12} aria-hidden /> Likes
            </dt>
            <dd className="text-lg font-bold">{me ? me.stats.likes : "–"}</dd>
          </div>
        </dl>
      </section>

      <div className="mt-6 grid gap-6 md:grid-cols-[200px_1fr]">
        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Settings sections"
          className="flex gap-1 overflow-x-auto md:flex-col"
        >
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                role="tab"
                id={`tab-${t.id}`}
                aria-selected={active}
                aria-controls={`panel-${t.id}`}
                onClick={() => setTab(t.id)}
                className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                  active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon size={16} aria-hidden /> {t.label}
              </button>
            );
          })}
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-700 hover:bg-red-50 md:mt-4"
          >
            <LogOut size={16} aria-hidden /> Sign out
          </button>
        </div>

        <div>
          {loadError && (
            <p role="alert" className="surface mb-4 p-4 text-sm text-red-700">
              {loadError}{" "}
              <button className="underline" onClick={() => { setLoadError(""); load(); }}>Try again</button>
            </p>
          )}
          {!me && !loadError && (
            <div className="surface space-y-4 p-6" role="status" aria-busy="true">
              <span className="sr-only">Loading your profile</span>
              <div className="skeleton h-5 w-40" />
              <div className="skeleton h-[88px] w-[88px] rounded-full" />
              <div className="skeleton h-11 w-full rounded-xl" />
              <div className="skeleton h-11 w-full rounded-xl" />
            </div>
          )}
          {me && tab === "profile" && (
            <ProfilePanel me={me} onSaved={async (next) => { setMe({ ...me, ...next }); await update(); router.refresh(); }} />
          )}
          {me && tab === "security" && <SecurityPanel me={me} expires={session?.expires} />}
          {me && tab === "data" && <DataPanel me={me} />}
        </div>
      </div>
    </main>
  );
}

function ProfilePanel({ me, onSaved }: { me: Me; onSaved: (n: { name: string; image: string }) => Promise<void> }) {
  const [name, setName] = useState(me.name);
  const [image, setImage] = useState(me.image);
  const [saving, setSaving] = useState(false);
  const dirty = name.trim() !== me.name || image !== me.image;
  const nameOk = name.trim().length >= 2 && name.trim().length <= 60;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dirty || !nameOk) return;
    setSaving(true);
    try {
      const res = await fetch("/api/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), image }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save");
      await onSaved({ name: data.name, image: data.image });
      toast.success("Profile updated");
    } catch (err: any) {
      toast.error(err.message || "Could not save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form id="panel-profile" role="tabpanel" aria-labelledby="tab-profile" onSubmit={save} className="surface p-5 sm:p-6">
      <h2 className="text-base font-semibold">Public profile</h2>
      <p className="text-sm text-muted-foreground">This is how you appear on your posts and comments.</p>

      <div className="mt-5 flex items-center gap-4">
        <Image
          width={88}
          height={88}
          src={image || FALLBACK_AVATAR}
          alt="Your photo"
          className="h-[88px] w-[88px] rounded-full object-cover ring-2 ring-border"
        />
        <div className="flex flex-wrap gap-2">
          <CldUploadWidget
            uploadPreset="larbdvou"
            options={{ maxFiles: 1, cropping: true, croppingAspectRatio: 1 }}
            onUpload={(r: any) => setImage(r?.info?.secure_url || image)}
          >
            {({ open }: any) => (
              <button type="button" onClick={() => open?.()} className="btn btn-secondary">
                <Camera size={16} aria-hidden /> Change photo
              </button>
            )}
          </CldUploadWidget>
          {image && (
            <button type="button" onClick={() => setImage("")} className="btn btn-ghost">
              <Trash2 size={16} aria-hidden /> Remove
            </button>
          )}
        </div>
      </div>

      <label htmlFor="s-name" className="label mt-5">Display name</label>
      <input
        id="s-name"
        className="input"
        value={name}
        maxLength={60}
        onChange={(e) => setName(e.target.value)}
        aria-invalid={!nameOk}
        aria-describedby="s-name-help"
        autoComplete="name"
      />
      <p id="s-name-help" className={`mt-1 text-xs ${nameOk ? "text-muted-foreground" : "text-red-600"}`}>
        2 to 60 characters. Your existing posts will show the new name too.
      </p>

      <label htmlFor="s-email" className="label mt-4">Email</label>
      <input id="s-email" className="input bg-muted" value={me.email} readOnly aria-describedby="s-email-help" />
      <p id="s-email-help" className="mt-1 text-xs text-muted-foreground">
        Your email is your sign-in identity, so it can&apos;t be changed here.
      </p>

      <div className="mt-6 flex items-center justify-end gap-2">
        {dirty && (
          <button type="button" className="btn btn-ghost" onClick={() => { setName(me.name); setImage(me.image); }}>
            Discard
          </button>
        )}
        <button type="submit" disabled={!dirty || !nameOk || saving} className="btn btn-primary">
          {saving ? (<><span className="spinner" aria-hidden /> Saving…</>) : "Save changes"}
        </button>
      </div>
    </form>
  );
}

function SecurityPanel({ me, expires }: { me: Me; expires?: string }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const score = useMemo(() => strength(next), [next]);
  const match = next.length > 0 && next === confirm;
  const valid = current.length > 0 && next.length >= 8 && match;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    setSaving(true);
    try {
      const res = await fetch("/api/me/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ current, next }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not change password");
      toast.success("Password changed");
      setCurrent(""); setNext(""); setConfirm("");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div id="panel-security" role="tabpanel" aria-labelledby="tab-security" className="space-y-6">
      <section className="surface p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-base font-semibold">
          <Lock size={16} aria-hidden /> Password
        </h2>
        {me.hasPassword ? (
          <form onSubmit={submit} className="mt-4">
            <label htmlFor="p-cur" className="label">Current password</label>
            <input id="p-cur" type="password" autoComplete="current-password" className="input" value={current} onChange={(e) => setCurrent(e.target.value)} />
            <label htmlFor="p-new" className="label mt-4">New password</label>
            <input id="p-new" type="password" autoComplete="new-password" className="input" value={next} onChange={(e) => setNext(e.target.value)} aria-describedby="p-strength" />
            <div id="p-strength" className="mt-2" aria-live="polite">
              <div className="flex gap-1" aria-hidden>
                {[1, 2, 3, 4].map((i) => (
                  <span key={i} className={`h-1.5 flex-1 rounded-full ${next && score >= i ? STRENGTH_COLOR[score] : "bg-zinc-200"}`} />
                ))}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {next ? STRENGTH_LABEL[score] : "Use 8+ characters. Mix letters, numbers and symbols."}
              </p>
            </div>
            <label htmlFor="p-con" className="label mt-4">Confirm new password</label>
            <input id="p-con" type="password" autoComplete="new-password" className="input" value={confirm} onChange={(e) => setConfirm(e.target.value)} aria-invalid={confirm.length > 0 && !match} />
            {confirm.length > 0 && !match && <p className="mt-1 text-xs text-red-600">Passwords don&apos;t match.</p>}
            <div className="mt-5 flex justify-end">
              <button type="submit" disabled={!valid || saving} className="btn btn-primary">
                {saving ? (<><span className="spinner" aria-hidden /> Updating…</>) : "Update password"}
              </button>
            </div>
          </form>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">
            You sign in with a social account (Google, GitHub or Facebook), so there&apos;s no password to
            manage here. Your provider handles it.
          </p>
        )}
      </section>

      <section className="surface p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-base font-semibold">
          <ShieldCheck size={16} aria-hidden /> This session
        </h2>
        <dl className="mt-3 space-y-1 text-sm">
          <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Signed in as</dt><dd className="truncate">{me.email}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Session expires</dt>
            <dd>{expires ? new Date(expires).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "–"}</dd></div>
        </dl>
        <button onClick={() => signOut({ callbackUrl: "/login" })} className="btn btn-secondary mt-4">
          <LogOut size={16} aria-hidden /> Sign out
        </button>
      </section>
    </div>
  );
}

function DataPanel({ me }: { me: Me }) {
  const [confirm, setConfirm] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const ready = confirm === "DELETE" && (!me.hasPassword || password.length > 0);

  const remove = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ready) return;
    setBusy(true);
    try {
      const res = await fetch("/api/me", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not delete account");
      toast.success("Your account was deleted");
      await signOut({ callbackUrl: "/" });
    } catch (err: any) {
      toast.error(err.message);
      setBusy(false);
    }
  };

  return (
    <div id="panel-data" role="tabpanel" aria-labelledby="tab-data" className="space-y-6">
      <section className="surface p-5 sm:p-6">
        <h2 className="text-base font-semibold">Download your data</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Get a copy of your profile and every post you&apos;ve written as a JSON file. Your password is never
          included.
        </p>
        <a href="/api/me/export" download className="btn btn-primary mt-4 inline-flex">
          <Download size={16} aria-hidden /> Download my data
        </a>
      </section>

      <section className="surface border-red-200 p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-base font-semibold text-red-700">
          <Trash2 size={16} aria-hidden /> Delete account
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          This permanently removes your account and signs you out. Your posts and comments stay on
          Blogista but are anonymised as &quot;Deleted user&quot;. Download your data first if you want a copy.
          This can&apos;t be undone.
        </p>
        <form onSubmit={remove} className="mt-4">
          {me.hasPassword && (
            <>
              <label htmlFor="d-pw" className="label">Your password</label>
              <input id="d-pw" type="password" autoComplete="current-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
            </>
          )}
          <label htmlFor="d-confirm" className="label mt-4">Type DELETE to confirm</label>
          <input id="d-confirm" className="input" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="off" />
          <button type="submit" disabled={!ready || busy} className="btn mt-5 bg-red-600 text-white hover:bg-red-700 disabled:opacity-50">
            {busy ? (<><span className="spinner" aria-hidden /> Deleting…</>) : "Delete my account"}
          </button>
        </form>
      </section>
    </div>
  );
}
