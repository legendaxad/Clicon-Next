import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Box, Button, Stack } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import CreditCardOutlinedIcon from '@mui/icons-material/CreditCardOutlined';
import HeadsetMicOutlinedIcon from '@mui/icons-material/HeadsetMicOutlined';
import { useMoney } from '../common/PriceTag';
import { useTranslation } from 'next-i18next/pages';
import AppImage from '../common/AppImage';
import AnimatedTitle from '../common/AnimatedTitle';
import { can3d, whenIdle } from '../../motion';
import type { ModelName } from '../../three/models';

// three.js is big, so it stays out of the page's own code and only loads when the scene is shown
const BannerScene = dynamic(() => import('./BannerScene'), { ssr: false });

const features = [
	{ icon: <LocalShippingOutlinedIcon />, title: 'FASTED DELIVERY', text: 'Delivery in 24/H' },
	{ icon: <EmojiEventsOutlinedIcon />, title: '24 HOURS RETURN', text: '100% money-back guarantee' },
	{ icon: <CreditCardOutlinedIcon />, title: 'SECURE PAYMENT', text: 'Your money is safe' },
	{ icon: <HeadsetMicOutlinedIcon />, title: 'SUPPORT 24/7', text: 'Live contact/message' },
];

const slides: {
	eyebrow: string;
	title: string;
	text: string;
	image: string;
	imageSize: [number, number];
	model: ModelName;
	price: number;
	link: string;
}[] = [
	{
		eyebrow: 'THE BEST PLACE TO PLAY',
		title: 'Xbox Consoles',
		text: 'Save up to 50% on select Xbox games. Get 3 months of PC Game Pass for $2 USD.',
		image: '/img/banner/xbox.png',
		imageSize: [225, 280],
		model: 'xbox',
		price: 299,
		link: '/shop?text=xbox',
	},
	{
		eyebrow: 'PLAY HAS NO LIMITS',
		title: 'PlayStation 5',
		text: 'Lightning fast loading, haptic feedback and 4K gaming with the DualSense controller.',
		image: '/img/banner/ps5.jpg',
		imageSize: [480, 480],
		model: 'playstation',
		price: 599,
		link: '/shop?text=playstation',
	},
	{
		eyebrow: 'SEE THE WORLD FROM ABOVE',
		title: 'DJI Camera Drones',
		text: '4K video, 3-axis gimbal and up to 30 minutes of flight. Free shipping this week.',
		image: '/img/banner/drone.jpg',
		imageSize: [480, 480],
		model: 'drone',
		price: 499,
		link: '/shop?text=drone',
	},
];
const SLIDE_TIME = 6000;

/** screen 01 header widgets: main slider, two small promos and the feature strip **/
const HomeBanner = () => {
	const { t } = useTranslation('common');
	const money = useMoney();
	const [active, setActive] = useState<number>(0);
	const [paused, setPaused] = useState<boolean>(false);
	const [sceneOn, setSceneOn] = useState<boolean>(false);
	const [sceneReady, setSceneReady] = useState<boolean>(false);

	/** LIFECYCLES **/
	useEffect(() => {
		if (paused) return;
		const timer = setTimeout(() => setActive((active + 1) % slides.length), SLIDE_TIME);
		return () => clearTimeout(timer);
	}, [active, paused]);

	useEffect(() => {
		// the photos show first, the 3D products replace them once the page has finished its own work
		if (!can3d()) return;
		return whenIdle(() => setSceneOn(true));
	}, []);

	return (
		<Stack className={'home-banner'}>
			<Stack className={'container'}>
				<Stack className={'widgets'}>
					<Box
						className={`main-widget ${sceneReady ? 'has-scene' : ''}`}
						onMouseEnter={() => setPaused(true)}
						onMouseLeave={() => setPaused(false)}
					>
						{sceneOn && <BannerScene model={slides[active].model} onReady={setSceneReady} />}
						{slides.map((slide, index) => (
							<Box key={slide.title} className={`slide ${index === active ? 'active' : ''}`}>
								<Box className={'content'}>
									<span className={'eyebrow'}>{t(slide.eyebrow)}</span>
									<AnimatedTitle text={t(slide.title)} by={'letter'} play={index === active} />
									<p>{t(slide.text)}</p>
									<Link href={slide.link}>
										<Button variant="contained" endIcon={<ArrowForwardRoundedIcon />}>
											{t('SHOP NOW')}
										</Button>
									</Link>
								</Box>
								<AppImage
									src={slide.image}
									alt={slide.title}
									width={slide.imageSize[0]}
									height={slide.imageSize[1]}
									sizes={'(max-width: 1199px) 50vw, 400px'}
									priority={index === 0}
									className={'slide-image'}
								/>
								<span className={'price-circle'}>{money(slide.price)}</span>
							</Box>
						))}
						<Box className={'dots'}>
							{slides.map((slide, index) => (
								<span
									key={slide.title}
									className={index === active ? 'active' : ''}
									onClick={() => setActive(index)}
									aria-label={`Show ${slide.title}`}
								/>
							))}
						</Box>
						<span key={`${active}-${paused}`} className={`slide-timer ${paused ? 'paused' : ''}`} />
					</Box>
					<Stack className={'small-widgets'}>
						<Box className={'small-widget dark'}>
							<Box className={'content'}>
								<span className={'eyebrow'}>{t('SUMMER SALES')}</span>
								<h3>{t('New Google Pixel 6 Pro')}</h3>
								<Link href={'/shop?text=pixel'}>
									<Button variant="contained" endIcon={<ArrowForwardRoundedIcon />}>
										{t('SHOP NOW')}
									</Button>
								</Link>
							</Box>
							<AppImage src="/img/banner/pixel.png" alt="Google Pixel 6 Pro" width={146} height={166} />
							<span className={'off-tag'}>{t('29% OFF')}</span>
						</Box>
						<Box className={'small-widget light'}>
							<AppImage src="/img/banner/earbuds.png" alt="Xiaomi FlipBuds Pro" width={110} height={120} />
							<Box className={'content'}>
								<h3>{t('Xiaomi FlipBuds Pro')}</h3>
								<span className={'price'}>
									{money(299)} {t('USD')}
								</span>
								<Link href={'/shop?text=flipbuds'}>
									<Button variant="contained" endIcon={<ArrowForwardRoundedIcon />}>
										{t('SHOP NOW')}
									</Button>
								</Link>
							</Box>
						</Box>
					</Stack>
				</Stack>
				<Stack className={'features'}>
					{features.map((feature) => (
						<Box key={feature.title} className={'feature'}>
							{feature.icon}
							<Box>
								<strong>{t(feature.title)}</strong>
								<span>{t(feature.text)}</span>
							</Box>
						</Box>
					))}
				</Stack>
			</Stack>
		</Stack>
	);
};

export default HomeBanner;
