"use client"

import Image, { type ImageProps } from "next/image"
import * as React from "react"

const FALLBACK_IMAGE = "/no-photo.svg"

/**
 * Product photo that copes with any address a store manager enters. next/image
 * rejects unknown hosts unless `unoptimized`, and broken links use a fallback.
 */
export function ProductImage({
  src,
  alt,
  onError,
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
      onError={(event) => {
        setFailedSrc(src)
        onError?.(event)
      }}
    />
  )
}
