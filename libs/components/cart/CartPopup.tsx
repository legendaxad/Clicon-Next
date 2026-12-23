import React from 'react';
import { useRouter } from 'next/router';
import { useReactiveVar } from '@apollo/client';
import { Box, Button, IconButton, Popover } from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { cartVar } from '../../../apollo/store';
import { cartItemKey, removeFromCart } from '../../shop';
import { useMoney } from '../common/PriceTag';
import { useTranslation } from 'next-i18next/pages';
import AppImage from '../common/AppImage';

interface CartPopupProps {
	anchorEl: HTMLElement | null;
	onClose: () => void;
}

/** header cart dropdown: lines from the saved cart, the cart page re-checks prices with the server **/
const CartPopup = ({ anchorEl, onClose }: CartPopupProps) => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const money = useMoney();
	const cart = useReactiveVar(cartVar);
	const count = cart.reduce((sum, ele) => sum + ele.itemQuantity, 0);
	const subtotal = cart.reduce((sum, ele) => sum + ele.itemPrice * ele.itemQuantity, 0);

	const goHandler = async (path: string) => {
		onClose();
		await router.push(path);
	};

	return (
		<Popover
			open={!!anchorEl}
			anchorEl={anchorEl}
			onClose={onClose}
			anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
			transformOrigin={{ vertical: 'top', horizontal: 'right' }}
			PaperProps={{ className: 'cart-popup' }}
			disableScrollLock
		>
			<Box className={'cart-popup-head'}>
				{t('Shopping Cart')} <span>({String(count).padStart(2, '0')})</span>
			</Box>
			{cart.length === 0 ? (
				<Box className={'cart-popup-empty'}>
					<img src="/img/icons/empty.svg" alt="" />
					<p>{t('Your cart is empty.')}</p>
				</Box>
			) : (
				<Box className={'cart-popup-list'}>
					{cart.map((item) => {
						const key = cartItemKey(item);
						return (
							<Box key={key} className={'cart-popup-item'}>
								<AppImage src={item.itemImage} alt={item.itemTitle} sizes={'80px'} />
								<Box className={'info'}>
									<p onClick={() => goHandler(`/shop/detail?id=${item.productId}`)}>{item.itemTitle}</p>
									{item.itemOptions.length > 0 && (
										<span className={'options'}>{item.itemOptions.map((ele) => ele.optionValue).join(' · ')}</span>
									)}
									<span className={'price'}>
										{item.itemQuantity} {t('x')} <strong>{money(item.itemPrice)}</strong>
									</span>
								</Box>
								<IconButton className={'remove'} onClick={() => removeFromCart(key)} aria-label={t('Remove')}>
									<CloseRoundedIcon />
								</IconButton>
							</Box>
						);
					})}
				</Box>
			)}
			<Box className={'cart-popup-foot'}>
				<Box className={'subtotal'}>
					<span>{t('Sub-Total:')}</span>
					<strong>
						{money(subtotal)} {t('USD')}
					</strong>
				</Box>
				<Button
					variant="contained"
					fullWidth
					endIcon={<ArrowForwardRoundedIcon />}
					disabled={cart.length === 0}
					onClick={() => goHandler('/checkout')}
				>
					{t('CHECKOUT NOW')}
				</Button>
				<Button variant="outlined" fullWidth onClick={() => goHandler('/cart')}>
					{t('VIEW CART')}
				</Button>
			</Box>
		</Popover>
	);
};

export default CartPopup;
