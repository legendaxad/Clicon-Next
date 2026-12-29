import React, { useEffect, useState } from 'react';
import { useReactiveVar } from '@apollo/client';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded';
import { userVar } from '../../../../apollo/store';
import { Product } from '../../../types/product/product';
import { addToCart, getDiscountPercent, getFinalPrice } from '../../../shop';
import useLikeProduct from '../../../hooks/useLikeProduct';
import { useMoney } from '../../common/PriceTag';
import useDesignText from './useDesignText';

/** the working shop parts all five designs share. They bring no look of their own, each design styles them **/

export const productLink = (product?: Product) => (product ? `/shop/detail?id=${product._id}` : '/shop');

interface PartProps {
	product?: Product;
	className?: string;
}

/** price in the currency picked in the top bar, with the old one when it is reduced **/
export const Price = ({ product, className }: PartProps) => {
	const { t } = useDesignText();
	const money = useMoney();
	if (!product) return <span className={className}>&nbsp;</span>;
	return (
		<span className={className}>
			<b>{money(getFinalPrice(product))}</b>
			{getDiscountPercent(product) > 0 && (
				<>
					{' '}
					<del aria-label={`${t('Before')} ${money(product.productPrice)}`}>{money(product.productPrice)}</del>
				</>
			)}
		</span>
	);
};

const ADDED_TIME = 1600;

interface AddButtonProps extends PartProps {
	/** the picture that flies into the cart is looked up inside this parent **/
	from?: string;
	label?: string;
	icon?: React.ReactNode;
}

/** puts the product in the real cart with its default options **/
export const AddButton = ({ product, className, from, label, icon }: AddButtonProps) => {
	const { t } = useDesignText();
	const [added, setAdded] = useState<boolean>(false);
	const soldOut = !!product && product.productStock < 1;

	/** LIFECYCLES **/
	useEffect(() => {
		if (!added) return;
		const timer = setTimeout(() => setAdded(false), ADDED_TIME);
		return () => clearTimeout(timer);
	}, [added]);

	/** HANDLERS **/
	const addHandler = async (e: React.MouseEvent<HTMLButtonElement>) => {
		if (!product) return;
		const source = from ? e.currentTarget.closest(from) : null;
		setAdded(true);
		await addToCart(product, 1, undefined, source);
	};

	return (
		<button
			type="button"
			className={className}
			disabled={!product || soldOut}
			data-added={added || undefined}
			aria-label={product ? `${t('Add to cart')}: ${product.productTitle}` : undefined}
			onClick={addHandler}
		>
			{icon}
			<span>{soldOut ? t('Sold out') : added ? t('Added') : (label ?? t('Add to cart'))}</span>
		</button>
	);
};

interface LikeButtonProps extends PartProps {
	refetch: () => Promise<unknown>;
}

/** heart: the wishlist of the signed-in member, guests are asked to sign in **/
export const LikeButton = ({ product, className, refetch }: LikeButtonProps) => {
	const { t } = useDesignText();
	const user = useReactiveVar(userVar);
	const likeProductHandler = useLikeProduct(async () => {
		await refetch();
	});
	const liked = !!product?.meLiked?.[0]?.myFavorite;

	return (
		<button
			type="button"
			className={className}
			disabled={!product}
			aria-pressed={liked}
			aria-label={product ? `${t('Wishlist')}: ${product.productTitle}` : undefined}
			onClick={() => product && likeProductHandler(user, product._id)}
		>
			{liked ? <FavoriteRoundedIcon /> : <FavoriteBorderRoundedIcon />}
		</button>
	);
};

/** shown in place of products when the API does not answer **/
export const LoadFailed = ({ refetch, className }: { refetch: () => Promise<unknown>; className?: string }) => {
	const { t } = useDesignText();
	return (
		<div className={className} role={'alert'}>
			<p>{t('The products did not load.')}</p>
			<button type="button" onClick={() => refetch().catch(() => undefined)}>
				{t('Try again')}
			</button>
		</div>
	);
};
