import React from 'react';
import type { NextPage } from 'next';
import withSellerLayout from '../../../libs/components/layout/LayoutSeller';
import ProductEditor from '../../../libs/components/seller/products/ProductEditor';

const SellerProductCreate: NextPage = () => {
	return <ProductEditor />;
};

export default withSellerLayout(SellerProductCreate);
