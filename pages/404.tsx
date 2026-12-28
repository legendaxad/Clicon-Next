import React from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Box, Button, Stack } from '@mui/material';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import withLayoutBasic from '../libs/components/layout/LayoutBasic';
import { useTranslation } from 'next-i18next/pages';
import AppImage from '../libs/components/common/AppImage';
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
				<AppImage
					src={'/img/hero/controller-open.webp'}
					alt={''}
					width={1200}
					height={1200}
					sizes={'(max-width: 1199px) 80vw, 460px'}
					priority
				/>
				<AnimatedTitle tag={'h1'} text={t('This page came apart')} />
				<p>
					{t('The link is old or the page has moved. Search for what you need, or start again from the home page.')}
				</p>
				<Box className={'actions'}>
					<Link href={'/'}>
						<Button variant="contained">{t('Go to the home page')}</Button>
					</Link>
					<Button variant="outlined" onClick={() => router.back()}>
						{t('Go back')}
					</Button>
				</Box>
			</Stack>
		</Stack>
	);
};

export default withLayoutBasic(NotFound);
