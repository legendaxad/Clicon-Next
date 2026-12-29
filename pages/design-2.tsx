import React from 'react';
import { NextPage } from 'next';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import withLayoutDesign from '../libs/components/layout/LayoutDesign';
import useDesignProducts from '../libs/components/designs/common/useDesignProducts';
import Finder, { categoryFaces } from '../libs/components/designs/minimal/Finder';
import Shelf from '../libs/components/designs/minimal/Shelf';
import AtHome, { homePhotos } from '../libs/components/designs/minimal/AtHome';
import Answers from '../libs/components/designs/minimal/Answers';
import { minimalFonts } from '../libs/fonts/designs/minimal';
import styles from '../scss/designs/minimal.module.scss';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common', 'designs'])),
	},
});

const skuList = [...Object.values(categoryFaces), ...homePhotos.map((ele) => ele.sku)];

/** DESIGN 2, MINIMAL MODERN: white space, one typeface, the whole store in one list **/
const MinimalHome: NextPage = () => {
	const shop = useDesignProducts(skuList);
	return (
		<>
			<Finder {...shop} />
			<Shelf />
			<AtHome {...shop} />
			<Answers />
		</>
	);
};

export default withLayoutDesign(MinimalHome, { number: 2, className: styles.page, fonts: minimalFonts });
