"use client";

import { useState } from "react";
import Image, { type ImageProps } from "next/image";
import { cn } from "@/lib/utils";

export function FadeInImage({ className, ...props }: ImageProps) {
  const [loaded, setLoaded] = useState(false);

  return (
    <>
      <div className={cn("absolute inset-0 bg-blush-tint", loaded && "hidden")} aria-hidden="true" />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- alt is required by ImageProps and always passed through props */}
      <Image
        {...props}
        className={cn(className, "opacity-0 transition-opacity duration-300", loaded && "opacity-100")}
        onLoad={(e) => {
          setLoaded(true);
          props.onLoad?.(e);
        }}
      />
    </>
  );
}
