import React from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { Box, Button, Stack } from '@mui/material';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { aboutPoints } from '../../libs/content';
import Reveal from '../../libs/components/common/Reveal';
import NewsletterSection from '../../libs/components/homepage/NewsletterSection';
import { useTranslation } from 'next-i18next/pages';
import AppImage from '../../libs/components/common/AppImage';
import AnimatedTitle from '../../libs/components/common/AnimatedTitle';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

/** screen 23 About Us **/
const AboutUs: NextPage = () => {
	const { t } = useTranslation('common');
	return (
		<Stack className={'home-page about-page'}>
			<Stack className={'about-intro'} component={'section'}>
				<Box className={'container'}>
					<Box className={'intro-text'}>
						<AnimatedTitle tag={'h1'} text={t('Good electronics, sold plainly.')} />
						<p>
							{t(
								'Clicon is one store with many sellers behind it. We pick who sells here, show what things really cost, and stay with your order until it is at your door.',
							)}
						</p>
						<Link href={'/shop'}>
							<Button variant="contained">{t('Shop all products')}</Button>
						</Link>
					</Box>
					<AppImage
						className={'intro-image'}
						src={'/img/hero/playstation.webp'}
						alt={''}
						width={1200}
						height={1200}
						sizes={'(max-width: 1199px) 90vw, 600px'}
						priority
					/>
				</Box>
			</Stack>

			<Stack className={'about-points'} component={'section'}>
				<Box className={'container'}>
					<AnimatedTitle text={t('How Clicon works')} />
					<dl>
						{aboutPoints.map((point) => (
							<Reveal key={point.title} className={'point'}>
								<dt>{t(point.title)}</dt>
								<dd>{t(point.text)}</dd>
							</Reveal>
						))}
					</dl>
				</Box>
			</Stack>

			<Stack className={'about-sell'} component={'section'}>
				<Box className={'container'}>
					<AnimatedTitle text={t('Have a store of your own?')} />
					<p>{t('Open it on Clicon. Tell us what you sell, and you can list products as soon as we approve you.')}</p>
					<Link href={'/account/join?tab=signup'}>
						<Button variant="outlined">{t('Start selling')}</Button>
					</Link>
				</Box>
			</Stack>

			<Reveal>
				<NewsletterSection />
			</Reveal>

			<Box className={'container photo-credit'} component={'p'}>
				{t('Many product photos come from Amazon Berkeley Objects, (c) Amazon.com, cropped and resized.')}{' '}
				<a href={'https://creativecommons.org/licenses/by/4.0/'} target={'_blank'} rel={'noreferrer'}>
					CC BY 4.0
				</a>
				. {t('Amazon does not sponsor or endorse this store.')}
			</Box>
		</Stack>
	);
};

export default withLayoutBasic(AboutUs);
