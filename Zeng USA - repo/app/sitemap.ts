import type { MetadataRoute } from "next";
import { routes, siteUrl } from "./site-metadata";

export default function sitemap(): MetadataRoute.Sitemap {
  return siteUrl ? routes.map((path) => ({ url: new URL(path, siteUrl).href })) : [];
}
