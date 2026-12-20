"use client";
import React from "react";
import PublicPostCard from "./PublicPostCard";

const PublicList = (props: any) => {
  const { posts } = props;
  return (
    <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((data: any) => {
        return (
          <li key={data.id} className="flex">
            <PublicPostCard data={data} />
          </li>
        );
      })}
    </ul>
  );
};

export default PublicList;
