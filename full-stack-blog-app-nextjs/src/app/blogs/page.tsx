import React from "react";
import AddPost from "../components/AddPost";
import PostsList from "../components/PostsList";
import { getServerSession } from "next-auth";
import { options } from "../api/auth/[...nextauth]/options";
import { redirect } from "next/navigation";
import axios from "axios";

async function getPosts() {
  try {
    const session = await getServerSession(options);
    const response = await axios.get(
      `${process.env.BASE_URL}/api/post?user=${session?.user?.name}`
    );
    return response.data;
  } catch (error) {
    return []; // Return an empty array or handle the error case accordingly
  }
}

const page = async () => {
  const data = await getPosts();
  const session = await getServerSession(options);
  function containsAdmin(input: string): boolean {
    const targetWord = "admin";
    if (input !== undefined) {
      return input.includes(targetWord);
    } else {
      return false;
    }
  }
  const inputString: any = session?.user?.email;

  if (!containsAdmin(inputString)) {
    redirect("/");
  }
  const posts: any[] = Array.isArray(data) ? data : [];
  const totalLikes = posts.reduce((n, p) => n + (p?.blogLikes ?? 0), 0);
  const latest = posts
    .map((p) => (p?.createdAt ? new Date(p.createdAt).getTime() : 0))
    .reduce((a, b) => Math.max(a, b), 0);
  const stats = [
    { label: "Total posts", value: posts.length },
    { label: "Total likes", value: totalLikes },
    {
      label: "Last published",
      value: latest
        ? new Date(latest).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })
        : "—",
    },
  ];
  return (
    <main className="page">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">
            Manage your posts. Welcome back
            {session?.user?.name ? `, ${session.user.name}` : ""}.
          </p>
        </div>
        <AddPost session={session} />
      </div>

      <section aria-label="Summary" className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="surface p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {s.label}
            </p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{s.value}</p>
          </div>
        ))}
      </section>

      <section aria-labelledby="posts-heading" className="mt-8">
        <h2 id="posts-heading" className="mb-3 text-base font-semibold">
          All posts
        </h2>
        <PostsList posts={posts} session={session} />
      </section>
    </main>
  );
};

export default page;
