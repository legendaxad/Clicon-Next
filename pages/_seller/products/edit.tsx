import React from 'react';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import withSellerLayout from '../../../libs/components/layout/LayoutSeller';
import ProductEditor from '../../../libs/components/seller/products/ProductEditor';

const SellerProductEdit: NextPage = () => {
	const router = useRouter();
	const productId = router.query.id as string;

	if (!productId) return null;
	return <ProductEditor productId={productId} />;
};

export default withSellerLayout(SellerProductEdit);
