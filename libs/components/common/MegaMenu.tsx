import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next/pages';
import { Box } from '@mui/material';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { GET_PRODUCTS } from '../../../apollo/user/query';
import { assistantVar } from '../../../apollo/store';
import { Category } from '../../types/category/category';
import { Product } from '../../types/product/product';
import { Direction } from '../../enums/common.enum';
import { collections, groupCategories } from '../../content';
import { openProduct } from '../../motion';
import AppImage from './AppImage';
import PriceTag from './PriceTag';

interface MegaMenuProps {
	categories: Category[];
	onClose: () => void;
}

const services: { label: string; href: string }[] = [
	{ label: 'Track Order', href: '/track-order' },
	{ label: 'Compare', href: '/compare' },
	{ label: 'Stories', href: '/blog' },
	{ label: 'Support', href: '/cs' },
];

/** "Shop" panel: categories in groups, collections, the best products of the category under the mouse, and the service pages **/
const MegaMenu = ({ categories, onClose }: MegaMenuProps) => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const groups = useMemo(() => groupCategories(categories), [categories]);
	const [active, setActive] = useState<Category | null>(null);

	/** APOLLO REQUESTS **/
	const { data, previousData } = useQuery(GET_PRODUCTS, {
		fetchPolicy: 'cache-first',
		variables: {
			input: {
				page: 1,
				limit: 2,
				sort: 'productRank',
				direction: Direction.DESC,
				search: active ? { categoryId: active._id } : {},
			},
		},
	});
	const products: Product[] = (data ?? previousData)?.getProducts?.list ?? [];

	/** HANDLERS **/
	const productHandler = async (e: React.MouseEvent<HTMLElement>, product: Product) => {
		e.preventDefault();
		const row = e.currentTarget;
		await openProduct(router, product, row);
		onClose();
	};

	return (
		<Box className={'mega-menu'} id={'mega-menu'}>
			<Box className={'container'}>
				<Box className={'mega-groups'}>
					{groups.map((group) => (
						<Box key={group.label} className={'mega-group'}>
							<h4>{t(group.label)}</h4>
							{group.categories.map((category) => (
								<Link
									key={category._id}
									href={`/shop?category=${category._id}`}
									className={active?._id === category._id ? 'active' : ''}
									onMouseEnter={() => setActive(category)}
									onFocus={() => setActive(category)}
									onClick={onClose}
								>
									{t(category.categoryName)}
									<em>{category.categoryProducts || ''}</em>
								</Link>
							))}
						</Box>
					))}
					<Box className={'mega-group'}>
						<h4>{t('Collections')}</h4>
						{collections.map((ele) => (
							<Link key={ele.href} href={ele.href} onClick={onClose}>
								{t(ele.label)}
							</Link>
						))}
					</Box>
				</Box>

				<Box className={'mega-featured'}>
					<h4>{active ? t(active.categoryName) : t('Popular right now')}</h4>
					{products.map((product) => (
						<a
							key={product._id}
							href={`/shop/detail?id=${product._id}`}
							className={'mega-product'}
							onClick={(e) => productHandler(e, product)}
						>
							<span className={'photo'}>
								<AppImage src={product.productImages[0]} alt={''} sizes={'96px'} />
							</span>
							<span className={'text'}>
								<b>{product.productTitle}</b>
								<PriceTag price={product.productPrice} salePrice={product.productSalePrice} />
							</span>
						</a>
					))}
					{data && products.length === 0 && <p className={'mega-empty'}>{t('No products here yet.')}</p>}
					<Link href={active ? `/shop?category=${active._id}` : '/shop'} className={'mega-all'} onClick={onClose}>
						{t('See all')} <ArrowForwardRoundedIcon />
					</Link>
				</Box>
			</Box>

			<Box className={'mega-services'}>
				<Box className={'container'}>
					{services.map((ele) => (
						<Link key={ele.href} href={ele.href} onClick={onClose}>
							{t(ele.label)}
						</Link>
					))}
					<button
						type="button"
						onClick={() => {
							onClose();
							assistantVar({ open: true });
						}}
					>
						<AutoAwesomeOutlinedIcon /> {t('Ask Clicon')}
					</button>
				</Box>
			</Box>
		</Box>
	);
};

export default MegaMenu;
