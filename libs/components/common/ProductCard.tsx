import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { useReactiveVar } from '@apollo/client';
import { useTranslation } from 'next-i18next/pages';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded';
import SyncAltRoundedIcon from '@mui/icons-material/SyncAltRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import { Product } from '../../types/product/product';
import { compareVar, userVar } from '../../../apollo/store';
import { addToCart, getDiscountPercent, toggleCompare } from '../../shop';
import { openProduct, resetTilt, tiltCard } from '../../motion';
import { LOW_STOCK_LIMIT } from '../../config';
import { T } from '../../types/common';
import PriceTag from './PriceTag';
import ProductBadge from './ProductBadge';
import AppImage from './AppImage';

interface ProductCardProps {
	product: Product;
	likeProductHandler?: (user: T, id: string) => void;
	quickViewHandler?: (product: Product) => void;
	/** "list" puts the photo on the left and shows the description line **/
	layout?: 'grid' | 'list';
	priority?: boolean;
}

const ADDED_TIME = 1600;

/** one product everywhere in the store. Rating, discount and stock are what the server says, nothing is made up **/
const ProductCard = ({
	product,
	likeProductHandler,
	quickViewHandler,
	layout = 'grid',
	priority = false,
}: ProductCardProps) => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const compareList = useReactiveVar(compareVar);
	const cardRef = useRef<HTMLElement>(null);
	const [loaded, setLoaded] = useState<boolean>(false);
	const [added, setAdded] = useState<boolean>(false);
	const liked = !!product.meLiked?.[0]?.myFavorite;
	const compared = compareList.includes(product._id);
	const soldOut = product.productStock < 1;
	const discount = getDiscountPercent(product);
	const link = `/shop/detail?id=${product._id}`;
	const sizes =
		layout === 'list'
			? '(max-width: 599px) 34vw, 240px'
			: '(max-width: 599px) 50vw, (max-width: 899px) 33vw, (max-width: 1199px) 25vw, 320px';

	/** LIFECYCLES **/
	useEffect(() => {
		if (!added) return;
		const timer = setTimeout(() => setAdded(false), ADDED_TIME);
		return () => clearTimeout(timer);
	}, [added]);

	/** HANDLERS **/
	const openHandler = (e: React.MouseEvent<HTMLElement>) => {
		// new tab and new window keep working like on every link
		if (e.metaKey || e.ctrlKey || e.shiftKey) return;
		e.preventDefault();
		openProduct(router, product, cardRef.current).then();
	};

	const addHandler = async () => {
		setAdded(true);
		await addToCart(product, 1, undefined, cardRef.current);
	};

	return (
		<article
			ref={cardRef}
			className={`product-card ${layout === 'list' ? 'list' : 'tilt'} ${soldOut ? 'is-sold-out' : ''}`}
			onPointerMove={layout === 'grid' ? tiltCard : undefined}
			onPointerLeave={layout === 'grid' ? resetTilt : undefined}
		>
			<div className={'photo-box'}>
				<a
					href={link}
					className={`image-box ${loaded ? '' : 'pending'}`}
					tabIndex={-1}
					aria-hidden
					onClick={openHandler}
				>
					<AppImage
						src={product.productImages[0]}
						alt={''}
						sizes={sizes}
						priority={priority}
						className={loaded ? 'loaded' : ''}
						onLoad={() => setLoaded(true)}
					/>
					{product.productImages[1] && (
						<AppImage src={product.productImages[1]} alt={''} sizes={sizes} className={'second'} />
					)}
				</a>
				<ProductBadge product={product} />
				<div className={'card-tools'}>
					<button
						type="button"
						className={`card-action like ${liked ? 'liked' : ''}`}
						aria-pressed={liked}
						aria-label={t('Wishlist') as string}
						title={t('Wishlist') as string}
						onClick={() => likeProductHandler?.(user, product._id)}
					>
						{liked ? <FavoriteRoundedIcon /> : <FavoriteBorderRoundedIcon />}
					</button>
					<button
						type="button"
						className={`card-action compare ${compared ? 'chosen' : ''}`}
						aria-pressed={compared}
						aria-label={t('Compare') as string}
						title={t('Compare') as string}
						onClick={() => toggleCompare(product._id)}
					>
						<SyncAltRoundedIcon />
					</button>
				</div>
				{quickViewHandler && (
					<button type="button" className={'quick-btn'} onClick={() => quickViewHandler(product)}>
						{t('Quick view')}
					</button>
				)}
			</div>

			<div className={'card-text'}>
				<div className={'card-top'}>
					<span className={'brand'}>{product.productBrand}</span>
					{product.productReviews > 0 && (
						<span className={'rating'} aria-label={t('{{n}} out of 5', { n: product.productRating }) as string}>
							<StarRoundedIcon /> {product.productRating.toFixed(1)} <em>({product.productReviews})</em>
						</span>
					)}
				</div>
				<a href={link} className={'title'} onClick={openHandler}>
					{product.productTitle}
				</a>
				{layout === 'list' && (
					<p className={'desc'}>
						{product.productTags.map((tag) => t(tag)).join(', ')} {t('· Sold by')} {product.memberData?.memberStoreName}
					</p>
				)}
				<div className={'card-bottom'}>
					<div className={'price-box'}>
						<PriceTag price={product.productPrice} salePrice={product.productSalePrice} />
						{discount > 0 && <span className={'discount'}>-{discount}%</span>}
					</div>
					<button
						type="button"
						className={`add-btn ${added ? 'added' : ''}`}
						disabled={soldOut}
						aria-label={`${t('Add to cart')}: ${product.productTitle}`}
						title={t('Add to cart') as string}
						onClick={addHandler}
					>
						{added ? <CheckRoundedIcon /> : <AddRoundedIcon />}
						<span>{added ? t('Added') : t('Add to cart')}</span>
					</button>
				</div>
				<span className={`stock ${soldOut ? 'out' : product.productStock <= LOW_STOCK_LIMIT ? 'low' : ''}`}>
					{soldOut
						? t('Sold out')
						: product.productStock <= LOW_STOCK_LIMIT
							? t('Only {{n}} left', { n: product.productStock })
							: t('In Stock')}
				</span>
			</div>
		</article>
	);
};

export default ProductCard;
