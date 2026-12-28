import React from 'react';
import { useTranslation } from 'next-i18next/pages';
import { Product } from '../../types/product/product';
import { ProductLabel } from '../../enums/product.enum';

const labelText: { [key: string]: string } = {
	[ProductLabel.HOT]: 'Popular',
	[ProductLabel.SALE]: 'Sale',
	[ProductLabel.BEST_DEAL]: 'Best deal',
	[ProductLabel.NEW]: 'New',
};

/** one quiet tag on the photo: the label the seller picked, or "Sold out" **/
const ProductBadge = ({ product }: { product: Product }) => {
	const { t } = useTranslation('common');
	if (product.productStock < 1) return <span className={'product-badge sold-out'}>{t('Sold out')}</span>;
	if (!product.productLabel) return null;
	return (
		<span className={`product-badge ${product.productLabel.toLowerCase()}`}>{t(labelText[product.productLabel])}</span>
	);
};

export default ProductBadge;
