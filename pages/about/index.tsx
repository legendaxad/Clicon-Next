import React from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { Box, Button, Stack } from '@mui/material';
import DoneAllRoundedIcon from '@mui/icons-material/DoneAllRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { aboutFeatures, teamMembers } from '../../libs/content';
import Reveal from '../../libs/components/common/Reveal';
import ProductLists from '../../libs/components/homepage/ProductLists';
import NewsletterSection from '../../libs/components/homepage/NewsletterSection';
import { useTranslation } from 'next-i18next/pages';
import AppImage from '../../libs/components/common/AppImage';
import AnimatedTitle from '../../libs/components/common/AnimatedTitle';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const initials = (name: string) =>
	name
		.split(' ')
		.map((word) => word[0])
		.join('')
		.slice(0, 2);

/** screen 23 About Us **/
const AboutUs: NextPage = () => {
	const { t } = useTranslation('common');
	return (
		<Stack className={'home-page about-page'}>
			<Stack className={'about-intro'}>
				<Stack className={'container'}>
					<Box className={'intro-text'}>
						<span className={'badge'}>{t('WHO WE ARE')}</span>
						<AnimatedTitle tag={'h1'} text={t('Clicon - largest electronics retail shop in the world.')} />
						<p>
							{t(
								'Clicon brings trusted sellers and smart shoppers together. Every store on Clicon is checked by our team before it can sell, prices are clear, and you can follow each order live from the moment you pay until it reaches your door.',
							)}
						</p>
						<ul>
							{aboutFeatures.map((feature) => (
								<li key={feature}>
									<DoneAllRoundedIcon />
									{t(feature)}
								</li>
							))}
						</ul>
					</Box>
					<AppImage
						className={'intro-image'}
						src={'/img/about/store.jpg'}
						alt={'Clicon products'}
						width={1296}
						height={1072}
						sizes={'(max-width: 1199px) 100vw, 640px'}
					/>
				</Stack>
			</Stack>

			<Reveal>
				<Stack className={'about-team'}>
					<Stack className={'container column'}>
						<AnimatedTitle text={t('Our core team member')} />
						<Box className={'team-grid'}>
							{teamMembers.map((member) => (
								<Box key={member.name} className={'team-card'}>
									<span className={'avatar'} style={{ background: member.color }}>
										{initials(member.name)}
									</span>
									<div>
										<strong>{member.name}</strong>
										<span>{t(member.role)}</span>
									</div>
								</Box>
							))}
						</Box>
					</Stack>
				</Stack>
			</Reveal>

			<Reveal>
				<Stack className={'about-banner'}>
					<Stack className={'container column'}>
						<h2>
							{t('Your trusted and')} <br /> {t('reliable retail shop')}
						</h2>
						<p>{t('Thousands of products from approved sellers, safe payment and fast delivery to your door.')}</p>
						<Link href={'/shop'}>
							<Button variant="contained" endIcon={<ArrowForwardRoundedIcon />}>
								{t('SHOP NOW')}
							</Button>
						</Link>
					</Stack>
				</Stack>
			</Reveal>

			<Reveal>
				<ProductLists />
			</Reveal>
			<Reveal>
				<NewsletterSection />
			</Reveal>
		</Stack>
	);
};

export default withLayoutBasic(AboutUs);
