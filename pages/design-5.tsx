import React, { useMemo } from 'react';
import { NextPage } from 'next';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import withLayoutDesign from '../libs/components/layout/LayoutDesign';
import useDesignProducts from '../libs/components/designs/common/useDesignProducts';
import KitTable from '../libs/components/designs/hybrid/KitTable';
import Duel, { duelSkus } from '../libs/components/designs/hybrid/Duel';
import PriceRuler, { rulerSkus } from '../libs/components/designs/hybrid/PriceRuler';
import Market from '../libs/components/designs/hybrid/Market';
import { kitWidths } from '../libs/components/designs/hybrid/kits';
import { hybridFonts } from '../libs/fonts/designs/hybrid';
import styles from '../scss/designs/hybrid.module.scss';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common', 'designs'])),
	},
});

const skuList = Array.from(new Set([...Object.keys(kitWidths), ...duelSkus, ...rulerSkus]));
const PER_REQUEST = 20; // the API takes no more SKUs at once

/** DESIGN 5, CREATIVE HYBRID: shop by situation, by duel and by budget instead of by category **/
const HybridHome: NextPage = () => {
	const first = useDesignProducts(skuList.slice(0, PER_REQUEST));
	const second = useDesignProducts(skuList.slice(PER_REQUEST, PER_REQUEST * 2));
	const third = useDesignProducts(skuList.slice(PER_REQUEST * 2));
	const products = useMemo(
		() => ({ ...first.products, ...second.products, ...third.products }),
		[first.products, second.products, third.products],
	);
	const shop = {
		products,
		loading: first.loading,
		failed: first.failed,
		refetch: () => Promise.all([first.refetch(), second.refetch(), third.refetch()]),
	};
	return (
		<>
			<KitTable {...shop} />
			<Duel {...shop} />
			<PriceRuler {...shop} />
			<Market {...shop} />
		</>
	);
};

export default withLayoutDesign(HybridHome, { number: 5, className: styles.page, fonts: hybridFonts });
