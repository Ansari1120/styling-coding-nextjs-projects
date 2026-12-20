"use client";
import React from "react";
import Post from "./post";
import { FilePlus2 } from "lucide-react";

const PostsList = (props: any) => {
  const { posts, session } = props;
  if (!posts || posts.length === 0) {
    return (
      <div className="surface flex flex-col items-center gap-2 px-6 py-16 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <FilePlus2 aria-hidden size={22} />
        </span>
        <h2 className="text-base font-semibold">No posts yet</h2>
        <p className="max-w-sm text-sm text-muted-foreground">
          Posts you publish will show up here. Use “New post” above to write
          your first one.
        </p>
      </div>
    );
  }
  return (
    <div className="surface overflow-hidden">
      <div className="hidden grid-cols-[1fr_auto] gap-4 border-b bg-muted/60 px-4 py-2.5 text-xs font-medium uppercase tracking-wide text-muted-foreground sm:grid">
        <span>Post</span>
        <span className="w-[10.5rem] text-right">Actions</span>
      </div>
      <ul className="divide-y">
        {posts.map((data: any) => {
          return <Post key={data.id} post={data} session={session} />;
        })}
      </ul>
    </div>
  );
};

export default PostsList;
