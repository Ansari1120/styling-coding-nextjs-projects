"use client";
import React, { useState } from "react";
import Image from "next/image";
import { Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Link from "next/link";
import FormattedHTML from "./FormattedHtml";
import { Toaster, toast } from "react-hot-toast";

const PublicPostCard = (props: any) => {
  const { data } = props;
  const router = useRouter();
  const dateOptions: any = {
    year: "numeric",
    month: "long",
    day: "numeric",
  };
  const timeOptions: any = {
    hour: "numeric",
    minute: "numeric",
    hour12: true,
    timeZone: "UTC",
  };
  const hasLiked = () => {
    if (typeof window !== "undefined") {
      const likedPosts = JSON.parse(localStorage.getItem("likedPosts") || "[]");
      return likedPosts.includes(data.id);
    }
    return false;
  };
  const [liked, setLiked] = useState(hasLiked());
  const handleBlogLikes = (e: any) => {
    const updatedData = { ...data }; // single blog data
    const newLikedState = !liked; // Toggle liked state
    e.preventDefault();
    if (newLikedState && updatedData.blogLikes >= 1) {
      updatedData.blogLikes -= 1;
    } else {
      updatedData.blogLikes += 1;
    }
    setLiked((prev: any) => !prev);
    setLiked(newLikedState); // Update liked state

    try {
      axios
        .patch(`http://localhost:3000/api/post/${data.id}`, updatedData)
        .then(() => {
          toast.success("Liked !", { id: data?.user?.id });
          router.refresh();
          const likedPosts = JSON.parse(
            localStorage.getItem("likedPosts") || "[]"
          );
          if (newLikedState) {
            likedPosts.push(data.id);
          } else {
            const index = likedPosts.indexOf(data.id);
            if (index !== -1) {
              likedPosts.splice(index, 1);
            }
          }
          localStorage.setItem("likedPosts", JSON.stringify(likedPosts));
        })
        .catch(() => {});
    } catch (error) {
    }
  };
  const avatar =
    data.authorImg ||
    "https://thumbs.dreamstime.com/b/default-avatar-profile-icon-vector-social-media-user-image-182145777.jpg";
  return (
    <article className="group relative flex w-full flex-col overflow-hidden rounded-xl border bg-card shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <Toaster />
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-muted">
        {data.imageSrc ? (
          <Image
            className="object-cover transition duration-300 group-hover:scale-[1.03]"
            src={data.imageSrc}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            alt={`Cover image for ${data.title}`}
          />
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h2 className="line-clamp-2 text-lg font-semibold leading-snug">
          <Link
            href={`/public_blogs/${data.id}`}
            className="after:absolute after:inset-0 after:content-['']"
          >
            {data.title}
          </Link>
        </h2>
        <p className="line-clamp-3 text-sm text-muted-foreground">
          <FormattedHTML content={data.description} variant="snippet" />
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <div className="flex min-w-0 items-center gap-2">
            <Image
              className="h-7 w-7 rounded-full object-cover"
              src={avatar}
              alt=""
              width={28}
              height={28}
            />
            <div className="min-w-0 leading-tight">
              <p className="truncate text-xs font-medium">
                {data.authorName ? data.authorName : "anonymous"}
              </p>
              <time
                dateTime={new Date(data.createdAt).toISOString()}
                className="text-xs text-muted-foreground"
              >
                {new Date(data.createdAt).toLocaleString("en-US", dateOptions)}
              </time>
            </div>
          </div>
          <button
            type="button"
            onClick={handleBlogLikes}
            aria-pressed={liked}
            aria-label={liked ? "Unlike this post" : "Like this post"}
            className="relative z-10 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-sm text-muted-foreground transition hover:bg-red-50 hover:text-red-700"
          >
            <Heart
              size={18}
              aria-hidden
              className={liked ? "fill-red-600 text-red-600" : ""}
            />
            <span className="tabular-nums">
              {data.blogLikes !== null ? data.blogLikes : 0}
            </span>
          </button>
        </div>
      </div>
    </article>
  );
};

export default PublicPostCard;
