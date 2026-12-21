import React from 'react';
import { useRouter } from 'next/router';
import {
	Avatar,
	Box,
	Chip,
	IconButton,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TableRow,
	Tooltip,
} from '@mui/material';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import PauseCircleOutlineRoundedIcon from '@mui/icons-material/PauseCircleOutlineRounded';
import PlayCircleOutlineRoundedIcon from '@mui/icons-material/PlayCircleOutlineRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import { Product } from '../../../types/product/product';
import { ProductStatus } from '../../../enums/product.enum';
import { getImageUrl } from '../../../utils';
import { formatMoney } from '../../common/PriceTag';

const statusColor: Record<string, 'success' | 'warning' | 'error' | 'default'> = {
	ACTIVE: 'success',
	PAUSE: 'warning',
	BLOCK: 'error',
	DELETE: 'default',
};
const usd = { currencyCode: 'USD', currencySymbol: '$', currencyRate: 1 };

interface SellerProductListProps {
	products: Product[];
	updateProductHandler: (productId: string, productStatus: ProductStatus) => void;
}

export const SellerProductList = ({ products, updateProductHandler }: SellerProductListProps) => {
	const router = useRouter();

	return (
		<TableContainer className={'panel-table'}>
			<Table>
				<TableHead>
					<TableRow>
						<TableCell>Product</TableCell>
						<TableCell>Category</TableCell>
						<TableCell>Price</TableCell>
						<TableCell>Stock</TableCell>
						<TableCell>Sold</TableCell>
						<TableCell>Views / Likes</TableCell>
						<TableCell>Status</TableCell>
						<TableCell align="right">Actions</TableCell>
					</TableRow>
				</TableHead>
				<TableBody>
					{products.length === 0 && (
						<TableRow>
							<TableCell colSpan={8} className={'empty'}>
								No products yet. Use &quot;Add Product&quot; to list your first one.
							</TableCell>
						</TableRow>
					)}
					{products.map((product) => (
						<TableRow key={product._id} hover>
							<TableCell>
								<Box className={'member-cell'}>
									<Avatar variant="rounded" src={getImageUrl(product.productImages[0])} className={'product-thumb'} />
									<div>
										<strong className={'product-name'}>{product.productTitle}</strong>
										<span>
											SKU {product.productSku} · {product.productBrand}
										</span>
									</div>
								</Box>
							</TableCell>
							<TableCell>{product.categoryData?.categoryName ?? '-'}</TableCell>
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
									<Chip size="small" color="error" label="Out of stock" />
								) : product.productStock <= 5 ? (
									<Chip size="small" color="warning" label={`Low: ${product.productStock}`} />
								) : (
									product.productStock
								)}
							</TableCell>
							<TableCell>{product.productSold.toLocaleString('en-US')}</TableCell>
							<TableCell>
								{product.productViews.toLocaleString('en-US')} / {product.productLikes}
							</TableCell>
							<TableCell>
								<Chip
									size="small"
									label={product.productStatus}
									color={statusColor[product.productStatus]}
									variant="outlined"
								/>
							</TableCell>
							<TableCell align="right">
								<Box className={'row-actions'}>
									{product.productStatus === ProductStatus.ACTIVE && (
										<Tooltip title="View in store">
											<IconButton onClick={() => window.open(`/shop/detail?id=${product._id}`, '_blank')}>
												<OpenInNewRoundedIcon />
											</IconButton>
										</Tooltip>
									)}
									<Tooltip title="Edit">
										<IconButton onClick={() => router.push(`/_seller/products/edit?id=${product._id}`)}>
											<EditOutlinedIcon />
										</IconButton>
									</Tooltip>
									{product.productStatus === ProductStatus.ACTIVE && (
										<Tooltip title="Pause (hide from the store)">
											<IconButton onClick={() => updateProductHandler(product._id, ProductStatus.PAUSE)}>
												<PauseCircleOutlineRoundedIcon />
											</IconButton>
										</Tooltip>
									)}
									{product.productStatus === ProductStatus.PAUSE && (
										<Tooltip title="Put back on sale">
											<IconButton onClick={() => updateProductHandler(product._id, ProductStatus.ACTIVE)}>
												<PlayCircleOutlineRoundedIcon />
											</IconButton>
										</Tooltip>
									)}
									{product.productStatus !== ProductStatus.BLOCK && (
										<Tooltip title="Delete">
											<IconButton
												className={'danger'}
												onClick={() => updateProductHandler(product._id, ProductStatus.DELETE)}
											>
												<DeleteOutlineRoundedIcon />
											</IconButton>
										</Tooltip>
									)}
								</Box>
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
		</TableContainer>
	);
};
