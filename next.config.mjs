const isGithubPages = process.env.GITHUB_PAGES === 'true';

/** @type {import('next').NextConfig} */
const nextConfig = {
    transpilePackages: ['three'],
    ...(isGithubPages
        ? {
              output: 'export',
              basePath: '/Love_u_bella',
              assetPrefix: '/Love_u_bella/',
              trailingSlash: true,
              images: {
                  unoptimized: true,
              },
          }
        : {}),
};

export default nextConfig;
