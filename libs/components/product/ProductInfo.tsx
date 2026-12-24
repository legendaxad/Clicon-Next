import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { useReactiveVar } from '@apollo/client';
import Link from 'next/link';
import { Avatar, Box, Button, Divider, IconButton, MenuItem, Portal, Select, Stack } from '@mui/material';
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded';
import SyncAltRoundedIcon from '@mui/icons-material/SyncAltRounded';
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded';
import FacebookIcon from '@mui/icons-material/Facebook';
import TwitterIcon from '@mui/icons-material/Twitter';
import PinterestIcon from '@mui/icons-material/Pinterest';
import { Product } from '../../types/product/product';
import { ProductOptionGroup } from '../../enums/product.enum';
import { compareVar, userVar } from '../../../apollo/store';
import { addToCart, getDefaultOptions, getOptionGroups, getVariantState, toggleCompare } from '../../shop';
import { T } from '../../types/common';
import { sweetTopSmallSuccessAlert } from '../../sweetAlert';
import RatingStars from '../common/RatingStars';
import PriceTag from '../common/PriceTag';
import FollowButton from '../common/FollowButton';
import { getImageUrl } from '../../utils';
import AppImage from '../common/AppImage';
import { useTranslation } from 'next-i18next/pages';

const groupLabel: { [key: string]: string } = {
	[ProductOptionGroup.COLOR]: 'Color',
	[ProductOptionGroup.SIZE]: 'Size',
	[ProductOptionGroup.MEMORY]: 'Memory',
	[ProductOptionGroup.STORAGE]: 'Storage',
};

interface ProductInfoProps {
	product: Product;
	likeProductHandler?: (user: T, id: string) => void;
	className?: string;
	stickyBar?: boolean;
}

const ProductInfo = ({ product, likeProductHandler, className = '', stickyBar = false }: ProductInfoProps) => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const compareList = useReactiveVar(compareVar);
	const [selected, setSelected] = useState<{ [group: string]: string }>(getDefaultOptions(product));
	const [quantity, setQuantity] = useState<number>(1);
	const [barShown, setBarShown] = useState<boolean>(false);
	const buyLineRef = useRef<HTMLDivElement>(null);
	const groups = getOptionGroups(product);
	const variant = useMemo(() => getVariantState(product, selected), [product, selected]);
	const liked = !!product?.meLiked?.[0]?.myFavorite;
	const discount = variant.salePrice ? Math.round(((variant.price - variant.salePrice) / variant.price) * 100) : 0;

	/** LIFECYCLES **/
	useEffect(() => {
		setSelected(getDefaultOptions(product));
		setQuantity(1);
	}, [product._id]);

	useEffect(() => {
		// the bottom bar shows once the buy buttons scroll up out of view
		const buyLine = buyLineRef.current;
		if (!stickyBar || !buyLine) return;
		const scrollHandler = () => setBarShown(buyLine.getBoundingClientRect().bottom < 0);
		scrollHandler();
		window.addEventListener('scroll', scrollHandler, { passive: true });
		return () => window.removeEventListener('scroll', scrollHandler);
	}, [stickyBar]);

	useEffect(() => {
		if (quantity > variant.stock) setQuantity(Math.max(variant.stock, 1));
	}, [variant.stock]);

	/** HANDLERS **/
	const galleryOf = (e: React.MouseEvent<HTMLElement>) =>
		e.currentTarget
			.closest('.product-info')
			?.parentElement?.querySelector('.product-gallery .main-image') as HTMLElement | null;

	const optionChangeHandler = (group: string, value: string) => {
		setSelected({ ...selected, [group]: value });
	};

	const buyNowHandler = async () => {
		await addToCart(product, quantity, selected);
		await router.push('/cart');
	};

	const copyLinkHandler = async () => {
		await navigator.clipboard.writeText(`${window.location.origin}/shop/detail?id=${product._id}`);
		await sweetTopSmallSuccessAlert('Link copied', 800);
	};

	return (
		<Stack className={`product-info ${className}`}>
			<Box className={'rating-line'}>
				<RatingStars value={product.productRating} />
				<strong>
					{product.productRating.toFixed(1)} {t('Star Rating')}
				</strong>
				<span>
					({product.productReviews.toLocaleString('en-US')} {t('User feedback)')}
				</span>
			</Box>
			<h1 className={'title'}>{product.productTitle}</h1>

			<Box className={'meta-grid'}>
				<p>
					{t('Sku:')} <strong>{product.productSku}</strong>
				</p>
				<p>
					{t('Availability:')}{' '}
					<strong className={variant.stock > 0 ? 'in-stock' : 'out-stock'}>
						{variant.stock > 0 ? t('In Stock ({{n}})', { n: variant.stock }) : t('Out of Stock')}
					</strong>
				</p>
				<p>
					{t('Brand:')} <strong>{product.productBrand}</strong>
				</p>
				<p>
					{t('Category:')} <strong>{t(product.categoryData?.categoryName ?? '-')}</strong>
				</p>
				<p>
					{t('Sold by:')}{' '}
					<Link href={`/store?id=${product.memberId}`} className={'store-link'}>
						{product.memberData?.memberStoreName}
					</Link>
				</p>
			</Box>

			{product.memberData && (
				<Box className={'store-line'}>
					<Link href={`/store?id=${product.memberId}`} className={'store-name'}>
						<Avatar
							variant="rounded"
							src={product.memberData.memberStoreLogo ? getImageUrl(product.memberData.memberStoreLogo) : undefined}
						>
							{(product.memberData.memberStoreName ?? '').slice(0, 2).toUpperCase()}
						</Avatar>
						<span>
							<strong>{product.memberData.memberStoreName}</strong>
							<em>{t('Visit store')}</em>
						</span>
					</Link>
					<FollowButton
						storeId={product.memberId}
						initialFollowers={product.memberData.memberFollowers ?? 0}
						size="small"
					/>
				</Box>
			)}

			<Box className={'price-line'}>
				<PriceTag price={variant.price} salePrice={variant.salePrice} size="large" />
				{discount > 0 && (
					<span className={'discount'}>
						{discount}
						{t('% OFF')}
					</span>
				)}
			</Box>

			<Divider />

			{groups.length > 0 && (
				<Box className={'options-grid'}>
					{groups.map((group) => {
						const options = product.productOptions.filter((ele) => ele.optionGroup === group);
						return (
							<Box key={group} className={'option-box'}>
								<span className={'option-label'}>{t(groupLabel[group])}</span>
								{group === ProductOptionGroup.COLOR ? (
									<Box className={'swatches'}>
										{options.map((ele) => (
											<button
												key={ele.optionValue}
												title={ele.optionValue}
												className={`swatch ${selected[group] === ele.optionValue ? 'active' : ''}`}
												disabled={ele.optionStock < 1}
												onClick={() => optionChangeHandler(group, ele.optionValue)}
											>
												<span style={{ background: ele.optionHex ?? '#E4E7E9' }} />
											</button>
										))}
									</Box>
								) : (
									<Select
										size="small"
										value={selected[group] ?? ''}
										onChange={(e) => optionChangeHandler(group, e.target.value as string)}
									>
										{options.map((ele) => (
											<MenuItem key={ele.optionValue} value={ele.optionValue} disabled={ele.optionStock < 1}>
												{ele.optionValue}
												{ele.optionPriceDelta ? ` (+$${ele.optionPriceDelta})` : ''}
												{ele.optionStock < 1 ? t(' - sold out') : ''}
											</MenuItem>
										))}
									</Select>
								)}
							</Box>
						);
					})}
				</Box>
			)}

			<Box className={'buy-line'} ref={buyLineRef}>
				<Box className={'quantity'}>
					<IconButton onClick={() => setQuantity(Math.max(quantity - 1, 1))} disabled={quantity <= 1}>
						<RemoveRoundedIcon />
					</IconButton>
					<span>{String(quantity).padStart(2, '0')}</span>
					<IconButton
						onClick={() => setQuantity(Math.min(quantity + 1, variant.stock))}
						disabled={quantity >= variant.stock}
					>
						<AddRoundedIcon />
					</IconButton>
				</Box>
				<Button
					variant="contained"
					className={'add-cart'}
					endIcon={<ShoppingCartOutlinedIcon />}
					disabled={variant.stock < 1}
					onClick={(e) => addToCart(product, quantity, selected, galleryOf(e))}
				>
					{t('ADD TO CART')}
				</Button>
				<Button variant="outlined" className={'buy-now'} disabled={variant.stock < 1} onClick={buyNowHandler}>
					{t('BUY NOW')}
				</Button>
			</Box>

			<Box className={'action-line'}>
				<Box className={'links'}>
					<span className={'link'} onClick={() => likeProductHandler && likeProductHandler(user, product._id)}>
						{liked ? <FavoriteRoundedIcon className={'liked'} /> : <FavoriteBorderRoundedIcon />}
						{liked ? t('In Wishlist') : t('Add to Wishlist')}
					</span>
					<span className={'link'} onClick={() => toggleCompare(product._id)}>
						<SyncAltRoundedIcon />
						{compareList.includes(product._id) ? t('Remove from Compare') : t('Add to Compare')}
					</span>
				</Box>
				<Box className={'share'}>
					<span>{t('Share product:')}</span>
					<ContentCopyRoundedIcon onClick={copyLinkHandler} />
					<FacebookIcon />
					<TwitterIcon />
					<PinterestIcon />
				</Box>
			</Box>

			<Box className={'safe-checkout'}>
				<p>{t('100% Guarantee Safe Checkout')}</p>
				<Box className={'cards'}>
					{['VISA', 'Mastercard', 'PayPal', 'AMEX', 'Apple Pay'].map((name) => (
						<span key={name}>{name}</span>
					))}
				</Box>
			</Box>
			{stickyBar && (
				<Portal>
					<Box className={`sticky-buy-bar ${barShown ? 'shown' : ''}`} aria-hidden={!barShown}>
						<AppImage src={product.productImages[0]} alt={product.productTitle} width={96} height={96} sizes={'48px'} />
						<Box className={'bar-text'}>
							<span className={'bar-title'}>{product.productTitle}</span>
							<PriceTag price={variant.price} salePrice={variant.salePrice} />
						</Box>
						<Button
							variant="contained"
							className={'add-cart'}
							disabled={variant.stock < 1}
							tabIndex={barShown ? 0 : -1}
							onClick={() =>
								addToCart(
									product,
									quantity,
									selected,
									document.querySelector('.detail-top .product-gallery .main-image'),
								)
							}
						>
							<ShoppingCartOutlinedIcon />
							{variant.stock < 1 ? t('Out of Stock') : t('ADD TO CART')}
						</Button>
					</Box>
				</Portal>
			)}
		</Stack>
	);
};

export default ProductInfo;
