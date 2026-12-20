import React from "react";

import { CldUploadWidget } from "next-cloudinary";
import Image from "next/image";
import { useCallback } from "react";
import { ImagePlus } from "lucide-react";

declare global {
  var cloudinary: any;
}

interface ImageUploadProps {
  onChange: (value: string) => void;
  value: string;
}

const ImageUpload: React.FC<ImageUploadProps> = ({ onChange, value }) => {
  const handleUpload = useCallback(
    (result: any) => {
      onChange(result.info.secure_url);
    },
    [onChange]
  );

  return (
    <CldUploadWidget
      onUpload={handleUpload}
      uploadPreset="larbdvou"
      options={{
        maxFiles: 1,
      }}
    >
      {({ open }) => {
        return (
          <button
            type="button"
            onClick={() => open?.()}
            aria-label={value ? "Replace cover image" : "Upload cover image"}
            className="group relative mb-3 flex h-40 w-full flex-col items-center justify-center gap-1 overflow-hidden rounded-xl border-2 border-dashed border-input bg-muted/60 text-sm text-muted-foreground transition hover:border-primary hover:bg-accent hover:text-accent-foreground"
          >
            <ImagePlus aria-hidden size={22} />
            <span className="font-medium">
              {value ? "Replace cover image" : "Upload cover image"}
            </span>

            {value && (
              <div className="absolute inset-0 h-full w-full">
                <Image
                  alt="Cover image preview"
                  fill
                  sizes="(max-width: 768px) 100vw, 640px"
                  style={{ objectFit: "cover" }}
                  src={value}
                />
                <span className="absolute inset-0 flex items-center justify-center bg-zinc-950/0 text-sm font-medium text-white opacity-0 transition group-hover:bg-zinc-950/50 group-hover:opacity-100">
                  Replace image
                </span>
              </div>
            )}
          </button>
        );
      }}
    </CldUploadWidget>
  );
};

export default ImageUpload;
