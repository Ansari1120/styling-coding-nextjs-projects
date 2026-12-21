"use client";
import FormattedHTML from "@/app/components/FormattedHtml";
import axios from "axios";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { redirect, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { ArticleSkeleton } from "@/app/components/skeletons";
import ReaderTools from "@/app/components/ReaderTools";

interface blogTypes {
  id: string;
  title: string;
  description: string;
  imageSrc: string;
  comments: [];
}
interface CommentType {
  content: string;
  blogID: string;
  commenterName: string | undefined | null;
}
export default function Page({ params }: { params: { id: string } }) {
  const { data: session, status } = useSession(); // Use the useSession hook
  const router = useRouter();
  const [blogs, setBlogs] = useState<blogTypes>({
    id: "",
    title: "",
    description: "",
    imageSrc: "",
    comments: [],
  });
  const [comment, setComment] = useState<CommentType>({
    content: "",
    blogID: params.id,
    commenterName: session?.user?.name,
  });
  const [loading, setLoading] = useState(false);
  const isGuest = (session?.user as any)?.isGuest === true;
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
  const onSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault(); // Prevent the default form submission
    toast.loading("Adding Your Comment please wait.... 🚀", {
      id: params.id,
    });

    setLoading(true);
    const updatedComment = {
      content: comment.content,
      blogID: params.id,
      commenterName: session?.user?.name,
    };
    await axios
      .post(`${process.env.BASE_URL}/api/comment`, updatedComment)
      .then(() => {
        toast.success("Your Comment Added Sucessfully ");
      })
      .catch((err) => {
        toast.error(err);
      })
      .finally(() => {
        setLoading(false);
        setComment({
          content: "",
          blogID: params.id,
          commenterName: session?.user?.name,
        });
        toast.dismiss(params.id);
        router.refresh();
      });
  };

  useEffect(() => {
    async function getSingleBlog() {
      const res = await axios.get(`/api/post/${params.id}`);
      setBlogs({ ...res.data });
    }
    getSingleBlog();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id, blogs.comments]);

  if (status === "unauthenticated") {
    return redirect("/login");
  }

  const fmt = (d: string) =>
    new Date(d).toLocaleString("en-US", dateOptions);
  return (
    <>
      {blogs.title.length > 0 ? (
        <main className="page-narrow">
          <Link
            href="/public_blogs"
            className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft size={16} aria-hidden /> All posts
          </Link>
          <article>
            <header>
              <h1 className="text-3xl font-bold leading-tight sm:text-4xl">
                {blogs.title}
              </h1>
              {blogs.imageSrc && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={blogs.imageSrc}
                  alt={`Cover image for ${blogs.title}`}
                  width={1200}
                  height={630}
                  className="mt-6 aspect-[1200/630] w-full rounded-2xl border object-cover"
                />
              )}
            </header>
            <ReaderTools html={blogs.description} title={blogs.title} />
            <div className="mt-8">
              <FormattedHTML content={blogs.description} />
            </div>
          </article>

          <section
            aria-labelledby="comments-heading"
            className="mt-14 border-t pt-8"
          >
            <h2 id="comments-heading" className="text-xl font-semibold">
              {blogs.comments.length}{" "}
              {(blogs.comments as any[]).length === 1 ? "Comment" : "Comments"}
            </h2>
            {isGuest ? (
              <p className="surface mt-5 p-4 text-sm text-muted-foreground">
                <Link
                  href="/register"
                  className="font-medium text-primary underline-offset-4 hover:underline"
                >
                  Sign in to comment
                </Link>{" "}
                — guests can read but not comment or like.
              </p>
            ) : (
            <form className="mt-5" onSubmit={onSubmit}>
              <label htmlFor="comment" className="sr-only">
                Your comment
              </label>
              <textarea
                value={comment.content}
                rows={4}
                id="comment"
                className="input"
                placeholder="Write a comment..."
                required
                onChange={(e) =>
                  setComment({ ...comment, content: e.target.value })
                }
              ></textarea>
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary mt-3"
              >
                {loading ? (
                  <>
                    <span className="spinner" aria-hidden /> Posting…
                  </>
                ) : (
                  "Post a Comment"
                )}
              </button>
            </form>
            )}

            <ul className="mt-8 space-y-4">
              {blogs.comments.map((x: any) => {
                return (
                  <li key={x.id} className="surface p-4">
                    <div className="flex flex-wrap items-center gap-x-2 text-sm">
                      <span className="font-semibold">{x.commenterName}</span>
                      <span aria-hidden className="text-muted-foreground">
                        ·
                      </span>
                      <time
                        dateTime={new Date(x.createdAt).toISOString()}
                        className="text-muted-foreground"
                      >
                        {fmt(x.createdAt)}
                      </time>
                    </div>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-zinc-700">
                      {x.content}
                    </p>
                  </li>
                );
              })}
            </ul>
          </section>
        </main>
      ) : (
        <ArticleSkeleton />
      )}
    </>
  );
}
