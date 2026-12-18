import type { Metadata } from "next";

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteUrl = process.env.SITE_URL || (host ? `https://${host}` : undefined);
export const routes = [
  "/", "/about", "/infrastructure", "/our-approach", "/industries", "/contact", "/services",
  "/data-center-deployment", "/rack-and-stack", "/gpu-server-installation", "/logistics-material-handling",
  "/structured-cabling", "/fiber-optic-cabling", "/telecom-private-networks", "/testing-certification",
  "/remote-hands-support", "/data-center-migration", "/certified-crews",
  "/ai-solutions", "/rag-chatbots", "/ai-agents-llms", "/mvp-development", "/ai-data-analytics", "/cyber-security",
  "/how-we-work", "/learning-path", "/job-roles", "/ecosystem",
];

export function pageMetadata(path: string, title: string, description: string): Metadata {
  const url = siteUrl ? new URL(path, siteUrl) : undefined;
  const images = siteUrl ? [new URL("/images/about/hero-light.webp", siteUrl)] : undefined;
  return {
    title,
    description,
    alternates: url ? { canonical: url } : undefined,
    openGraph: { title, description, url, images, type: "website", siteName: "ZenG" },
    twitter: { title, description, images, card: "summary_large_image" },
  };
}
