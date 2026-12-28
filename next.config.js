const apiUrl = new URL(process.env.REACT_APP_API_URL || 'http://localhost:3007');

/** sent with every page: no framing by other sites, no guessing of file types, no device access **/
const securityHeaders = [
	{ key: 'X-Content-Type-Options', value: 'nosniff' },
	{ key: 'X-Frame-Options', value: 'SAMEORIGIN' },
	{ key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
	{ key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
	{
		key: 'Content-Security-Policy',
		value: "base-uri 'self'; object-src 'none'; frame-ancestors 'self'; form-action 'self'",
	},
];

/** @type {import('next').NextConfig} */
const nextConfig = {
	reactStrictMode: true,
	poweredByHeader: false,
	// "standalone" in the Dockerfile: a small server without the whole node_modules
	output: process.env.NEXT_OUTPUT || undefined,
	headers: async () => [{ source: '/:path*', headers: securityHeaders }],
	images: {
		// uploaded pictures get a new name each time, so a resized copy can be kept for a month
		minimumCacheTTL: 2678400,
		// clicon-api answers on a local address on both the server (host-gateway) and a developer's computer.
		// Next.js 16 refuses those by default; remotePatterns still only allows this one API.
		dangerouslyAllowLocalIP: true,
		remotePatterns: [
			{
				protocol: apiUrl.protocol.replace(':', ''),
				hostname: apiUrl.hostname,
				port: apiUrl.port,
				pathname: '/uploads/**',
			},
		],
	},
	env: {
		REACT_APP_API_URL: process.env.REACT_APP_API_URL,
		REACT_APP_API_GRAPHQL_URL: process.env.REACT_APP_API_GRAPHQL_URL,
		REACT_APP_API_WS: process.env.REACT_APP_API_WS,
	},
};

const { i18n } = require('./next-i18next.config');
nextConfig.i18n = i18n;

module.exports = nextConfig;
