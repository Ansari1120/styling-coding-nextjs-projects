"use client";
import React, { useState } from "react";
import Modal from "./Modal";
import axios from "axios";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import ImageUpload from "./ImageUpload";
import ReactQuill from "react-quill"; // Import the react-quill library
import "react-quill/dist/quill.snow.css";
import AiAssist from "./AiAssist";
import { Plus } from "lucide-react";

interface userType {
  title?: string;
  imageSrc?: string;
  description?: string;
  authorImg?: string;
  authorName?: string;
  blogLikes?: number;
  session?: any;
}
const AddPost = (props: userType) => {
  const { session } = props;
  const router = useRouter();
  const [openModal, setOpenModal] = useState<any>(false);
  const [userInput, setUserInput] = useState<userType>({
    title: "",
    imageSrc: "",
    description: "",
    authorImg: session?.user?.image,
    authorName: session?.user?.name,
    blogLikes: 0,
  });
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
  const handleEditorChange = (content: string) => {
    setUserInput({ ...userInput, description: content });
  };

  const handleSubmit = (e: { preventDefault: () => void }) => {
    e.preventDefault();
    toast.loading("Adding Post please wait.... 🚀", { id: "1" });
    const updateBlog = {
      title: userInput.title,
      imageSrc: userInput.imageSrc,
      description: userInput.description,
      authorImg: session?.user?.image,
      authorName: session?.user?.name,
      blogLikes: 0,
    };
    axios
      .post(`${process.env.BASE_URL}/api/post`, updateBlog)
      .then(() => {
        toast.success("Blog Post Added Sucessfully ");
      })
      .catch(() => {})
      .finally(() => {
        setUserInput({
          title: "",
          description: "",
          imageSrc: "",
        });
        setOpenModal(false);
        toast.dismiss("1");
        router.refresh();
      });
  };
  const setCustomValue = (id: any, value: any) => {
    setUserInput((prevValues) => ({
      ...prevValues,
      [id]: value,
    }));
  };

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpenModal(true)}
        className="btn btn-primary"
      >
        <Plus size={16} aria-hidden />
        New post
      </button>
      <Modal openModal={openModal} setOpenModal={setOpenModal}>
        <form className="w-full" onSubmit={handleSubmit}>
          <h2 className="pb-4 pr-10 text-lg font-semibold">New post</h2>
          <ImageUpload
            value={userInput.imageSrc || ""}
            onChange={(value) => setCustomValue("imageSrc", value)}
          />
          <label htmlFor="post-title" className="label">
            Title
          </label>
          <input
            id="post-title"
            type="text"
            placeholder="title"
            name="Title"
            className="input mb-4"
            value={userInput.title || ""}
            onChange={(e) => {
              setUserInput({ ...userInput, title: e.target.value });
            }}
          />
          <AiAssist
            title={userInput.title || ""}
            contentHtml={userInput.description || ""}
            onApplyTitle={(s) => setUserInput((p) => ({ ...p, title: s }))}
          />
          <span className="label">Content</span>
          <div className="quill-wrap mb-5">
            <ReactQuill
              modules={modules}
              value={userInput.description || ""}
              onChange={handleEditorChange}
            />
          </div>
          <div className="flex justify-end gap-2 border-t pt-4">
            <button
              type="button"
              onClick={() => setOpenModal(false)}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Publish
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AddPost;
