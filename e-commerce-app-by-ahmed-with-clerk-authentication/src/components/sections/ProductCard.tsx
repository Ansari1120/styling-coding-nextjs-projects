"use client";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import AddToCart from "./AddToCart";
import WishlistButton from "./WishlistButton";
import StockBadge from "./StockBadge";
import { money } from "@/lib/shop";

const ProductCard = (props: {
  sourcePic: any;
  ProductName: string;
  Price: number;
  SalePrice?: number | null;
  type?: string;
  width?: number;
  height?: number;
  item: any;
  priority?: boolean;
}) => {
  const { sourcePic, ProductName, Price, SalePrice, type, item, priority } = props;
  const onSale =
    typeof SalePrice === "number" && SalePrice > 0 && SalePrice < Price;
  const pct = onSale ? Math.round(((Price - (SalePrice as number)) / Price) * 100) : 0;
  const href = `/allProducts/${item?.id}`;

  return (
    <article className="group relative flex h-full flex-col">
      <Link
        href={href}
        className="relative block aspect-[4/5] overflow-hidden rounded-xl bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2"
      >
        {sourcePic && (
          <Image
            src={sourcePic}
            alt={ProductName}
            fill
            priority={priority}
            sizes="(min-width:1024px) 25vw, (min-width:640px) 33vw, 50vw"
            className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
          />
        )}
        {onSale && (
          <span className="absolute left-3 top-3 rounded-full bg-[#f02d34] px-2.5 py-1 text-xs font-bold text-white">
            -{pct}%
          </span>
        )}
        <StockBadge product={item ?? {}} className="absolute bottom-3 left-3" />
      </Link>
      <WishlistButton item={item} className="absolute right-3 top-3" />
      <div className="mt-3 flex flex-1 flex-col">
        <Link
          href={href}
          className="line-clamp-1 font-semibold text-gray-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
        >
          {ProductName}
        </Link>
        {type && (
          <p className="text-sm capitalize text-gray-500">{type}</p>
        )}
        <p className="mt-1 text-base font-bold text-gray-900">
          {onSale ? (
            <>
              {money(SalePrice as number)}{" "}
              <span className="ml-1 text-sm font-medium text-gray-400 line-through">
                {money(Price)}
              </span>
            </>
          ) : (
            <>{money(Price)}</>
          )}
        </p>
        <div className="mt-auto">
          <AddToCart item={item} variant="card" />
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
