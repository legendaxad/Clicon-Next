import React, { ChangeEvent, useState } from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { useQuery, useReactiveVar } from '@apollo/client';
import { Box, Button, IconButton, Pagination, Stack } from '@mui/material';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import HighlightOffRoundedIcon from '@mui/icons-material/HighlightOffRounded';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { GET_FAVORITES } from '../../apollo/user/query';
import { userVar } from '../../apollo/store';
import { Product } from '../../libs/types/product/product';
import { OrdinaryInquiry } from '../../libs/types/product/product.input';
import { T } from '../../libs/types/common';
import AppImage from '../../libs/components/common/AppImage';
import { addToCart } from '../../libs/shop';
import useLikeProduct from '../../libs/hooks/useLikeProduct';
import PriceTag from '../../libs/components/common/PriceTag';
import { useTranslation } from 'next-i18next/pages';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

/** screen 12 Wishlist **/
const Wishlist: NextPage = ({ initialInput, ...props }: any) => {
	const { t } = useTranslation('common');
	const user = useReactiveVar(userVar);
	const [searchFilter, setSearchFilter] = useState<OrdinaryInquiry>(initialInput);
	const [products, setProducts] = useState<Product[]>([]);
	const [total, setTotal] = useState<number>(0);

	/** APOLLO REQUESTS **/
	const { loading, refetch: getFavoritesRefetch } = useQuery(GET_FAVORITES, {
		fetchPolicy: 'network-only',
		variables: { input: searchFilter },
		skip: !user?._id,
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setProducts(data?.getFavorites?.list ?? []);
			setTotal(data?.getFavorites?.metaCounter[0]?.total ?? 0);
		},
	});
	const likeProductHandler = useLikeProduct(() => getFavoritesRefetch({ input: searchFilter }));

	/** HANDLERS **/
	const paginationHandler = (event: ChangeEvent<unknown>, value: number) => {
		setSearchFilter({ ...searchFilter, page: value });
	};

	if (!user?._id) {
		return (
			<Stack className={'wishlist-page'}>
				<Stack className={'container'}>
					<Box className={'panel-box empty-box'}>
						<h3>{t('Wishlist')}</h3>
						<p>{t('Sign in to save products and find them here later.')}</p>
						<Link href={'/account/join'}>
							<Button variant="contained">{t('SIGN IN')}</Button>
						</Link>
					</Box>
				</Stack>
			</Stack>
		);
	}

	return (
		<Stack className={'wishlist-page'}>
			<Stack className={'container'}>
				<Box className={'panel-box'}>
					<h3>{t('Wishlist')}</h3>
					<table className={'wish-table'}>
						<thead>
							<tr>
								<th>{t('PRODUCTS')}</th>
								<th>{t('PRICE')}</th>
								<th>{t('STOCK STATUS')}</th>
								<th>{t('ACTIONS')}</th>
							</tr>
						</thead>
						<tbody>
							{products.map((product) => (
								<tr key={product._id}>
									<td>
										<Link href={`/shop/detail?id=${product._id}`} className={'product-cell'}>
											<AppImage src={product.productImages[0]} alt={product.productTitle} sizes={'80px'} />
											<span>{product.productTitle}</span>
										</Link>
									</td>
									<td>
										<PriceTag price={product.productPrice} salePrice={product.productSalePrice} />
									</td>
									<td>
										<span className={product.productStock > 0 ? 'in-stock' : 'out-stock'}>
											{product.productStock > 0 ? t('IN STOCK') : t('OUT OF STOCK')}
										</span>
									</td>
									<td>
										<Box className={'actions'}>
											<Button
												variant="contained"
												endIcon={<ShoppingCartOutlinedIcon />}
												disabled={product.productStock < 1}
												onClick={(e) => addToCart(product, 1, undefined, e.currentTarget.closest('tr'))}
											>
												{t('ADD TO CART')}
											</Button>
											<IconButton onClick={() => likeProductHandler(user, product._id)}>
												<HighlightOffRoundedIcon />
											</IconButton>
										</Box>
									</td>
								</tr>
							))}
						</tbody>
					</table>
					{!loading && products.length === 0 && (
						<div className={'no-data'}>
							<p>{t('Your wishlist is empty. Tap the heart on any product to save it.')}</p>
							<Link href={'/shop'}>
								<Button variant="outlined">{t('GO TO SHOP')}</Button>
							</Link>
						</div>
					)}
					{total > searchFilter.limit && (
						<Stack className={'pagination-box'}>
							<Pagination
								page={searchFilter.page}
								count={Math.ceil(total / searchFilter.limit)}
								onChange={paginationHandler}
								shape="circular"
								color="primary"
							/>
						</Stack>
					)}
				</Box>
			</Stack>
		</Stack>
	);
};

Wishlist.defaultProps = {
	initialInput: { page: 1, limit: 10 },
};

export default withLayoutBasic(Wishlist);
