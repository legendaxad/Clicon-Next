import React from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { Button, Stack } from '@mui/material';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import withLayoutMain from '../libs/components/layout/LayoutHome';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

/** homepage sections (screen 01) are built in phase 2 with products and categories **/
const Home: NextPage = () => {
	return (
		<Stack className={'home-page'}>
			<Stack className={'container'}>
				<Stack className={'home-placeholder'}>
					<h1>Clicon is getting ready</h1>
					<p>The homepage, shop and product pages arrive in phase 2.</p>
					<Link href={'/account/join'}>
						<Button variant="contained" color="primary">
							Sign In
						</Button>
					</Link>
				</Stack>
			</Stack>
		</Stack>
	);
};

export default withLayoutMain(Home);
