"use client";
import React, { useState } from "react";
import { ChevronRight } from "lucide-react";
import { ChevronLeft } from "lucide-react";

interface propTypes {
  posts: any;
  pageNumb: any;
  page: any;
}
export const PaginationBar: React.FC<propTypes> = ({
  posts,
  pageNumb,
  page,
}) => {
  const [sliceStart, setSliceStart] = useState(0);
  const [sliceEnd, setSliceEnd] = useState(4);
  const numbersArray = Array.from({ length: posts }, (_, index) => index + 1);

  const highlight = (number: number, e: any) => {
    e.stopPropagation();
    pageNumb(number);
  };

  return (
    <nav
      aria-label="Pagination"
      className="mt-10 flex items-center justify-center gap-1.5"
    >
      <button
        type="button"
        aria-label="Previous pages"
        className="btn-icon"
        onClick={(e) => {
          if (sliceStart >= 1 && sliceEnd >= 4) {
            e.stopPropagation();
            setSliceStart((prev: number) => prev - 1);
            setSliceEnd((prev: number) => prev - 1);
          }
        }}
      >
        <ChevronLeft size={18} aria-hidden />
      </button>
      {numbersArray.slice(sliceStart, sliceEnd).map((number) => {
        const active = page === number;
        return (
          <button
            key={number}
            type="button"
            onClick={(e) => highlight(number, e)}
            aria-current={active ? "page" : undefined}
            aria-label={`Page ${number}`}
            className={`h-9 min-w-[2.25rem] rounded-lg px-3 text-sm font-medium transition-colors ${
              active
                ? "bg-primary text-primary-foreground shadow-sm"
                : "border bg-card text-foreground hover:bg-muted"
            }`}
          >
            {number}
          </button>
        );
      })}
      <button
        type="button"
        aria-label="Next pages"
        className="btn-icon"
        onClick={(e) => {
          if (sliceEnd <= posts && sliceStart <= posts) {
            e.stopPropagation();
            setSliceStart((prev: number) => prev + 1);
            setSliceEnd((prev: number) => prev + 1);
          }
        }}
      >
        <ChevronRight size={18} aria-hidden />
      </button>
    </nav>
  );
};
