"use client";
import React, { useState } from "react";
import Modal from "./Modal";
import axios from "axios";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { Trash2, FileEdit, ExternalLink, ImageOff } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import ImageUpload from "./ImageUpload";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import FormattedHTML from "./FormattedHtml";
interface userType {
  title: string;
  description: string;
  imageSrc: string;
  authorImg?: string;
  authorName?: string;
  blogLikes?: number;
  session?: any;
}
const Post = (props: any) => {
  const router = useRouter();
  const { post, session } = props;
  const [openModalEdit, setOpenModalEdit] = useState<boolean>(false);
  const [postToEdit, setPostToEdit] = useState<userType>({
    title: post.title,
    description: post.description,
    imageSrc: post.imageSrc,
    authorImg: session?.user?.image,
    authorName: session?.user?.name,
    blogLikes: 0,
  });
  const [openModalDelete, setOpenModalDelete] = useState(false);
  const modules = {
    toolbar: [
      [{ header: [1, 2, 3, 4, 5, 6, false] }],
      ["bold", "italic", "underline", "strike"],
      [{ list: "ordered" }, { list: "bullet" }],
      [{ script: "sub" }, { script: "super" }], // superscript/subscript
      [{ indent: "-1" }, { indent: "+1" }], // outdent/indent
      [{ color: [] }, { background: [] }], // dropdown with defaults from theme
      [{ font: [] }],
      [{ align: [] }],
      ["link", "image"], // Add link and image controls
      ["clean"], // Remove formatting button
    ],
  };
  const handleSubmit = (e: any) => {
    e.preventDefault();
    toast.loading("Editing Post please wait.... 🚀", { id: post.id });
    axios
      .patch(`/api/post/${post.id}`, postToEdit)
      .then((res) => {
        toast.success("Blog Edited Successfully", { id: post.id });
        router.refresh();
      })
      .catch(() => {})
      .finally(() => {
        setOpenModalEdit(false);
      });
  };
  const handleDelete = () => {
    toast.loading("Deleting Post please wait.... 🚀", { id: post.id });
    axios
      .delete(`/api/post/${post.id}`)
      .then((res) => {
        toast.success("Blog Deleted Successfully", { id: post.id });
      })
      .catch(() => {})
      .finally(() => {
        setOpenModalDelete(false);
        router.refresh();
      });
  };

  const handleEditorChange = (content: string) => {
    setPostToEdit((prevValues) => ({
      ...prevValues,
      description: content,
    }));
  };

  const setCustomValue = (id: any, value: any) => {
    setPostToEdit((prevValues) => ({
      ...prevValues,
      [id]: value,
    }));
  };

  return (
    <li key={post.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4">
      <div className="flex min-w-0 flex-1 items-center gap-4">
        {post.imageSrc ? (
          <Image
            className="h-16 w-24 shrink-0 rounded-lg border object-cover"
            src={post.imageSrc}
            width={96}
            height={64}
            alt={`Cover image for ${post.title}`}
          />
        ) : (
          <div
            className="flex h-16 w-24 shrink-0 items-center justify-center rounded-lg border bg-muted text-muted-foreground"
            role="img"
            aria-label="No cover image"
          >
            <ImageOff size={20} aria-hidden />
          </div>
        )}
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold sm:text-base">
            {post.title}
          </h3>
          <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">
            <FormattedHTML content={post.description} variant="snippet" />
          </p>
          <p className="mt-1 flex flex-wrap gap-x-3 text-xs text-muted-foreground">
            {post.createdAt && (
              <time dateTime={new Date(post.createdAt).toISOString()}>
                {new Date(post.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </time>
            )}
            <span>{post.blogLikes ?? 0} likes</span>
            <span>{post.comments?.length ?? 0} comments</span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:w-[10.5rem] sm:justify-end">
        <Link
          href={`/public_blogs/${post.id}`}
          className="btn-icon"
          aria-label={`Preview ${post.title}`}
          title="Preview"
        >
          <ExternalLink size={16} aria-hidden />
        </Link>
        <button
          type="button"
          onClick={() => setOpenModalEdit(true)}
          className="btn-icon"
          aria-label={`Edit ${post.title}`}
          title="Edit"
        >
          <FileEdit size={16} aria-hidden />
        </button>
        {openModalEdit && (
          <Modal openModal={openModalEdit} setOpenModal={setOpenModalEdit}>
            <form className="w-full" onSubmit={handleSubmit}>
              <h2 className="pb-4 pr-10 text-lg font-semibold">Edit post</h2>
              <ImageUpload
                value={postToEdit.imageSrc}
                onChange={(value) => setCustomValue("imageSrc", value)}
              />
              <label htmlFor={`edit-title-${post.id}`} className="label">
                Title
              </label>
              <input
                id={`edit-title-${post.id}`}
                type="text"
                placeholder="title"
                name="Title"
                className="input mb-3"
                value={postToEdit.title || ""}
                onChange={(e) => {
                  setPostToEdit((prevState: any) => ({
                    ...prevState,
                    title: e.target.value,
                  }));
                }}
              />
              <span className="label">Description</span>
              <div className="quill-wrap mb-4">
                <ReactQuill
                  modules={modules}
                  value={postToEdit.description || ""}
                  onChange={handleEditorChange}
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setOpenModalEdit(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save changes
                </button>
              </div>
            </form>
          </Modal>
        )}

        <button
          type="button"
          onClick={() => setOpenModalDelete(true)}
          className="btn-icon btn-icon-danger"
          aria-label={`Delete ${post.title}`}
          title="Delete"
        >
          <Trash2 size={16} aria-hidden />
        </button>
        <Modal openModal={openModalDelete} setOpenModal={setOpenModalDelete}>
          <h2 className="pr-10 text-lg font-semibold">Delete this post?</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            “{post.title}” will be permanently removed. This can’t be undone.
          </p>
          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setOpenModalDelete(false)}
              className="btn btn-secondary"
            >
              No, keep it
            </button>
            <button type="button" onClick={handleDelete} className="btn btn-danger">
              Yes, delete
            </button>
          </div>
        </Modal>
      </div>
    </li>
  );
};

export default Post;
