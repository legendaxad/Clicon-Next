import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
	return (
		<Html lang="en">
			<Head>
				<meta name="robots" content="index,follow" />
				<link rel="icon" type="image/svg+xml" href="/img/logo/favicon.svg" />
				{/* Public Sans from the Figma design; a CSS @import is dropped once Next bundles the scss files together */}
				<link rel="preconnect" href="https://fonts.googleapis.com" />
				<link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
				<link
					rel="stylesheet"
					href="https://fonts.googleapis.com/css2?family=Public+Sans:wght@300;400;500;600;700&display=swap"
				/>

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
				{/* dark store before the first paint, so a dark choice does not flash white */}
				<script
					dangerouslySetInnerHTML={{
						__html: `try{if(localStorage.getItem('storeTheme')==='dark'&&!/\\/_(admin|seller)/.test(location.pathname))document.documentElement.classList.add('dark-store')}catch(e){}`,
					}}
				/>
				<Main />
				<NextScript />
			</body>
		</Html>
	);
}
