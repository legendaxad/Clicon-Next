import { DocumentProps, Html, Head, Main, NextScript } from 'next/document';

/** our folder for Korean is called kr, browsers and screen readers know the language as ko **/
const languages: { [locale: string]: string } = { en: 'en', kr: 'ko', ru: 'ru' };

export default function Document({ locale }: DocumentProps) {
	return (
		<Html lang={languages[locale ?? 'en'] ?? 'en'}>
			<Head>
				<meta name="robots" content="index,follow" />
				<link rel="icon" type="image/svg+xml" href="/img/logo/favicon.svg" />

				{/* SEO */}
				<meta name="keywords" content={'clicon, electronics, phones, laptops, headphones, gaming, smart home'} />
				<meta
					name={'description'}
					content={
						'Phones, laptops, audio, gaming and home electronics from approved sellers. Clear prices, live order tracking and free standard shipping from $100.'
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
