import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
	return (
		<Html lang="en">
			<Head>
				<meta name="robots" content="index,follow" />
				<link rel="icon" type="image/svg+xml" href="/img/logo/favicon.svg" />

				{/* SEO */}
				<meta name="keyword" content={'clicon, ecommerce, marketplace, electronics, nestjs, nextjs, graphql'} />
				<meta
					name={'description'}
					content={
						'Clicon online eCommerce store. Buy computers, smartphones, headphones and accessories from trusted sellers.'
					}
				/>
			</Head>
			<body>
				<Main />
				<NextScript />
			</body>
		</Html>
	);
}
