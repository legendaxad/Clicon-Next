import React from 'react';
import { NextPage } from 'next';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import withLayoutDesign from '../libs/components/layout/LayoutDesign';
import useDesignProducts from '../libs/components/designs/common/useDesignProducts';
import { LoadFailed } from '../libs/components/designs/common/ShopParts';
import Ring, { rings } from '../libs/components/designs/futuristic/Ring';
import Capsules from '../libs/components/designs/futuristic/Capsules';
import Xray from '../libs/components/designs/futuristic/Xray';
import Stream from '../libs/components/designs/futuristic/Stream';
import Orb from '../libs/components/designs/futuristic/Orb';
import { futuristicFonts } from '../libs/fonts/designs/futuristic';
import styles from '../scss/designs/futuristic.module.scss';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common', 'designs'])),
	},
});

const skuList = rings.flatMap((ele) => ele.skus);

/** DESIGN 3, FUTURISTIC COMMERCE: moving color and real 3D products to turn and take apart **/
const FuturisticHome: NextPage = () => {
	const shop = useDesignProducts(skuList);
	return (
		<>
			<Ring {...shop} />
			{shop.failed && <LoadFailed refetch={shop.refetch} className={styles.failed} />}
			<Capsules />
			<Xray {...shop} />
			<Stream />
			<Orb />
		</>
	);
};

export default withLayoutDesign(FuturisticHome, { number: 3, className: styles.page, fonts: futuristicFonts });
