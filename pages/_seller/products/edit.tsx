import React from 'react';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import withSellerLayout from '../../../libs/components/layout/LayoutSeller';
import ProductEditor from '../../../libs/components/seller/products/ProductEditor';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const SellerProductEdit: NextPage = () => {
	const router = useRouter();
	const productId = router.query.id as string;

	if (!productId) return null;
	return <ProductEditor productId={productId} />;
};

export default withSellerLayout(SellerProductEdit);
