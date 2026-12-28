import React, { useState } from 'react';
import { NextPage } from 'next';
import { Stack } from '@mui/material';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import withLayoutMain from '../libs/components/layout/LayoutHome';
import Hero from '../libs/components/homepage/Hero';
import Categories from '../libs/components/homepage/Categories';
import TabbedProducts, { ProductTab } from '../libs/components/homepage/TabbedProducts';
import BestDeals from '../libs/components/homepage/BestDeals';
import GamingShowcase from '../libs/components/homepage/GamingShowcase';
import AskSection from '../libs/components/homepage/AskSection';
import BrandWall from '../libs/components/homepage/BrandWall';
import LatestReviews from '../libs/components/homepage/LatestReviews';
import Reveal from '../libs/components/common/Reveal';
import RecommendedProducts from '../libs/components/product/RecommendedProducts';
import NewsletterSection from '../libs/components/homepage/NewsletterSection';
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

const discoverTabs: ProductTab[] = [
	{ label: 'Trending', link: '/shop', sort: 'productRank' },
	{ label: 'Best sellers', link: '/shop?sort=bestselling', sort: 'productSold' },
	{ label: 'New arrivals', link: '/shop?sort=newest', sort: 'createdAt' },
	{ label: 'Top rated', link: '/shop?sort=rating', sort: 'productRating' },
];

const phoneTabs: ProductTab[] = [
	{ label: 'Phones', link: '/shop', categorySlug: 'smartphone' },
	{ label: 'Audio', link: '/shop', categorySlug: 'headphone' },
	{ label: 'Accessories', link: '/shop?tag=Charger', search: { tagList: ['Charger', 'Keyboard', 'Mouse', 'Earbuds'] } },
];

/** home page: a dark opening, light shelves, one dark showcase in the middle **/
const Home: NextPage = () => {
	const { t } = useTranslation('common');
	const [quickView, setQuickView] = useState<Product | null>(null);
	const likeProductHandler = useLikeProduct(async () => setQuickView(null));

	return (
		<Stack className={'home-page'}>
			<Hero />
			<Reveal>
				<Categories />
			</Reveal>
			<Reveal>
				<TabbedProducts
					id={'discover'}
					title={t('Right now at Clicon')}
					tabs={discoverTabs}
					quickViewHandler={setQuickView}
				/>
			</Reveal>
			<Reveal hold={560}>
				<BestDeals />
			</Reveal>
			<Reveal hold={760}>
				<GamingShowcase />
			</Reveal>
			<Reveal hold={620}>
				<TabbedProducts
					title={t('Phones and what goes with them')}
					tabs={phoneTabs}
					count={4}
					quickViewHandler={setQuickView}
				/>
			</Reveal>
			<AskSection />
			<RecommendedProducts title={t('Picked for you')} onlyPersonal quickViewHandler={setQuickView} />
			<Reveal hold={420}>
				<BrandWall />
			</Reveal>
			<Reveal hold={480}>
				<LatestReviews />
			</Reveal>
			<Reveal hold={620}>
				<LatestNews />
			</Reveal>
			<NewsletterSection />
			<NewsletterPopup />
			<QuickView product={quickView} onClose={() => setQuickView(null)} likeProductHandler={likeProductHandler} />
		</Stack>
	);
};

export default withLayoutMain(Home);
