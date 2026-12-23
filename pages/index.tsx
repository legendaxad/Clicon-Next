import React, { useState } from 'react';
import { NextPage } from 'next';
import { Stack } from '@mui/material';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import withLayoutMain from '../libs/components/layout/LayoutHome';
import HomeBanner from '../libs/components/homepage/HomeBanner';
import BestDeals from '../libs/components/homepage/BestDeals';
import CategorySlider from '../libs/components/homepage/CategorySlider';
import TabbedProducts, { ProductTab } from '../libs/components/homepage/TabbedProducts';
import ProductLists from '../libs/components/homepage/ProductLists';
import { AccessoriesSide, DoubleBanner, FeaturedSide, MacbookBanner } from '../libs/components/homepage/PromoBanners';
import Reveal from '../libs/components/common/Reveal';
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

const featuredTabs: ProductTab[] = [
	{ label: 'All Product' },
	{ label: 'Smart Phone', categorySlug: 'smartphone' },
	{ label: 'Laptop', categorySlug: 'computer-laptop' },
	{ label: 'Headphone', categorySlug: 'headphone' },
	{ label: 'TV', categorySlug: 'tv-homes-appliances' },
];

const accessoriesTabs: ProductTab[] = [
	{ label: 'All Product', tag: 'Monitor,Keyboard,Webcam,Printer' },
	{ label: 'Monitor', tag: 'Monitor' },
	{ label: 'Keyboard', tag: 'Keyboard' },
	{ label: 'Webcam', tag: 'Webcam' },
	{ label: 'Printer', tag: 'Printer' },
];

/** screen 01 Homepage **/
const Home: NextPage = () => {
	const { t } = useTranslation('common');
	const [quickView, setQuickView] = useState<Product | null>(null);
	const likeProductHandler = useLikeProduct(async () => setQuickView(null));

	return (
		<Stack className={'home-page'}>
			<HomeBanner />
			<Reveal>
				<BestDeals quickViewHandler={setQuickView} />
			</Reveal>
			<Reveal>
				<CategorySlider />
			</Reveal>
			<Reveal>
				<TabbedProducts
					title={t('Featured Products')}
					tabs={featuredTabs}
					side={<FeaturedSide />}
					sidePosition={'left'}
					quickViewHandler={setQuickView}
				/>
			</Reveal>
			<Reveal>
				<DoubleBanner />
			</Reveal>
			<Reveal>
				<TabbedProducts
					title={t('Computer Accessories')}
					tabs={accessoriesTabs}
					side={<AccessoriesSide />}
					sidePosition={'right'}
					quickViewHandler={setQuickView}
				/>
			</Reveal>
			<Reveal>
				<MacbookBanner />
			</Reveal>
			<Reveal>
				<ProductLists />
			</Reveal>
			<Reveal>
				<LatestNews />
			</Reveal>
			<Reveal>
				<NewsletterSection />
			</Reveal>
			<NewsletterPopup />
			<QuickView product={quickView} onClose={() => setQuickView(null)} likeProductHandler={likeProductHandler} />
		</Stack>
	);
};

export default withLayoutMain(Home);
