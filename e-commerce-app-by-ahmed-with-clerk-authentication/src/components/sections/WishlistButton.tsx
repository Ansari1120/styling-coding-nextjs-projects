"use client";
import { Heart } from "lucide-react";
import { toast } from "react-hot-toast";
import { useWishlist } from "@/lib/shopperStore";

export default function WishlistButton({
  item,
  className = "",
  withLabel = false,
}: {
  item: any;
  className?: string;
  withLabel?: boolean;
}) {
  const { has, toggle } = useWishlist();
  const saved = has(String(item.id));
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? `Remove ${item.name} from wishlist` : `Save ${item.name} to wishlist`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const added = toggle(item);
        toast.success(added ? "Saved to wishlist" : "Removed from wishlist", { id: `wl-${item.id}` });
      }}
      className={`inline-flex items-center justify-center gap-2 rounded-full bg-white/90 text-gray-900 shadow transition hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 ${
        withLabel ? "px-4 py-2 text-sm font-medium" : "h-9 w-9"
      } ${className}`}
    >
      <Heart
        className={`h-5 w-5 ${saved ? "fill-[#f02d34] text-[#f02d34]" : ""}`}
        aria-hidden="true"
      />
      {withLabel && (saved ? "Saved" : "Save for later")}
    </button>
  );
}
