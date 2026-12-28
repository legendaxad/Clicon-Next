import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { useReactiveVar } from '@apollo/client';
import Link from 'next/link';
import { Avatar, Box, Button, Portal, Stack } from '@mui/material';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded';
import SyncAltRoundedIcon from '@mui/icons-material/SyncAltRounded';
import IosShareRoundedIcon from '@mui/icons-material/IosShareRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import { useTranslation } from 'next-i18next/pages';
import { Product } from '../../types/product/product';
import { ProductOptionGroup } from '../../enums/product.enum';
import { AlertType } from '../../enums/notification.enum';
import { assistantVar, compareVar, userVar } from '../../../apollo/store';
import { addToCart, getDefaultOptions, getOptionGroups, getVariantState, toggleCompare } from '../../shop';
import { T } from '../../types/common';
import { sweetTopSmallSuccessAlert } from '../../sweetAlert';
import { getImageUrl } from '../../utils';
import RatingStars from '../common/RatingStars';
import PriceTag, { useMoney } from '../common/PriceTag';
import FollowButton from '../common/FollowButton';
import AppImage from '../common/AppImage';
import CountdownTimer from '../common/CountdownTimer';
import QuantityStepper from '../cart/QuantityStepper';
import AlertButton from './AlertButton';
import DeliveryInfo from './DeliveryInfo';

const LOW_STOCK = 5;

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
	/** quick view: only what is needed to buy **/
	short?: boolean;
	/** a buy bar at the bottom once the buttons scroll away **/
	stickyBar?: boolean;
}

/** everything to decide and buy: price, stock, variants, quantity, delivery **/
const ProductInfo = ({
	product,
	likeProductHandler,
	className = '',
	short = false,
	stickyBar = false,
}: ProductInfoProps) => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const money = useMoney();
	const user = useReactiveVar(userVar);
	const compareList = useReactiveVar(compareVar);
	const [selected, setSelected] = useState<{ [group: string]: string }>(getDefaultOptions(product));
	const [quantity, setQuantity] = useState<number>(1);
	const [barShown, setBarShown] = useState<boolean>(false);
	const buyLineRef = useRef<HTMLDivElement>(null);
	const groups = getOptionGroups(product);
	const variant = useMemo(() => getVariantState(product, selected), [product, selected]);
	const liked = !!product?.meLiked?.[0]?.myFavorite;
	const compared = compareList.includes(product._id);
	const soldOut = variant.stock < 1;
	const saved = variant.salePrice ? variant.price - variant.salePrice : 0;
	const deal =
		product.productDealEndsAt && new Date(product.productDealEndsAt).getTime() > Date.now()
			? product.productDealEndsAt
			: null;
	const itemOptions = groups.map((group) => ({ optionGroup: group, optionValue: selected[group] ?? '' }));

	/** LIFECYCLES **/
	useEffect(() => {
		setSelected(getDefaultOptions(product));
		setQuantity(1);
		// only a different product starts over, a live stock change keeps the choices
		// eslint-disable-next-line react-hooks/exhaustive-deps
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
	}, [quantity, variant.stock]);

	/** HANDLERS **/
	const galleryOf = (e: React.MouseEvent<HTMLElement>) =>
		e.currentTarget
			.closest('.product-info')
			?.parentElement?.querySelector('.product-gallery .main-image') as HTMLElement | null;

	const buyNowHandler = async () => {
		await addToCart(product, quantity, selected);
		await router.push(user?._id ? '/checkout' : '/cart');
	};

	const shareHandler = async () => {
		const url = `${window.location.origin}/shop/detail?id=${product._id}`;
		if (navigator.share) {
			// closing the share sheet rejects, that is not an error
			await navigator.share({ title: product.productTitle, url }).catch(() => undefined);
			return;
		}
		await navigator.clipboard.writeText(url);
		await sweetTopSmallSuccessAlert('Link copied', 800);
	};

	return (
		<Stack className={`product-info ${className}`}>
			<Box className={'info-top'}>
				<Link href={`/shop?brand=${encodeURIComponent(product.productBrand)}`}>{product.productBrand}</Link>
				{product.productReviews > 0 && (
					<a href={short ? `/shop/detail?id=${product._id}#reviews` : '#reviews'}>
						<RatingStars value={product.productRating} />
						{product.productRating.toFixed(1)}{' '}
						<em>{t('{{n}} reviews', { n: product.productReviews })}</em>
					</a>
				)}
			</Box>
			<h1 className={'title'}>{product.productTitle}</h1>

			<Box className={'price-line'}>
				<PriceTag price={variant.price} salePrice={variant.salePrice} size="large" />
				{saved > 0 && <span className={'discount'}>{t('You save {{amount}}', { amount: money(saved) })}</span>}
			</Box>
			{deal && !!variant.salePrice && (
				<p className={'deal-line'}>
					{t('This price ends in')} <CountdownTimer endsAt={deal} />
				</p>
			)}

			{groups.map((group) => (
				<fieldset key={group} className={'option-box'}>
					<legend>
						{t(groupLabel[group])}: <b>{selected[group]}</b>
					</legend>
					<Box className={group === ProductOptionGroup.COLOR ? 'swatches' : 'pills'}>
						{product.productOptions
							.filter((ele) => ele.optionGroup === group)
							.map((ele) => (
								<button
									key={ele.optionValue}
									type="button"
									title={ele.optionValue}
									aria-label={ele.optionStock < 1 ? `${ele.optionValue}, ${t('Sold out')}` : ele.optionValue}
									aria-pressed={selected[group] === ele.optionValue}
									className={selected[group] === ele.optionValue ? 'active' : ''}
									disabled={ele.optionStock < 1}
									onClick={() => setSelected({ ...selected, [group]: ele.optionValue })}
								>
									{group === ProductOptionGroup.COLOR ? (
										<span style={{ background: ele.optionHex ?? '#b4bac4' }} />
									) : (
										<>
											{ele.optionValue}
											{!!ele.optionPriceDelta && <em>+{money(ele.optionPriceDelta)}</em>}
										</>
									)}
								</button>
							))}
					</Box>
				</fieldset>
			))}

			<p className={`stock-line ${soldOut ? 'out' : variant.stock <= LOW_STOCK ? 'low' : ''}`} aria-live={'polite'}>
				{soldOut
					? t('Sold out right now')
					: variant.stock <= LOW_STOCK
						? t('Only {{n}} left', { n: variant.stock })
						: t('In stock, ready to ship')}
			</p>

			<Box className={'buy-line'} ref={buyLineRef}>
				{soldOut ? (
					<AlertButton productId={product._id} alertType={AlertType.RESTOCK} big />
				) : (
					<>
						<QuantityStepper value={quantity} max={variant.stock} onChange={setQuantity} />
						<Button
							variant="contained"
							className={'add-cart'}
							onClick={(e) => addToCart(product, quantity, selected, galleryOf(e))}
						>
							{t('Add to cart')}
						</Button>
						<Button variant="outlined" className={'buy-now'} onClick={buyNowHandler}>
							{t('Buy now')}
						</Button>
					</>
				)}
			</Box>

			<Box className={'action-line'}>
				{likeProductHandler && (
					<button type="button" aria-pressed={liked} onClick={() => likeProductHandler(user, product._id)}>
						{liked ? <FavoriteRoundedIcon className={'liked'} /> : <FavoriteBorderRoundedIcon />}
						{liked ? t('Saved') : t('Save')}
					</button>
				)}
				<button type="button" aria-pressed={compared} onClick={() => toggleCompare(product._id)}>
					<SyncAltRoundedIcon />
					{compared ? t('In compare') : t('Compare')}
				</button>
				<button type="button" onClick={shareHandler}>
					<IosShareRoundedIcon />
					{t('Share')}
				</button>
				<button
					type="button"
					onClick={() =>
						assistantVar({ open: true, productId: product._id, productTitle: product.productTitle })
					}
				>
					<AutoAwesomeRoundedIcon />
					{t('Ask about it')}
				</button>
			</Box>

			{short ? (
				<Link href={`/shop/detail?id=${product._id}`} className={'full-link'}>
					{t('See all details')}
				</Link>
			) : (
				<>
					{!soldOut && <AlertButton productId={product._id} alertType={AlertType.PRICE_DROP} />}
					{!soldOut && <DeliveryInfo productId={product._id} itemOptions={itemOptions} />}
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
									<em>{t('Sold by')}</em>
									<strong>{product.memberData.memberStoreName}</strong>
								</span>
							</Link>
							<FollowButton
								storeId={product.memberId}
								initialFollowers={product.memberData.memberFollowers ?? 0}
								size="small"
							/>
						</Box>
					)}
				</>
			)}

			{stickyBar && (
				<Portal>
					<Box className={`sticky-buy-bar ${barShown ? 'shown' : ''}`} aria-hidden={!barShown}>
						<AppImage src={product.productImages[0]} alt={''} width={96} height={96} sizes={'48px'} />
						<Box className={'bar-text'}>
							<span className={'bar-title'}>{product.productTitle}</span>
							<PriceTag price={variant.price} salePrice={variant.salePrice} />
						</Box>
						<Button
							variant="contained"
							className={'add-cart'}
							disabled={soldOut}
							tabIndex={barShown ? 0 : -1}
							onClick={(e) => addToCart(product, quantity, selected, e.currentTarget.closest('.sticky-buy-bar'))}
						>
							{soldOut ? t('Sold out') : t('Add to cart')}
						</Button>
					</Box>
				</Portal>
			)}
		</Stack>
	);
};

export default ProductInfo;
