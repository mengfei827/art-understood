import type { NextConfig } from "next";

/**
 * Museum sites that serve the artwork images referenced by `artworks.image_url`.
 * `next/image` refuses to optimise a remote image whose host is not listed
 * here, so a new image source needs a matching entry.
 */
const imageHosts = [
  "cenacolovinciano.org",
  "collections.louvre.fr",
  "gemarkt.com",
  "images.metmuseum.org",
  "niceartinstitute.org",
  "www.artic.edu",
  "www.belvedere.at",
  "www.datocms-assets.com",
  "www.mauritshuis.nl",
  "www.metmuseum.org",
  "www.moma.org",
  "www.nasjonalmuseet.no",
  "www.nationalgallery.org.uk",
  "www.uffizi.it",
  "iiif.micr.io",
  "day.mirrorcn.com",
  "cdn.britannica.com",
  "www.arthistoryproject.com",
  "www.dailyartmagazine.com",
  "smarthistory.org",
  "cdn.britannica.com",
];

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: imageHosts.map((hostname) => ({
      protocol: "https" as const,
      hostname,
    })),
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
