import React from 'react';
import type { NextPage } from 'next';
import withSellerLayout from '../../../libs/components/layout/LayoutSeller';
import ProductEditor from '../../../libs/components/seller/products/ProductEditor';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const SellerProductCreate: NextPage = () => {
	return <ProductEditor />;
};

export default withSellerLayout(SellerProductCreate);
