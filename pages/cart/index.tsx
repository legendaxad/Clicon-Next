import React, { useState } from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useQuery, useReactiveVar } from '@apollo/client';
import { Box, Button, CircularProgress, IconButton, Stack, TextField } from '@mui/material';
import HighlightOffRoundedIcon from '@mui/icons-material/HighlightOffRounded';
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { GET_CART_SUMMARY } from '../../apollo/user/query';
import { cartVar, couponVar } from '../../apollo/store';
import { CartSummary } from '../../libs/types/order/order';
import { T } from '../../libs/types/common';
import AppImage from '../../libs/components/common/AppImage';
import {
	cartItemKey,
	removeFromCart,
	saveCoupon,
	syncCartPrices,
	toCartItems,
	updateCartQuantity,
} from '../../libs/shop';
import { useMoney } from '../../libs/components/common/PriceTag';
import CartTotals from '../../libs/components/cart/CartTotals';
import LiveStockWatch from '../../libs/components/cart/LiveStockWatch';
import { useTranslation } from 'next-i18next/pages';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

/** screen 13 Shopping Cart **/
const Cart: NextPage = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const money = useMoney();
	const cart = useReactiveVar(cartVar);
	const couponCode = useReactiveVar(couponVar);
	const [summary, setSummary] = useState<CartSummary | undefined>(undefined);
	const [couponText, setCouponText] = useState<string>('');
	const [couponMessage, setCouponMessage] = useState<string>('');

	/** APOLLO REQUESTS **/
	const { loading, refetch: getCartSummaryRefetch } = useQuery(GET_CART_SUMMARY, {
		fetchPolicy: 'network-only',
		variables: { input: { items: toCartItems(cart), couponCode: couponCode || undefined } },
		skip: cart.length === 0,
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			const result: CartSummary = data?.getCartSummary;
			setSummary(result);
			syncCartPrices(result?.lines ?? []);
			if (result?.couponProblem) {
				setCouponMessage(result.couponProblem);
				saveCoupon('');
			}
		},
	});

	/** HANDLERS **/
	const applyCouponHandler = () => {
		const code = couponText.trim().toUpperCase();
		if (!code) return;
		setCouponMessage('');
		saveCoupon(code);
	};

	const lineOf = (key: string) => summary?.lines.find((ele) => cartItemKey(ele) === key);
	const hasProblem = cart.some((ele) => lineOf(cartItemKey(ele)) && !lineOf(cartItemKey(ele))?.available);
	const productIds = cart.map((ele) => ele.productId).filter((id, index, list) => list.indexOf(id) === index);

	if (cart.length === 0) {
		return (
			<Stack className={'cart-page'}>
				<Stack className={'container'}>
					<Box className={'panel-box empty-box'}>
						<img src="/img/icons/empty.svg" alt="" />
						<h3>{t('Your cart is empty')}</h3>
						<p>{t('Find something you like in the shop and add it to your cart.')}</p>
						<Link href={'/shop'}>
							<Button variant="contained" endIcon={<ArrowForwardRoundedIcon />}>
								{t('GO TO SHOP')}
							</Button>
						</Link>
					</Box>
				</Stack>
			</Stack>
		);
	}

	return (
		<Stack className={'cart-page'}>
			{productIds.map((id) => (
				<LiveStockWatch key={id} productId={id} onChange={() => getCartSummaryRefetch()} />
			))}
			<Stack className={'container'}>
				<Box className={'panel-box cart-box'}>
					<h3>
						{t('Shopping Card')}
						{loading && <CircularProgress size={16} className={'loading'} />}
					</h3>
					<table className={'wish-table cart-table'}>
						<thead>
							<tr>
								<th>{t('PRODUCTS')}</th>
								<th>{t('PRICE')}</th>
								<th>{t('QUANTITY')}</th>
								<th>{t('SUB-TOTAL')}</th>
							</tr>
						</thead>
						<tbody>
							{cart.map((item) => {
								const key = cartItemKey(item);
								const line = lineOf(key);
								const price = line?.available ? line.itemPrice : item.itemPrice;
								const maxQuantity = Math.max(line?.itemStock ?? 99, 1);
								return (
									<tr key={key} className={line && !line.available ? 'problem' : ''}>
										<td>
											<Box className={'product-cell'}>
												<IconButton className={'remove'} onClick={() => removeFromCart(key)} aria-label={t('Remove')}>
													<HighlightOffRoundedIcon />
												</IconButton>
												<AppImage src={item.itemImage} alt={item.itemTitle} sizes={'80px'} />
												<Box className={'texts'}>
													<Link href={`/shop/detail?id=${item.productId}`}>{item.itemTitle}</Link>
													{item.itemOptions.length > 0 && (
														<span className={'options'}>
															{item.itemOptions.map((ele) => ele.optionValue).join(' · ')}
														</span>
													)}
													{line?.sellerName && (
														<span className={'seller'}>
															{t('Sold by')} {line.sellerName}
														</span>
													)}
													{line?.problem && <span className={'problem-text'}>{line.problem}</span>}
												</Box>
											</Box>
										</td>
										<td>
											<Box className={'price-cell'}>
												{line && line.itemRegularPrice > price && <del>{money(line.itemRegularPrice)}</del>}
												<span>{money(price)}</span>
											</Box>
										</td>
										<td>
											<Box className={'quantity'}>
												<IconButton
													onClick={() => updateCartQuantity(key, item.itemQuantity - 1)}
													disabled={item.itemQuantity <= 1}
												>
													<RemoveRoundedIcon />
												</IconButton>
												<span>{String(item.itemQuantity).padStart(2, '0')}</span>
												<IconButton
													onClick={() => updateCartQuantity(key, Math.min(item.itemQuantity + 1, maxQuantity))}
													disabled={item.itemQuantity >= maxQuantity}
												>
													<AddRoundedIcon />
												</IconButton>
											</Box>
										</td>
										<td>
											<strong className={'line-total'}>{money(price * item.itemQuantity)}</strong>
										</td>
									</tr>
								);
							})}
						</tbody>
					</table>
					<Box className={'cart-actions'}>
						<Link href={'/shop'}>
							<Button variant="outlined" color="secondary" startIcon={<ArrowBackRoundedIcon />}>
								{t('RETURN TO SHOP')}
							</Button>
						</Link>
						<Button variant="outlined" color="secondary" onClick={() => getCartSummaryRefetch()}>
							{t('UPDATE CART')}
						</Button>
					</Box>
				</Box>

				<Stack className={'cart-side'}>
					<Box className={'panel-box side-box'}>
						<h3>{t('Card Totals')}</h3>
						<CartTotals summary={summary}>
							{summary && summary.sellerCount > 1 && (
								<p className={'split-note'}>
									{t('Your items come from')} {summary.sellerCount} {t('stores, so they ship as')} {summary.sellerCount}{' '}
									{t('orders.')}
								</p>
							)}
							<Button
								variant="contained"
								fullWidth
								className={'proceed-btn'}
								endIcon={<ArrowForwardRoundedIcon />}
								disabled={!summary || hasProblem || loading}
								onClick={() => router.push('/checkout')}
							>
								{t('PROCEED TO CHECKOUT')}
							</Button>
							{hasProblem && <p className={'problem-text'}>{t('Remove or fix the items marked in red first.')}</p>}
						</CartTotals>
					</Box>
					<Box className={'panel-box side-box coupon-box'}>
						<h3>{t('Coupon Code')}</h3>
						<Box className={'coupon-body'}>
							{couponCode ? (
								<Box className={'applied'}>
									<span>
										<strong>{couponCode}</strong> {t('applied, you save')} {money(summary?.discount ?? 0)}
									</span>
									<Button size="small" onClick={() => saveCoupon('')}>
										{t('REMOVE')}
									</Button>
								</Box>
							) : (
								<>
									<TextField
										fullWidth
										value={couponText}
										onChange={(e) => setCouponText(e.target.value)}
										onKeyDown={(e) => e.key === 'Enter' && applyCouponHandler()}
										inputProps={{ 'aria-label': 'Coupon code', placeholder: 'Coupon code' }}
										error={!!couponMessage}
										helperText={couponMessage || t('Try CLICON10 for 10% off orders over $100.')}
									/>
									<Button variant="contained" color="secondary" onClick={applyCouponHandler}>
										{t('APPLY COUPON')}
									</Button>
								</>
							)}
						</Box>
					</Box>
				</Stack>
			</Stack>
		</Stack>
	);
};

export default withLayoutBasic(Cart);
