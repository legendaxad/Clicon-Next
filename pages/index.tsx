import React, { useState } from 'react';
import { NextPage } from 'next';
import { Box, Stack } from '@mui/material';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import withLayoutMain from '../libs/components/layout/LayoutHome';
import Hero from '../libs/components/homepage/Hero';
import SideTiles from '../libs/components/homepage/SideTiles';
import Perks from '../libs/components/homepage/Perks';
import Categories from '../libs/components/homepage/Categories';
import TabbedProducts, { ProductTab } from '../libs/components/homepage/TabbedProducts';
import BestDeals from '../libs/components/homepage/BestDeals';
import Banners from '../libs/components/homepage/Banners';
import Reveal from '../libs/components/common/Reveal';
import NewsletterSection from '../libs/components/homepage/NewsletterSection';
import LatestReviews from '../libs/components/homepage/LatestReviews';
import LatestNews from '../libs/components/homepage/LatestNews';
import NewsletterPopup from '../libs/components/common/NewsletterPopup';
import QuickView from '../libs/components/product/QuickView';
import { Product } from '../libs/types/product/product';
import useLikeProduct from '../libs/hooks/useLikeProduct';
import { useTranslation } from 'next-i18next/pages';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const shelfTabs: ProductTab[] = [
	{ label: 'Trending', link: '/shop', sort: 'productRank' },
	{ label: 'Best sellers', link: '/shop?sort=bestselling', sort: 'productSold' },
	{ label: 'New arrivals', link: '/shop?sort=newest', sort: 'createdAt' },
	{ label: 'Top rated', link: '/shop?sort=rating', sort: 'productRating' },
];

const deskTabs: ProductTab[] = [
	{ label: 'Accessories', link: '/shop', categorySlug: 'computer-accessories' },
	{ label: 'Laptops', link: '/shop', categorySlug: 'computer-laptop' },
	{ label: 'Headphones', link: '/shop', categorySlug: 'headphone' },
];

/** home page: a first screen of three tiles, deals, categories, two shelves of products, reviews and stories **/
const Home: NextPage = () => {
	const { t } = useTranslation('common');
	const [quickView, setQuickView] = useState<Product | null>(null);
	const likeProductHandler = useLikeProduct(async () => setQuickView(null));

	return (
		<Stack className={'home-page'}>
			<Box className={'home-stage'} component={'section'}>
				<Box className={'container'}>
					<Hero />
					<SideTiles />
				</Box>
				<Perks />
			</Box>
			<Reveal hold={560}>
				<BestDeals />
			</Reveal>
			<Reveal>
				<Categories />
			</Reveal>
			<Reveal>
				<TabbedProducts title={t('Right now at Clicon')} tabs={shelfTabs} quickViewHandler={setQuickView} />
			</Reveal>
			<Reveal hold={440}>
				<Banners />
			</Reveal>
			<Reveal hold={620}>
				<TabbedProducts title={t('For your desk')} tabs={deskTabs} count={4} quickViewHandler={setQuickView} />
			</Reveal>
			<Reveal hold={360}>
				<LatestReviews />
			</Reveal>
			<Reveal hold={420}>
				<LatestNews />
			</Reveal>
			<NewsletterSection />
			<NewsletterPopup />
			<QuickView product={quickView} onClose={() => setQuickView(null)} likeProductHandler={likeProductHandler} />
		</Stack>
	);
};

export default withLayoutMain(Home);
