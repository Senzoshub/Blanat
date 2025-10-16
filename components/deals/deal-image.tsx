import Image from "next/image";
import { Package } from "lucide-react";

type DealImageProps = {
  src?: string | null;
  alt: string;
  fallbackSrc?: string | null;
  className?: string;
  width?: number;
  height?: number;
  priority?: boolean;
  sizes?: string;
};

/**
 * Optimized deal image component using Next.js Image
 * Supports Supabase Storage URLs and fallback images
 */
export function DealImage({
  src,
  alt,
  fallbackSrc,
  className = "",
  width = 400,
  height = 300,
  priority = false,
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw",
}: DealImageProps) {
  const imageSrc = src || fallbackSrc;

  // No image available - show placeholder
  if (!imageSrc) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-brand-blue to-brand-teal ${className}`}
        style={{ width, height }}
      >
        <Package className="w-16 h-16 text-white/30" />
      </div>
    );
  }

  return (
    <Image
      src={imageSrc}
      alt={alt}
      width={width}
      height={height}
      className={className}
      priority={priority}
      sizes={sizes}
      quality={85}
      placeholder="blur"
      blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAIAAoDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWEREiMxUf/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R//2Q=="
      onError={(e) => {
        // Fallback on error
        if (fallbackSrc && e.currentTarget.src !== fallbackSrc) {
          e.currentTarget.src = fallbackSrc;
        }
      }}
    />
  );
}

/**
 * Deal thumbnail image (smaller, for cards)
 */
export function DealThumbnail({
  src,
  alt,
  fallbackSrc,
  className = "",
}: Omit<DealImageProps, "width" | "height" | "sizes">) {
  return (
    <DealImage
      src={src}
      alt={alt}
      fallbackSrc={fallbackSrc}
      className={className}
      width={300}
      height={225}
      sizes="(max-width: 768px) 100vw, 300px"
    />
  );
}

/**
 * Deal hero image (larger, for detail page)
 */
export function DealHeroImage({
  src,
  alt,
  fallbackSrc,
  className = "",
  priority = true,
}: Omit<DealImageProps, "width" | "height" | "sizes"> & { priority?: boolean }) {
  return (
    <DealImage
      src={src}
      alt={alt}
      fallbackSrc={fallbackSrc}
      className={className}
      width={800}
      height={600}
      priority={priority}
      sizes="(max-width: 768px) 100vw, 800px"
    />
  );
}

