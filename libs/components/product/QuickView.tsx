import React from 'react';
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

/** screen 06: product quick view popup **/
const QuickView = ({ product, onClose, likeProductHandler }: QuickViewProps) => {
	return (
		<Dialog open={!!product} onClose={onClose} maxWidth={false} className={'quick-view'}>
			{product && (
				<Stack className={'quick-view-body'}>
					<IconButton className={'close'} onClick={onClose}>
						<CloseRoundedIcon />
					</IconButton>
					<ProductGallery
						images={product.productImages}
						title={product.productTitle}
						model={productModels[product.productSku]}
					/>
					<ProductInfo product={product} likeProductHandler={likeProductHandler} />
				</Stack>
			)}
		</Dialog>
	);
};

export default QuickView;
