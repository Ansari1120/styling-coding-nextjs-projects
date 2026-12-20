"use client";
import React, { useEffect, useRef, useState } from "react";
import PublicList from "../components/PublicPostList";
import axios from "axios";
import { PaginationBar } from "../components/paginationBar";
import { redirect } from "next/navigation";
import { useSession } from "next-auth/react";
import { ChevronUp } from "lucide-react";
import { ChevronDown } from "lucide-react";

async function getPosts(page?: number, order?: string) {
  try {
    const response = await axios.get(
      `/api/post/pagination/${page}?order=${order}`
    );
    return response.data;
  } catch {
    return { data: [] }; // Return an object with a 'data' property
  }
}
interface Mytypes {
  data: [];
  totalPages: any;
  page: any;
}
const PublicBlogs = () => {
  const { data: session, status } = useSession(); // Use the useSession hook

  const [posts, setPosts] = useState<Mytypes>({
    data: [],
    totalPages: null,
    page: null,
  }); // Initialize with an empty data array
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [currentOrder, setCurrentOrder] = useState<string>("asc");
  const [dropDown, setDropDown] = useState(false);
  const dropdownRef: any = useRef(null); // Reference to the dropdown element

  const handleSort = async (data: string) => {
    setCurrentOrder(data);
    const updatedData = await getPosts(currentPage, data); // Call getPosts and await the response
    setPosts(updatedData);
  };

  const handleDataReceived = async (data: number) => {
    setCurrentPage(data);
    const updatedData = await getPosts(data, currentOrder); // Call getPosts and await the response
    setPosts(updatedData);
  };

  const handleClickOutside = (event: any) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
      setDropDown(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      const data = await getPosts(currentPage, currentOrder);
      setPosts(data);
    };

    fetchData();
  }, []);

  useEffect(() => {
    // Attach the click event listener
    document.addEventListener("mousedown", handleClickOutside);

    // Cleanup the event listener
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  if (status === "unauthenticated") {
    return redirect("/login");
  }

  return (
    <main className="page">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="page-title">Latest from the blog</h1>
          <p className="page-subtitle">
            Stories, notes and ideas from our writers.
          </p>
        </div>
        <div className="relative" ref={dropdownRef}>
          <button
            id="dropdownDefaultButton"
            data-dropdown-toggle="dropdown"
            className="btn btn-secondary"
            type="button"
            aria-haspopup="menu"
            aria-expanded={dropDown}
            aria-controls="dropdown"
            onClick={() => {
              setDropDown((prev) => !prev);
            }}
          >
            Sort: {currentOrder === "asc" ? "A–Z" : "Z–A"}
            {dropDown ? (
              <ChevronUp size={16} aria-hidden />
            ) : (
              <ChevronDown size={16} aria-hidden />
            )}
          </button>
          {dropDown && (
            <div
              id="dropdown"
              className="absolute right-0 z-20 mt-2 w-36 overflow-hidden rounded-xl border bg-popover py-1 shadow-lg"
            >
              <ul
                className="text-sm"
                aria-labelledby="dropdownDefaultButton"
              >
                <li>
                  <button
                    type="button"
                    onClick={() => handleSort("asc")}
                    className="block w-full px-4 py-2 text-left hover:bg-muted"
                  >
                    A-To-Z
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleSort("desc")}
                    className="block w-full px-4 py-2 text-left hover:bg-muted"
                  >
                    Z-To-A
                  </button>
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6">
        {posts.data.length > 0 ? (
          <PublicList posts={posts.data} />
        ) : (
          <div
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
            role="status"
            aria-label="Loading posts"
          >
            {[0, 1, 2].map((i) => (
              <div key={i} className="surface overflow-hidden">
                <div className="skeleton aspect-[16/9] w-full rounded-none" />
                <div className="space-y-2 p-4">
                  <div className="skeleton h-5 w-3/4" />
                  <div className="skeleton h-4 w-full" />
                  <div className="skeleton h-4 w-2/3" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <PaginationBar
        posts={posts.totalPages}
        page={posts.page}
        pageNumb={handleDataReceived}
      />
    </main>
  );
};

export default PublicBlogs;
