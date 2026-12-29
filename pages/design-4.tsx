import React from 'react';
import { NextPage } from 'next';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import withLayoutDesign from '../libs/components/layout/LayoutDesign';
import useDesignProducts from '../libs/components/designs/common/useDesignProducts';
import Cover from '../libs/components/designs/editorial/Cover';
import SpeakerStory from '../libs/components/designs/editorial/SpeakerStory';
import CoffeeStory from '../libs/components/designs/editorial/CoffeeStory';
import WatchStory, { watchSkus } from '../libs/components/designs/editorial/WatchStory';
import Letters from '../libs/components/designs/editorial/Letters';
import BackPage from '../libs/components/designs/editorial/BackPage';
import { editorialFonts } from '../libs/fonts/designs/editorial';
import styles from '../scss/designs/editorial.module.scss';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common', 'designs'])),
	},
});

const skuList = ['AB-SPK-RETRO', 'AC-ESPRESSO-58', 'AC-KETTLE-GOOSE', ...watchSkus];

/** DESIGN 4, EDITORIAL: a magazine you can shop, page over page **/
const EditorialHome: NextPage = () => {
	const shop = useDesignProducts(skuList);
	return (
		<>
			<Cover />
			<SpeakerStory {...shop} />
			<CoffeeStory {...shop} />
			<WatchStory {...shop} />
			<Letters />
			<BackPage />
		</>
	);
};

export default withLayoutDesign(EditorialHome, { number: 4, className: styles.page, fonts: editorialFonts });
