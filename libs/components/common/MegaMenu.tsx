import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next/pages';
import { Box } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { GET_BRANDS, GET_PRODUCTS } from '../../../apollo/user/query';
import { Brand } from '../../types/brand/brand';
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

/** "All products" panel: categories in groups, brands, collections and the best products of the category under the mouse **/
const MegaMenu = ({ categories, onClose }: MegaMenuProps) => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const groups = useMemo(() => groupCategories(categories), [categories]);
	const [active, setActive] = useState<Category | null>(null);

	/** APOLLO REQUESTS **/
	const { data: brandsData } = useQuery(GET_BRANDS, { fetchPolicy: 'cache-first' });
	const brands: Brand[] = (brandsData?.getBrands ?? []).slice(0, 10);
	const { data, previousData } = useQuery(GET_PRODUCTS, {
		fetchPolicy: 'cache-first',
		variables: {
			input: {
				page: 1,
				limit: 3,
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

			{brands.length > 0 && (
				<Box className={'mega-brands'}>
					<Box className={'container'}>
						<h4>{t('Popular brands')}</h4>
						{brands.map((brand) => (
							<Link key={brand.brandName} href={`/shop?brand=${encodeURIComponent(brand.brandName)}`} onClick={onClose}>
								{brand.brandName}
							</Link>
						))}
					</Box>
				</Box>
			)}
		</Box>
	);
};

export default MegaMenu;
