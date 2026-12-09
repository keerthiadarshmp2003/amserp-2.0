// next.config.mjs (Next.js 16 + React 19; MF 2.0 remote bundle served at /mf/remoteEntry.js)
const nextConfig = {
  env: {
    BASE_URL: process.env.BASE_URL,
    APIURL: process.env.APIURL,
    ROLE_HANDLER: process.env.ROLE_HANDLER,
    SHORT_CODE: process.env.SHORT_CODE,
    UTL: process.env.UTL,
    MAIN_CMS_URL: process.env.MAIN_CMS_URL,
  },
  async headers() {
    return [
      {
        source: '/mf/:path*',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: '*' },
          { key: 'Access-Control-Allow-Methods', value: 'GET,OPTIONS' },
          { key: 'Access-Control-Allow-Headers', value: 'Content-Type' },
        ],
      },
    ];
  },
};

export default nextConfig;
