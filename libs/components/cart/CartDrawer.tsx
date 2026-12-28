import React from 'react';
import { useRouter } from 'next/router';
import { useReactiveVar } from '@apollo/client';
import { Box, Button, Drawer, IconButton } from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import { useTranslation } from 'next-i18next/pages';
import { cartDrawerVar, savedVar } from '../../../apollo/store';
import { cartItemKey, moveToCart, removeFromCart, removeSaved, saveForLater, updateCartQuantity } from '../../shop';
import useCartSummary from '../../hooks/useCartSummary';
import { useMoney } from '../common/PriceTag';
import AppImage from '../common/AppImage';
import QuantityStepper from './QuantityStepper';
import ShippingProgress from './ShippingProgress';

/** the cart from the side: change, save for later, remove. Every price and total comes from getCartSummary **/
const CartDrawer = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const money = useMoney();
	const open = useReactiveVar(cartDrawerVar);
	const saved = useReactiveVar(savedVar);
	const { cart, summary, loading, error, refetch, lineOf, hasProblem } = useCartSummary({ skip: !open });
	const count = cart.reduce((sum, ele) => sum + ele.itemQuantity, 0);

	/** HANDLERS **/
	const closeHandler = () => cartDrawerVar(false);

	const goHandler = async (path: string) => {
		closeHandler();
		await router.push(path);
	};

	return (
		<Drawer
			anchor="right"
			open={open}
			onClose={closeHandler}
			PaperProps={{ className: 'cart-drawer', 'aria-label': t('Cart') as string }}
		>
			<Box className={'drawer-head'}>
				<h3>
					{t('Your cart')} {count > 0 && <span>{count}</span>}
				</h3>
				<IconButton onClick={closeHandler} aria-label={t('Close') as string}>
					<CloseRoundedIcon />
				</IconButton>
			</Box>

			{cart.length > 0 && <ShippingProgress summary={summary} />}

			<Box className={'drawer-body'}>
				{cart.length === 0 && (
					<Box className={'drawer-empty'}>
						<ShoppingBagOutlinedIcon />
						<p>{t('Your cart is empty.')}</p>
						<Button variant="contained" onClick={() => goHandler('/shop')}>
							{t('Start shopping')}
						</Button>
					</Box>
				)}
				{cart.map((item) => {
					const key = cartItemKey(item);
					const line = lineOf(key);
					const price = line?.available ? line.itemPrice : item.itemPrice;
					const max = Math.max(line?.itemStock ?? 99, 1);
					return (
						<Box key={key} className={`drawer-item ${line?.available === false ? 'problem' : ''}`}>
							<span className={'photo'} onClick={() => goHandler(`/shop/detail?id=${item.productId}`)}>
								<AppImage src={item.itemImage} alt={item.itemTitle} sizes={'96px'} />
							</span>
							<Box className={'info'}>
								<button type="button" className={'name'} onClick={() => goHandler(`/shop/detail?id=${item.productId}`)}>
									{item.itemTitle}
								</button>
								{item.itemOptions.length > 0 && (
									<span className={'options'}>{item.itemOptions.map((ele) => ele.optionValue).join(' / ')}</span>
								)}
								{line?.problem && <span className={'problem-text'}>{t(line.problem)}</span>}
								<Box className={'row'}>
									<QuantityStepper
										value={item.itemQuantity}
										max={max}
										onChange={(value) => updateCartQuantity(key, value)}
									/>
									<Box className={'price'}>
										{line?.available && line.itemRegularPrice > price && (
											<del>{money(line.itemRegularPrice * item.itemQuantity)}</del>
										)}
										<strong>{money(price * item.itemQuantity)}</strong>
									</Box>
								</Box>
								<Box className={'links'}>
									<button type="button" onClick={() => saveForLater(key)}>
										{t('Save for later')}
									</button>
									<button type="button" onClick={() => removeFromCart(key)}>
										{t('Remove')}
									</button>
								</Box>
							</Box>
						</Box>
					);
				})}

				{saved.length > 0 && (
					<Box className={'drawer-saved'}>
						<h4>{t('Saved for later')}</h4>
						{saved.map((item) => {
							const key = cartItemKey(item);
							return (
								<Box key={key} className={'saved-item'}>
									<span className={'photo'}>
										<AppImage src={item.itemImage} alt={item.itemTitle} sizes={'56px'} />
									</span>
									<Box className={'info'}>
										<p>{item.itemTitle}</p>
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
				)}
			</Box>

			{cart.length > 0 && (
				<Box className={'drawer-foot'}>
					{error ? (
						<p className={'problem-text'}>
							{t('We could not check the prices.')}{' '}
							<button type="button" onClick={() => refetch()}>
								{t('Try again')}
							</button>
						</p>
					) : (
						<Box className={`sums ${loading ? 'updating' : ''}`}>
							{!!summary?.discount && (
								<p>
									<span>
										{t('Coupon')} {summary.couponCode}
									</span>
									<span className={'minus'}>-{money(summary.discount)}</span>
								</p>
							)}
							<p>
								<span>{t('Shipping')}</span>
								<span>{summary ? (summary.shipping ? money(summary.shipping) : t('Free')) : ''}</span>
							</p>
							<p className={'total'}>
								<span>{t('Total')}</span>
								<strong>{summary ? money(summary.total) : ''}</strong>
							</p>
						</Box>
					)}
					<Button
						variant="contained"
						fullWidth
						disabled={!summary || hasProblem || !!error}
						onClick={() => goHandler('/checkout')}
					>
						{t('Checkout')}
					</Button>
					<Button fullWidth onClick={() => goHandler('/cart')}>
						{t('View cart')}
					</Button>
				</Box>
			)}
		</Drawer>
	);
};

export default CartDrawer;
