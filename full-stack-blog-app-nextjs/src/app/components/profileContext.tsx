"use client";
import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import SignOutButton from "./signOutButton";
import Link from "next/link";
import { Settings, LayoutDashboard, User } from "lucide-react";
import Modal from "./Modal";
import { useSession } from "next-auth/react";

interface MyComponentProps {
  session: any; // Modify this type based on the session data structure
}

const ProfileContext = (props: MyComponentProps) => {
  const { session } = props;
  const tokenExpiry: any = useSession();
  const [openProfile, setOpenProfile] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const expiresText = tokenExpiry.data?.expires
    ? new Date(tokenExpiry.data.expires).toLocaleString(undefined, {
        dateStyle: "long",
        timeStyle: "short",
      })
    : "";
  const dropdownRef: any = useRef(null); // Reference to the dropdown element

  useEffect(() => {
    // Function to close dropdown when clicked outside
    const handleClickOutside = (event: any) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpenProfile(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenProfile(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);
  return (
    <div ref={dropdownRef} className="relative">
      <button
        onClick={() => setOpenProfile(!openProfile)}
        id="dropdownUserAvatarButton"
        data-dropdown-toggle="dropdownAvatar"
        className="flex items-center rounded-full ring-1 ring-border transition hover:ring-primary"
        type="button"
        aria-haspopup="menu"
        aria-expanded={openProfile}
        aria-controls="dropdownAvatar"
      >
        <span className="sr-only">Open user menu</span>
        <Image
          width={36}
          height={36}
          className="h-9 w-9 rounded-full object-cover"
          src={
            session?.user?.image ||
            "https://thumbs.dreamstime.com/b/default-avatar-profile-icon-vector-social-media-user-image-182145777.jpg"
          }
          alt={session?.user?.name || "User avatar"}
        />
      </button>
      <div
        id="dropdownAvatar"
        className={`absolute right-0 mt-2 w-60 overflow-hidden rounded-xl border bg-popover shadow-lg ${
          openProfile ? "" : "hidden"
        }`}
      >
        <div className="border-b px-4 py-3">
          <div className="truncate text-sm font-semibold">
            {session?.user?.name}
          </div>
          <div className="truncate text-xs text-muted-foreground">
            {session?.user?.email}
          </div>
        </div>
        <ul
          className="py-1 text-sm"
          aria-labelledby="dropdownUserAvatarButton"
        >
          <li>
            <Link
              className="flex items-center gap-2 px-4 py-2 hover:bg-muted"
              href="/blogs"
            >
              <LayoutDashboard size={16} aria-hidden /> Dashboard
            </Link>
          </li>
          <li>
            <button
              type="button"
              className="flex w-full items-center gap-2 px-4 py-2 text-left hover:bg-muted"
              onClick={() => {
                setOpenProfile(false);
                setOpenModal(true);
              }}
            >
              <User size={16} aria-hidden /> User info
            </button>
          </li>
          <li>
            <Link
              className="flex items-center gap-2 px-4 py-2 hover:bg-muted"
              href="/settings"
              onClick={() => setOpenProfile(false)}
            >
              <Settings size={16} aria-hidden /> Settings
            </Link>
          </li>
        </ul>
        <div className="border-t py-1">
          <SignOutButton />
        </div>
      </div>
      <Modal openModal={openModal} setOpenModal={setOpenModal}>
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
          <Image
            width={96}
            height={96}
            className="h-24 w-24 rounded-xl object-cover"
            src={
              session?.user?.image ||
              "https://thumbs.dreamstime.com/b/default-avatar-profile-icon-vector-social-media-user-image-182145777.jpg"
            }
            alt={session?.user?.name || "User avatar"}
          />
          <dl className="min-w-0 space-y-1 text-sm">
            <div>
              <dt className="inline text-muted-foreground">ID: </dt>
              <dd className="inline break-all">{session?.user?.id}</dd>
            </div>
            <div>
              <dt className="inline text-muted-foreground">Name: </dt>
              <dd className="inline">{session?.user?.name}</dd>
            </div>
            <div>
              <dt className="inline text-muted-foreground">Email: </dt>
              <dd className="inline break-all">{session?.user?.email}</dd>
            </div>
            <div>
              <dt className="inline text-muted-foreground">Session ends: </dt>
              <dd className="inline">{expiresText}</dd>
            </div>
          </dl>
        </div>
      </Modal>
    </div>
  );
};

export default ProfileContext;
