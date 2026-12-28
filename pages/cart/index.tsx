import React from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useReactiveVar } from '@apollo/client';
import { Box, Button, Stack } from '@mui/material';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { useTranslation } from 'next-i18next/pages';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { savedVar } from '../../apollo/store';
import {
	cartItemKey,
	moveToCart,
	removeFromCart,
	removeSaved,
	saveForLater,
	updateCartQuantity,
} from '../../libs/shop';
import useCartSummary from '../../libs/hooks/useCartSummary';
import AppImage from '../../libs/components/common/AppImage';
import EmptyState from '../../libs/components/common/EmptyState';
import { useMoney } from '../../libs/components/common/PriceTag';
import CartTotals from '../../libs/components/cart/CartTotals';
import CouponBox from '../../libs/components/cart/CouponBox';
import LiveStockWatch from '../../libs/components/cart/LiveStockWatch';
import QuantityStepper from '../../libs/components/cart/QuantityStepper';
import ShippingProgress from '../../libs/components/cart/ShippingProgress';
import RecommendedProducts from '../../libs/components/product/RecommendedProducts';
import { productCount } from '../../libs/utils';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

/** the full cart: the drawer shows the same items, here is room for the coupon and the sums **/
const Cart: NextPage = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const money = useMoney();
	const saved = useReactiveVar(savedVar);
	const { cart, couponCode, couponMessage, setCouponMessage, summary, loading, error, refetch, lineOf, hasProblem } =
		useCartSummary();
	const productIds = Array.from(new Set(cart.map((ele) => ele.productId)));
	const count = cart.reduce((sum, ele) => sum + ele.itemQuantity, 0);

	return (
		<Stack className={'cart-page'}>
			{productIds.map((id) => (
				<LiveStockWatch key={id} productId={id} onChange={() => refetch()} />
			))}
			<Box className={'container page-title'}>
				<h1>{t('Your cart')}</h1>
				{count > 0 && <p>{productCount(t, count)}</p>}
			</Box>

			{cart.length === 0 ? (
				<Box className={'container'}>
					<EmptyState
						icon={<ShoppingBagOutlinedIcon />}
						title={t('Your cart is empty')}
						text={t('Find something you like in the shop and add it to your cart.') as string}
					>
						<Link href={'/shop'}>
							<Button variant="contained" component={'span'}>
								{t('Start shopping')}
							</Button>
						</Link>
					</EmptyState>
				</Box>
			) : (
				<Box className={'container cart-columns'}>
					<Box className={'cart-list'}>
						<ShippingProgress summary={summary} />
						{cart.map((item) => {
							const key = cartItemKey(item);
							const line = lineOf(key);
							const price = line?.available ? line.itemPrice : item.itemPrice;
							return (
								<Box
									key={key}
									className={`cart-item ${line?.available === false ? 'problem' : ''}`}
									component={'article'}
								>
									<Link href={`/shop/detail?id=${item.productId}`} className={'photo'}>
										<AppImage src={item.itemImage} alt={''} sizes={'132px'} />
									</Link>
									<Box className={'info'}>
										<Link href={`/shop/detail?id=${item.productId}`} className={'name'}>
											{item.itemTitle}
										</Link>
										<span className={'muted'}>
											{[...item.itemOptions.map((ele) => ele.optionValue), line?.sellerName]
												.filter(Boolean)
												.join(' / ')}
										</span>
										{line?.problem && <span className={'problem-text'}>{t(line.problem)}</span>}
										<Box className={'links'}>
											<button type="button" onClick={() => saveForLater(key)}>
												{t('Save for later')}
											</button>
											<button type="button" onClick={() => removeFromCart(key)}>
												{t('Remove')}
											</button>
										</Box>
									</Box>
									<QuantityStepper
										value={item.itemQuantity}
										max={Math.max(line?.itemStock ?? 99, 1)}
										onChange={(value) => updateCartQuantity(key, value)}
									/>
									<Box className={'price'}>
										{line?.available && line.itemRegularPrice > price && (
											<del>{money(line.itemRegularPrice * item.itemQuantity)}</del>
										)}
										<strong>{money(price * item.itemQuantity)}</strong>
										{item.itemQuantity > 1 && <span>{t('{{amount}} each', { amount: money(price) })}</span>}
									</Box>
								</Box>
							);
						})}
					</Box>

					<Box className={'cart-side'} component={'aside'}>
						<h2>{t('Summary')}</h2>
						<CouponBox
							couponCode={couponCode}
							discount={summary?.discount}
							message={couponMessage}
							setMessage={setCouponMessage}
						/>
						{error ? (
							<p className={'problem-text'}>
								{t('We could not check the prices.')}{' '}
								<button type="button" onClick={() => refetch()}>
									{t('Try again')}
								</button>
							</p>
						) : (
							<CartTotals summary={summary} loading={loading}>
								{summary && summary.sellerCount > 1 && (
									<p className={'charge-note'}>
										{t('Your items come from {{n}} stores and arrive in {{n}} packages.', { n: summary.sellerCount })}
									</p>
								)}
							</CartTotals>
						)}
						<Button
							variant="contained"
							fullWidth
							className={'big-btn'}
							disabled={!summary || hasProblem || !!error}
							onClick={() => router.push('/checkout')}
						>
							{t('Checkout')}
						</Button>
						{hasProblem && <p className={'problem-text'}>{t('Remove or fix the items marked in red first.')}</p>}
					</Box>
				</Box>
			)}

			{saved.length > 0 && (
				<Box className={'container saved-list'}>
					<h2>{t('Saved for later')}</h2>
					<Box className={'row-grid'}>
						{saved.map((item) => {
							const key = cartItemKey(item);
							return (
								<Box key={key} className={'product-row'}>
									<Link href={`/shop/detail?id=${item.productId}`} className={'photo'}>
										<AppImage src={item.itemImage} alt={''} sizes={'84px'} />
									</Link>
									<Box className={'info'}>
										<span className={'title'}>{item.itemTitle}</span>
										<Box className={'links'}>
											<button type="button" onClick={() => moveToCart(key)}>
												{t('Move to cart')}
											</button>
											<button type="button" onClick={() => removeSaved(key)}>
												{t('Remove')}
											</button>
										</Box>
									</Box>
								</Box>
							);
						})}
					</Box>
				</Box>
			)}
			<RecommendedProducts title={t('Goes well with your last finds')} onlyPersonal />
		</Stack>
	);
};

export default withLayoutBasic(Cart);
