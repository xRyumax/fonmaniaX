import type { NextConfig } from "next";

const extraHosts = (process.env.ALLOWED_IMAGE_HOSTS || "").split(",").map((h) => h.trim()).filter(Boolean);
const hostToPattern = (hostname: string) => ({ protocol: "https" as const, hostname, pathname: "/**" as const });

const nextConfig: NextConfig = {
  images: {
    // Permit loading remote images from Peru Smart
    remotePatterns: [
      {
        protocol: "https",
        hostname: "www.peru-smart.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "peru-smart.com",
        pathname: "/**",
      },
      // Google Shopping / gstatic thumbnails
      {
        protocol: "https",
        hostname: "encrypted-tbn0.gstatic.com",
        pathname: "/**",
      },
      ...extraHosts.map(hostToPattern),
      // Huawei images
      {
        protocol: "https",
        hostname: "img01.huaweifile.com",
        pathname: "/**",
      },
      // Celulares.com Peru images
      {
        protocol: "https",
        hostname: "pe.celulares.com",
        pathname: "/**",
      },
      // Placeholder images for development
      {
        protocol: "https",
        hostname: "via.placeholder.com",
        pathname: "/**",
      },
      // Unsplash images
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      // Claro Peru CDN (Vtex)
      {
        protocol: "https",
        hostname: "claroperupoc.vteximg.com.br",
        pathname: "/**",
      }
    ],
  },
};

export default nextConfig;
