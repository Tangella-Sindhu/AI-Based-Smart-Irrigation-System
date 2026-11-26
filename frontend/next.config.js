const withSerwistInit = require("@serwist/next").default;

const isDev = process.env.NODE_ENV !== "production";

const withSerwist = withSerwistInit({
  swSrc: "src/sw.ts",
  swDest: "public/sw.js",
  disable: isDev,
});

const nextConfig = {
  reactStrictMode: true,
};

module.exports = withSerwist(nextConfig);