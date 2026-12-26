import React from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Box, Button, Stack } from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import withLayoutBasic from '../libs/components/layout/LayoutBasic';
import { useTranslation } from 'next-i18next/pages';
import AnimatedTitle from '../libs/components/common/AnimatedTitle';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale ?? 'en', ['common'])),
	},
});

/** screen 22 404 Error Page **/
const NotFound: NextPage = () => {
	const { t } = useTranslation('common');
	const router = useRouter();

	return (
		<Stack className={'not-found-page'}>
			<Stack className={'container column'}>
				<Box className={'robot-art'} aria-hidden>
					<svg viewBox="0 0 500 340" xmlns="http://www.w3.org/2000/svg">
						<ellipse cx="250" cy="318" rx="190" ry="12" fill="#F2F4F5" />
						<text x="40" y="250" className={'digit'}>
							4
						</text>
						<text x="340" y="250" className={'digit'}>
							4
						</text>
						<g className={'robot'}>
							<line x1="250" y1="62" x2="250" y2="36" stroke="#475156" strokeWidth="6" strokeLinecap="round" />
							<circle cx="250" cy="30" r="10" fill="#FA8232" className={'antenna'} />
							<rect x="180" y="62" width="140" height="110" rx="28" fill="#FFFFFF" stroke="#191C1F" strokeWidth="6" />
							<circle cx="222" cy="112" r="14" fill="#191C1F" />
							<path d="M268 104 l16 16 M284 104 l-16 16" stroke="#191C1F" strokeWidth="6" strokeLinecap="round" />
							<path d="M224 146 q26 -14 52 0" fill="none" stroke="#191C1F" strokeWidth="6" strokeLinecap="round" />
							<rect x="196" y="182" width="108" height="92" rx="18" fill="#FA8232" />
							<rect x="218" y="204" width="64" height="30" rx="6" fill="#FFE7D6" />
							<circle cx="234" cy="252" r="6" fill="#FFE7D6" />
							<circle cx="266" cy="252" r="6" fill="#FFE7D6" />
							<path d="M196 214 q-40 10 -46 52" fill="none" stroke="#475156" strokeWidth="8" strokeLinecap="round" />
							<path d="M304 214 q34 -4 52 -40" fill="none" stroke="#475156" strokeWidth="8" strokeLinecap="round" />
							<rect x="214" y="274" width="20" height="34" rx="6" fill="#475156" />
							<rect x="266" y="274" width="20" height="34" rx="6" fill="#475156" />
						</g>
						<g className={'bolt'}>
							<path
								d="M370 120 l10 -18 l8 10 l12 -16"
								fill="none"
								stroke="#2DA5F3"
								strokeWidth="5"
								strokeLinecap="round"
							/>
							<circle cx="120" cy="110" r="8" fill="none" stroke="#2DB224" strokeWidth="4" />
						</g>
					</svg>
				</Box>
				<AnimatedTitle tag={'h1'} text={t('404, Page not founds')} />
				<p>
					{t(
						'Something went wrong. It’s look that your requested could not be found. It’s look like the link is broken or the page is removed.',
					)}
				</p>
				<Box className={'actions'}>
					<Button variant="contained" startIcon={<ArrowBackRoundedIcon />} onClick={() => router.back()}>
						{t('GO BACK')}
					</Button>
					<Link href={'/'}>
						<Button variant="outlined" startIcon={<HomeOutlinedIcon />}>
							{t('GO TO HOME')}
						</Button>
					</Link>
				</Box>
			</Stack>
		</Stack>
	);
};

export default withLayoutBasic(NotFound);
