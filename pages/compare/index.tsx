import React from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { useQuery, useReactiveVar } from '@apollo/client';
import { Box, Button, IconButton, Stack } from '@mui/material';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded';
import CancelRoundedIcon from '@mui/icons-material/CancelRounded';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { GET_PRODUCTS_BY_IDS } from '../../apollo/user/query';
import { compareVar, userVar } from '../../apollo/store';
import { Product } from '../../libs/types/product/product';
import { ProductOptionGroup } from '../../libs/enums/product.enum';
import AppImage from '../../libs/components/common/AppImage';
import { addToCart, toggleCompare } from '../../libs/shop';
import useLikeProduct from '../../libs/hooks/useLikeProduct';
import PriceTag from '../../libs/components/common/PriceTag';
import RatingStars from '../../libs/components/common/RatingStars';
import { useTranslation } from 'next-i18next/pages';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const optionText = (product: Product, group: ProductOptionGroup) =>
	product.productOptions
		.filter((ele) => ele.optionGroup === group)
		.map((ele) => ele.optionValue)
		.join(', ') || '-';

/** screen 11 Compare, up to 4 products kept in compareVar **/
const Compare: NextPage = () => {
	const { t } = useTranslation('common');
	const user = useReactiveVar(userVar);
	const compareList = useReactiveVar(compareVar);

	/** APOLLO REQUESTS **/
	const { data, refetch: getProductsByIdsRefetch } = useQuery(GET_PRODUCTS_BY_IDS, {
		fetchPolicy: 'network-only',
		variables: { input: compareList },
		skip: !compareList.length,
	});
	const products: Product[] = compareList.length ? (data?.getProductsByIds ?? []) : [];
	const likeProductHandler = useLikeProduct(() => getProductsByIdsRefetch({ input: compareList }));

	const specNames: string[] = Array.from(
		new Set(products.flatMap((ele) => ele.productSpecs.map((spec) => spec.specName))),
	);

	const rows: { label: string; render: (product: Product) => React.ReactNode }[] = [
		{ label: 'Customer feedback:', render: (p) => <RatingStars value={p.productRating} count={p.productReviews} /> },
		{ label: 'Price:', render: (p) => <PriceTag price={p.productPrice} salePrice={p.productSalePrice} /> },
		{ label: 'Sold by:', render: (p) => p.memberData?.memberStoreName },
		{ label: 'Brand:', render: (p) => p.productBrand },
		{ label: 'Model:', render: (p) => p.productSku },
		{
			label: 'Stock status:',
			render: (p) => (
				<span className={p.productStock > 0 ? 'in-stock' : 'out-stock'}>
					{p.productStock > 0 ? t('IN STOCK') : t('OUT OF STOCK')}
				</span>
			),
		},
		{ label: 'Category:', render: (p) => p.categoryData?.categoryName },
		{ label: 'Colors:', render: (p) => optionText(p, ProductOptionGroup.COLOR) },
		{ label: 'Memory:', render: (p) => optionText(p, ProductOptionGroup.MEMORY) },
		{ label: 'Storage:', render: (p) => optionText(p, ProductOptionGroup.STORAGE) },
		...specNames.map((name) => ({
			label: `${name}:`,
			render: (p: Product) => p.productSpecs.find((spec) => spec.specName === name)?.specValue ?? '-',
		})),
	];

	if (!compareList.length) {
		return (
			<Stack className={'compare-page'}>
				<Stack className={'container'}>
					<Box className={'panel-box empty-box'}>
						<h3>{t('Compare')}</h3>
						<p>{t('Add up to 4 products with the compare button on any product page.')}</p>
						<Link href={'/shop'}>
							<Button variant="contained">{t('GO TO SHOP')}</Button>
						</Link>
					</Box>
				</Stack>
			</Stack>
		);
	}

	return (
		<Stack className={'compare-page'}>
			<Stack className={'container'}>
				<Box className={'panel-box'}>
					<table className={'compare-table'}>
						<thead>
							<tr>
								<th />
								{products.map((product) => {
									const liked = !!product.meLiked?.[0]?.myFavorite;
									return (
										<th key={product._id}>
											<Box className={'compare-head'}>
												<IconButton className={'remove'} onClick={() => toggleCompare(product._id)}>
													<CancelRoundedIcon />
												</IconButton>
												<AppImage src={product.productImages[0]} alt={product.productTitle} sizes={'200px'} />
												<Link href={`/shop/detail?id=${product._id}`} className={'title'}>
													{product.productTitle}
												</Link>
												<Box className={'buttons'}>
													<Button
														variant="contained"
														endIcon={<ShoppingCartOutlinedIcon />}
														disabled={product.productStock < 1}
														onClick={(e) => addToCart(product, 1, undefined, e.currentTarget.closest('td, th'))}
													>
														{t('ADD TO CART')}
													</Button>
													<IconButton className={'heart'} onClick={() => likeProductHandler(user, product._id)}>
														{liked ? <FavoriteRoundedIcon /> : <FavoriteBorderRoundedIcon />}
													</IconButton>
												</Box>
											</Box>
										</th>
									);
								})}
							</tr>
						</thead>
						<tbody>
							{rows.map((row) => (
								<tr key={row.label}>
									<td className={'label'}>{t(row.label)}</td>
									{products.map((product) => (
										<td key={product._id}>{row.render(product)}</td>
									))}
								</tr>
							))}
						</tbody>
					</table>
				</Box>
			</Stack>
		</Stack>
	);
};

export default withLayoutBasic(Compare);
