import React from 'react';
import { useTranslation } from 'next-i18next/pages';
import { Dialog, IconButton, Stack } from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { Product } from '../../types/product/product';
import { T } from '../../types/common';
import { productModels } from '../../content';
import ProductGallery from './ProductGallery';
import ProductInfo from './ProductInfo';

interface QuickViewProps {
	product: Product | null;
	onClose: () => void;
	likeProductHandler?: (user: T, id: string) => void;
}

/** look at a product and buy it without leaving the list **/
const QuickView = ({ product, onClose, likeProductHandler }: QuickViewProps) => {
	const { t } = useTranslation('common');
	return (
		<Dialog open={!!product} onClose={onClose} maxWidth={false} className={'quick-view'}>
			{product && (
				<Stack className={'quick-view-body'}>
					<IconButton className={'close'} onClick={onClose} aria-label={t('Close') as string}>
						<CloseRoundedIcon />
					</IconButton>
					<ProductGallery
						images={product.productImages}
						title={product.productTitle}
						model={productModels[product.productSku]}
					/>
					<ProductInfo product={product} likeProductHandler={likeProductHandler} short />
				</Stack>
			)}
		</Dialog>
	);
};

export default QuickView;
