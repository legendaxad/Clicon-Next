import React from 'react';
import Link from 'next/link';
import { Box, Button, Stack } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { useMoney } from '../common/PriceTag';
import { useTranslation } from 'next-i18next/pages';
import AppImage from '../common/AppImage';
import AnimatedTitle from '../common/AnimatedTitle';

export const FeaturedSide = () => {
	const { t } = useTranslation('common');
	return (
		<Box className={'promo-tall yellow'}>
			<span className={'eyebrow'}>{t('COMPUTER & ACCESSORIES')}</span>
			<AnimatedTitle tag={'h3'} text={t('32% Discount')} />
			<p>{t('For all ellectronics products')}</p>
			<span className={'offer'}>
				{t('Offers ends in:')} <strong>{t('ENDS OF CHRISTMAS')}</strong>
			</span>
			<Link href={'/shop?sale=true'}>
				<Button variant="contained" endIcon={<ArrowForwardRoundedIcon />}>
					{t('SHOP NOW')}
				</Button>
			</Link>
			<AppImage
				src="/img/banner/keyboard.jpg"
				alt="Computer and accessories"
				sizes={'(max-width: 599px) 100vw, 480px'}
			/>
		</Box>
	);
};

export const AccessoriesSide = () => {
	const { t } = useTranslation('common');
	const money = useMoney();
	return (
		<Stack className={'side-stack'}>
			<Box className={'promo-tall cream'}>
				<AppImage src="/img/banner/headphone.jpg" alt="Wireless earbuds" sizes={'(max-width: 599px) 100vw, 480px'} />
				<AnimatedTitle tag={'h3'} text={t('Xiaomi True Wireless Earbuds')} />
				<p>{t("Escape the noise, It's time to hear the magic with Xiaomi Earbuds.")}</p>
				<span className={'offer'}>
					{t('Only for:')}{' '}
					<strong>
						{money(299)} {t('USD')}
					</strong>
				</span>
				<Link href={'/shop?text=earbuds'}>
					<Button variant="contained" endIcon={<ArrowForwardRoundedIcon />}>
						{t('SHOP NOW')}
					</Button>
				</Link>
			</Box>
			<Box className={'promo-short navy'}>
				<span className={'eyebrow'}>{t('SUMMER SALES')}</span>
				<AnimatedTitle tag={'h3'} text={t('37% DISCOUNT')} />
				<p>
					{t('only for')} <strong>{t('SmartPhone')}</strong> {t('product.')}
				</p>
				<Link href={'/shop?text=phone'}>
					<Button variant="contained" endIcon={<ArrowForwardRoundedIcon />}>
						{t('SHOP NOW')}
					</Button>
				</Link>
			</Box>
		</Stack>
	);
};

export const DoubleBanner = () => {
	const { t } = useTranslation('common');
	return (
		<Stack className={'double-banner'}>
			<Stack className={'container'}>
				<Box className={'promo-wide light'}>
					<Box className={'content'}>
						<span className={'badge-blue'}>{t('INTRODUCING')}</span>
						<AnimatedTitle tag={'h3'} text={t('New Apple Homepod Mini')} />
						<p>{t('Jam-packed with innovation, HomePod mini delivers unexpectedly.')}</p>
						<Link href={'/shop?text=apple'}>
							<Button variant="contained" endIcon={<ArrowForwardRoundedIcon />}>
								{t('SHOP NOW')}
							</Button>
						</Link>
					</Box>
					<AppImage src="/img/banner/headphone.jpg" alt="Apple" sizes={'(max-width: 599px) 100vw, 480px'} />
				</Box>
				<Box className={'promo-wide dark'}>
					<Box className={'content'}>
						<span className={'badge-yellow'}>{t('INTRODUCING NEW')}</span>
						<AnimatedTitle tag={'h3'} text={t('Xiaomi Mi 11 Ultra 12GB+256GB')} />
						<p>{t('*Data provided by internal laboratories. Industry measurment.')}</p>
						<Link href={'/shop?text=phone'}>
							<Button variant="contained" endIcon={<ArrowForwardRoundedIcon />}>
								{t('SHOP NOW')}
							</Button>
						</Link>
					</Box>
					<AppImage src="/img/banner/pixel.png" alt="Smartphone" width={146} height={166} />
				</Box>
			</Stack>
		</Stack>
	);
};

export const MacbookBanner = () => {
	const { t } = useTranslation('common');
	const money = useMoney();
	return (
		<Stack className={'macbook-banner'}>
			<Stack className={'container'}>
				<Box className={'content'}>
					<span className={'badge-blue'}>{t('SAVE UP TO $200.00')}</span>
					<AnimatedTitle text={t('Macbook Pro')} />
					<p>{t('Apple M1 Max Chip. 32GB Unified Memory, 1TB SSD Storage')}</p>
					<Link href={'/shop?text=macbook'}>
						<Button variant="contained" endIcon={<ArrowForwardRoundedIcon />}>
							{t('SHOP NOW')}
						</Button>
					</Link>
				</Box>
				<Box className={'image'}>
					<span className={'price-circle'}>{money(1999)}</span>
					<AppImage src="/img/banner/macbook.jpg" alt="Macbook Pro" sizes={'(max-width: 599px) 100vw, 480px'} />
				</Box>
			</Stack>
		</Stack>
	);
};
