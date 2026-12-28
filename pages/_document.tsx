import { DocumentProps, Html, Head, Main, NextScript } from 'next/document';
import { MOBILE_MAX_WIDTH } from '../libs/config';
import { phoneAgent } from '../libs/hooks/useDeviceDetect';

/** our folder for Korean is called kr, browsers and screen readers know the language as ko **/
const languages: { [locale: string]: string } = { en: 'en', kr: 'ko', ru: 'ru' };

export default function Document({ locale }: DocumentProps) {
	return (
		<Html lang={languages[locale ?? 'en'] ?? 'en'}>
			<Head>
				<meta name="robots" content="index,follow" />
				{/* every page asks the API for its products right away, so the connection is opened early */}
				<link rel="preconnect" href={process.env.REACT_APP_API_URL} crossOrigin="anonymous" />
				<link rel="preconnect" href={process.env.REACT_APP_API_URL} />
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
				{/* phones and small windows get the mobile styles before the first paint (same rule as useDeviceDetect) */}
				<script
					dangerouslySetInnerHTML={{
						__html: `try{var w=document.getElementById('pc-wrap');if(w&&!w.classList.contains('panel')&&(${phoneAgent}.test(navigator.userAgent)||matchMedia('(max-width:${MOBILE_MAX_WIDTH}px)').matches))w.id='mobile-wrap'}catch(e){}`,
					}}
				/>
				<NextScript />
			</body>
		</Html>
	);
}
