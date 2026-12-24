import React from 'react';
import { Product } from '../../types/product/product';
import { ProductLabel } from '../../enums/product.enum';
import { getDiscountPercent } from '../../shop';
import { useTranslation } from 'next-i18next/pages';

const labelText: { [key: string]: string } = {
	[ProductLabel.HOT]: 'HOT',
	[ProductLabel.SALE]: 'SALE',
	[ProductLabel.BEST_DEAL]: 'BEST DEALS',
	[ProductLabel.NEW]: 'NEW',
};

/** the coloured tags on the top-left of a product image (Figma: HOT red, SALE green, BEST DEALS blue, % OFF yellow) **/
const ProductBadge = ({ product, showDiscount = true }: { product: Product; showDiscount?: boolean }) => {
	const { t } = useTranslation('common');
	const discount = getDiscountPercent(product);

	return (
		<div className={'product-badges'}>
			{product.productStock < 1 && <span className={'badge sold-out'}>{t('SOLD OUT')}</span>}
			{showDiscount && discount > 0 && (
				<span className={'badge off'}>
					{discount}
					{t('% OFF')}
				</span>
			)}
			{product.productLabel && (
				<span className={`badge ${product.productLabel.toLowerCase()}`}>{t(labelText[product.productLabel])}</span>
			)}
		</div>
	);
};

export default ProductBadge;
