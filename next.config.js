const apiUrl = new URL(process.env.REACT_APP_API_URL || 'http://localhost:3007');

/** @type {import('next').NextConfig} */
const nextConfig = {
	reactStrictMode: true,
	// "standalone" in the Dockerfile: a small server without the whole node_modules
	output: process.env.NEXT_OUTPUT || undefined,
	images: {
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
