"use client";
import React, { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import { Toaster, toast } from "react-hot-toast";
import BASE_URL from "@/lib/URL";
import Modal from "../components/Modal";
import ImageUpload from "../components/ImageUpload";
// import Modal from "./Modal";
// import ImageUpload from "./ImageUpload";
interface userType {
  name: string;
  email: string;
  image: string;
}
interface MyComponentProps {
  data: any;
  openEditSettings: boolean;
  setOpenEditSettings: any;
}
const AdminProfileSettings = () => {
  //   const { data } = props;
  const router = useRouter();
  const searchParams = useSearchParams();
  let data: any = searchParams.get("data");
  try {
    data = data ? JSON.parse(data) : null;
  } catch {
    data = null;
  }
  const [openProfile, setOpenProfile] = useState(false);
  const [openEditSettings, setOpenEditSettings] = useState(false);
  //   console.log("payload", data);
  const [postToEdit, setPostToEdit] = useState<userType>({
    name: data?.user?.name,
    email: data?.user?.email,
    image: data?.user?.image,
  });
  const handleSubmit = (e: any) => {
    e.preventDefault();
    toast.loading("Editing Post please wait.... 🚀", { id: data?.user?.id });
    axios
      .patch(`/api/auth/adminregister/${data?.user?.id}`, postToEdit)
      .then(() => {
        toast.success("Blog Edited Successfully", { id: data?.user?.id });
        router.refresh();
      })
      .catch(() => {})
      .finally(() => {
        setOpenEditSettings(false);
      });
  };
  const setCustomValue = (id: any, value: any) => {
    setPostToEdit((prevValues) => ({
      ...prevValues,
      [id]: value,
    }));
  };
  return (
    <main className="page-narrow">
      <Toaster />
      <h1 className="page-title">Account settings</h1>
      <p className="page-subtitle">Update your profile name, email and photo.</p>
      <form className="surface mt-6 p-5 sm:p-6" onSubmit={handleSubmit}>
        <h2 className="mb-4 text-base font-semibold">Your credentials</h2>
        <ImageUpload
          value={postToEdit.image}
          onChange={(value) => setCustomValue("image", value)}
        />
        <label htmlFor="settings-name" className="label">
          Name
        </label>
        <input
          id="settings-name"
          type="text"
          placeholder="Edit Name"
          name="Edit Name"
          className="input mb-4"
          value={postToEdit.name || ""}
          onChange={(e) => {
            setPostToEdit((prevState: any) => ({
              ...prevState,
              name: e.target.value,
            }));
          }}
        />
        <label htmlFor="settings-email" className="label">
          Email
        </label>
        <input
          id="settings-email"
          type="email"
          placeholder="Email"
          name="Edit Email"
          className="input mb-6"
          value={postToEdit.email || ""}
          onChange={(e) => {
            setPostToEdit((prevState: any) => ({
              ...prevState,
              email: e.target.value,
            }));
          }}
        />
        <div className="flex justify-between gap-2">
          <button
            onClick={() => router.push("/")}
            type="button"
            className="btn btn-secondary"
          >
            Go back
          </button>
          <button type="submit" className="btn btn-primary">
            Save changes
          </button>
        </div>
      </form>
    </main>
  );
};

export default AdminProfileSettings;
