import React from 'react';
import { NextPage } from 'next';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import withLayoutDesign from '../libs/components/layout/LayoutDesign';
import useDesignProducts from '../libs/components/designs/common/useDesignProducts';
import { LoadFailed } from '../libs/components/designs/common/ShopParts';
import Vitrine, { vitrineObjects } from '../libs/components/designs/premium/Vitrine';
import CloseUps, { closeUps } from '../libs/components/designs/premium/CloseUps';
import Finishes, { finishSkus } from '../libs/components/designs/premium/Finishes';
import Reduced from '../libs/components/designs/premium/Reduced';
import Departments from '../libs/components/designs/premium/Departments';
import { premiumFonts } from '../libs/fonts/designs/premium';
import styles from '../scss/designs/premium.module.scss';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common', 'designs'])),
	},
});

const skuList = Array.from(
	new Set([...vitrineObjects.map((ele) => ele.sku), ...closeUps.map((ele) => ele.sku), ...finishSkus]),
);

/** DESIGN 1, PREMIUM TECH: a dark showroom, one lit product at a time **/
const PremiumHome: NextPage = () => {
	const shop = useDesignProducts(skuList);
	return (
		<>
			<Vitrine {...shop} />
			{shop.failed && <LoadFailed refetch={shop.refetch} className={styles.failed} />}
			<CloseUps {...shop} />
			<Finishes {...shop} />
			<Reduced />
			<Departments />
		</>
	);
};

export default withLayoutDesign(PremiumHome, { number: 1, className: styles.page, fonts: premiumFonts });
