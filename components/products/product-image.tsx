"use client"

import Image, { type ImageProps } from "next/image"
import * as React from "react"

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80"

/**
 * Product photo that copes with any address a store manager enters. next/image
 * rejects unknown hosts unless `unoptimized`, and broken links use a fallback.
 */
export function ProductImage({
  src,
  alt,
  ...props
}: Omit<ImageProps, "src"> & { src: string }) {
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null)
  const url = src && src !== failedSrc ? src : FALLBACK_IMAGE

  return (
    <Image
      {...props}
      src={url}
      alt={alt}
      unoptimized={!url.startsWith("https://images.unsplash.com/")}
      onError={() => setFailedSrc(src)}
    />
  )
}
