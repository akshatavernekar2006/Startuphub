
/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: [
    "@langchain/core",
    "@langchain/google-genai",
    "langsmith",
    "ws"
  ]
};

export default nextConfig;