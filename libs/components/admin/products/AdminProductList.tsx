import React, { useState } from 'react';
import {
	Avatar,
	Box,
	Chip,
	Divider,
	IconButton,
	Menu,
	MenuItem,
	Rating,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TableRow,
} from '@mui/material';
import MoreVertRoundedIcon from '@mui/icons-material/MoreVertRounded';
import { Product } from '../../../types/product/product';
import { ProductLabel, ProductStatus } from '../../../enums/product.enum';
import { getImageUrl } from '../../../utils';
import { formatMoney } from '../../common/PriceTag';
import { LOW_STOCK_LIMIT } from '../../../config';
import { useTranslation } from 'next-i18next/pages';

export const productStatusColor: Record<string, 'success' | 'warning' | 'error' | 'default'> = {
	ACTIVE: 'success',
	PAUSE: 'warning',
	BLOCK: 'error',
	DELETE: 'default',
};
const usd = { currencyCode: 'USD', currencySymbol: '$', currencyRate: 1 };
const labels = [ProductLabel.HOT, ProductLabel.NEW, ProductLabel.BEST_DEAL, ProductLabel.SALE];

interface AdminProductListProps {
	products: Product[];
	updateProductHandler: (
		product: Product,
		input: { productStatus?: ProductStatus; productLabel?: ProductLabel },
	) => void;
	removeProductHandler: (product: Product) => void;
}

export const AdminProductList = ({ products, updateProductHandler, removeProductHandler }: AdminProductListProps) => {
	const { t } = useTranslation('common');
	const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
	const [target, setTarget] = useState<Product | null>(null);

	/** HANDLERS **/
	const openMenuHandler = (event: React.MouseEvent<HTMLElement>, product: Product) => {
		setAnchorEl(event.currentTarget);
		setTarget(product);
	};

	const closeMenuHandler = () => {
		setAnchorEl(null);
		setTarget(null);
	};

	const actionHandler = (input: { productStatus?: ProductStatus; productLabel?: ProductLabel }) => {
		if (target) updateProductHandler(target, input);
		closeMenuHandler();
	};

	return (
		<TableContainer className={'panel-table'}>
			<Table>
				<TableHead>
					<TableRow>
						<TableCell>{t('Product')}</TableCell>
						<TableCell>{t('Store')}</TableCell>
						<TableCell>{t('Price')}</TableCell>
						<TableCell>{t('Stock')}</TableCell>
						<TableCell>{t('Sold')}</TableCell>
						<TableCell>{t('Rating')}</TableCell>
						<TableCell>{t('Status')}</TableCell>
						<TableCell align="right">{t('Action')}</TableCell>
					</TableRow>
				</TableHead>
				<TableBody>
					{products.length === 0 && (
						<TableRow>
							<TableCell colSpan={8} className={'empty'}>
								{t('No products match these filters.')}
							</TableCell>
						</TableRow>
					)}
					{products.map((product) => (
						<TableRow key={product._id} hover>
							<TableCell className={'product-col'}>
								<Box className={'member-cell'}>
									<Avatar variant="rounded" src={getImageUrl(product.productImages[0])} className={'product-thumb'} />
									<div>
										<strong className={'product-name'}>{product.productTitle}</strong>
										<span>
											{t('SKU')} {product.productSku} · {product.productBrand}
											{product.productLabel ? ` · ${t(product.productLabel.replace('_', ' '))}` : ''}
										</span>
									</div>
								</Box>
							</TableCell>
							<TableCell>
								<Box className={'order-cell'}>
									<strong>{product.memberData?.memberStoreName ?? product.memberData?.memberFullName ?? '-'}</strong>
									<span>{t(product.categoryData?.categoryName ?? '-')}</span>
								</Box>
							</TableCell>
							<TableCell>
								{product.productSalePrice ? (
									<Box className={'price-cell'}>
										<strong>{formatMoney(product.productSalePrice, usd)}</strong>
										<del>{formatMoney(product.productPrice, usd)}</del>
									</Box>
								) : (
									<strong>{formatMoney(product.productPrice, usd)}</strong>
								)}
							</TableCell>
							<TableCell>
								{product.productStock < 1 ? (
									<Chip size="small" color="error" label={t('Out of stock')} />
								) : product.productStock <= LOW_STOCK_LIMIT ? (
									<Chip size="small" color="warning" label={t('Low: {{n}}', { n: product.productStock })} />
								) : (
									product.productStock
								)}
							</TableCell>
							<TableCell>{product.productSold.toLocaleString('en-US')}</TableCell>
							<TableCell>
								<Box className={'rating-cell'}>
									<Rating value={product.productRating} precision={0.5} size="small" readOnly />
									<span>({product.productReviews})</span>
								</Box>
							</TableCell>
							<TableCell>
								<Chip
									size="small"
									label={t(product.productStatus)}
									color={productStatusColor[product.productStatus]}
									variant="outlined"
								/>
							</TableCell>
							<TableCell align="right">
								<IconButton onClick={(e) => openMenuHandler(e, product)} aria-label={t('Product actions')}>
									<MoreVertRoundedIcon />
								</IconButton>
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>

			<Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={closeMenuHandler}>
				{target?.productStatus === ProductStatus.ACTIVE && (
					<MenuItem onClick={() => window.open(`/shop/detail?id=${target._id}`, '_blank')}>
						{t('View in store')}
					</MenuItem>
				)}
				{target?.productStatus !== ProductStatus.DELETE &&
					labels
						.filter((label) => label !== target?.productLabel)
						.map((label) => (
							<MenuItem key={label} onClick={() => actionHandler({ productLabel: label })}>
								{t('Label as')} {label.replace('_', ' ').toLowerCase()}
							</MenuItem>
						))}
				{target?.productStatus !== ProductStatus.DELETE && <Divider />}
				{(target?.productStatus === ProductStatus.ACTIVE || target?.productStatus === ProductStatus.PAUSE) && (
					<MenuItem className={'danger'} onClick={() => actionHandler({ productStatus: ProductStatus.BLOCK })}>
						{t('Block (hide from the store)')}
					</MenuItem>
				)}
				{target?.productStatus === ProductStatus.BLOCK && (
					<MenuItem onClick={() => actionHandler({ productStatus: ProductStatus.ACTIVE })}>{t('Unblock')}</MenuItem>
				)}
				{target?.productStatus !== ProductStatus.DELETE && (
					<MenuItem className={'danger'} onClick={() => actionHandler({ productStatus: ProductStatus.DELETE })}>
						{t('Move to trash')}
					</MenuItem>
				)}
				{target?.productStatus === ProductStatus.DELETE && (
					<MenuItem
						className={'danger'}
						onClick={() => {
							removeProductHandler(target);
							closeMenuHandler();
						}}
					>
						{t('Delete forever')}
					</MenuItem>
				)}
			</Menu>
		</TableContainer>
	);
};
