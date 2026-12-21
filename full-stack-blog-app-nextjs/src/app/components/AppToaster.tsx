"use client";
import { Toaster } from "react-hot-toast";

/** The only Toaster in the app. Mounted once in the root layout. */
export default function AppToaster() {
  return <Toaster position="top-right" />;
}
