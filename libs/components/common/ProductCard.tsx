import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { useReactiveVar } from '@apollo/client';
import { Button, IconButton, Stack, Tooltip } from '@mui/material';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { Product } from '../../types/product/product';
import { userVar } from '../../../apollo/store';
import { addToCart } from '../../shop';
import { openProduct, resetTilt, tiltCard } from '../../motion';
import { T } from '../../types/common';
import PriceTag from './PriceTag';
import RatingStars from './RatingStars';
import ProductBadge from './ProductBadge';
import AppImage from './AppImage';
import { useTranslation } from 'next-i18next/pages';

interface ProductCardProps {
	product: Product;
	likeProductHandler?: (user: T, id: string) => void;
	quickViewHandler?: (product: Product) => void;
	big?: boolean;
}

const ProductCard = ({ product, likeProductHandler, quickViewHandler, big = false }: ProductCardProps) => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const liked = !!product?.meLiked?.[0]?.myFavorite;
	const [loaded, setLoaded] = useState<boolean>(false);
	const cardOf = (e: React.MouseEvent<HTMLElement>) => e.currentTarget.closest('.product-card') as HTMLElement | null;
	const openHandler = (e: React.MouseEvent<HTMLElement>) => openProduct(router, product, cardOf(e));

	const image = (
		<AppImage
			src={product.productImages[0]}
			alt={product.productTitle}
			sizes={big ? '(max-width: 1199px) 100vw, 420px' : '(max-width: 599px) 50vw, (max-width: 1199px) 25vw, 240px'}
			className={loaded ? 'loaded' : ''}
			onLoad={() => setLoaded(true)}
		/>
	);

	const likeButton = (
		<Tooltip title={t('Wishlist')}>
			<IconButton
				className={`card-action ${liked ? 'liked' : ''}`}
				onClick={(e) => {
					e.stopPropagation();
					likeProductHandler && likeProductHandler(user, product._id);
				}}
			>
				{liked ? <FavoriteRoundedIcon /> : <FavoriteBorderRoundedIcon />}
			</IconButton>
		</Tooltip>
	);
	const quickButton = (
		<Tooltip title={t('Quick view')}>
			<IconButton
				className={'card-action'}
				onClick={(e) => {
					e.stopPropagation();
					quickViewHandler ? quickViewHandler(product) : openHandler(e);
				}}
			>
				<VisibilityOutlinedIcon />
			</IconButton>
		</Tooltip>
	);

	if (big) {
		return (
			<Stack className={'product-card big tilt'} onPointerMove={tiltCard} onPointerLeave={resetTilt}>
				<ProductBadge product={product} />
				<div className={`image-box ${loaded ? '' : 'pending'}`} onClick={openHandler}>
					{image}
				</div>
				<RatingStars value={product.productRating} count={product.productReviews} />
				<p className={'title big'} onClick={openHandler}>
					{product.productTitle}
				</p>
				<PriceTag price={product.productPrice} salePrice={product.productSalePrice} size="medium" />
				<p className={'desc'}>
					{product.productTags.join(', ')} {t('· Sold by')} {product.memberData?.memberStoreName}
				</p>
				<Stack className={'big-actions'}>
					{likeButton}
					<Button
						variant="contained"
						className={'add-btn'}
						startIcon={<ShoppingCartOutlinedIcon />}
						onClick={(e) => addToCart(product, 1, undefined, cardOf(e))}
						disabled={product.productStock < 1}
					>
						{t('ADD TO CART')}
					</Button>
					{quickButton}
				</Stack>
			</Stack>
		);
	}

	return (
		<Stack className={'product-card tilt'} onClick={openHandler} onPointerMove={tiltCard} onPointerLeave={resetTilt}>
			<ProductBadge product={product} />
			<div className={`image-box ${loaded ? '' : 'pending'}`}>
				{image}
				<div className={'hover-actions'}>
					{likeButton}
					<Tooltip title={t('Add to cart')}>
						<IconButton
							className={'card-action'}
							onClick={(e) => {
								e.stopPropagation();
								addToCart(product, 1, undefined, cardOf(e));
							}}
						>
							<ShoppingCartOutlinedIcon />
						</IconButton>
					</Tooltip>
					{quickButton}
				</div>
			</div>
			<RatingStars value={product.productRating} count={product.productReviews} />
			<p className={'title'}>{product.productTitle}</p>
			<PriceTag price={product.productPrice} salePrice={product.productSalePrice} />
		</Stack>
	);
};

export default ProductCard;
