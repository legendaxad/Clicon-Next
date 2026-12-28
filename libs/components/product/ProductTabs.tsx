import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Box, Stack } from '@mui/material';
import { useTranslation } from 'next-i18next/pages';
import { Product } from '../../types/product/product';
import { ProductOptionGroup } from '../../enums/product.enum';
import ProductReviews from './ProductReviews';

type TabKey = 'about' | 'specs' | 'reviews';

const groupLabel: { [key: string]: string } = {
	[ProductOptionGroup.COLOR]: 'Color',
	[ProductOptionGroup.SIZE]: 'Size',
	[ProductOptionGroup.MEMORY]: 'Memory',
	[ProductOptionGroup.STORAGE]: 'Storage',
};

/** description, specifications and reviews. #reviews in the address opens the reviews **/
const ProductTabs = ({ product }: { product: Product }) => {
	const { t } = useTranslation('common');
	const [active, setActive] = useState<TabKey>('about');
	const boxRef = useRef<HTMLDivElement>(null);
	const groups = Array.from(new Set(product.productOptions.map((ele) => ele.optionGroup)));
	const tabs: { key: TabKey; label: string }[] = [
		{ key: 'about', label: t('Description') },
		{ key: 'specs', label: t('Specifications') },
		{ key: 'reviews', label: t('Reviews ({{n}})', { n: product.productReviews }) },
	];
	const specs: { name: string; value: string }[] = [
		{ name: t('Brand'), value: product.productBrand },
		{ name: t('Category'), value: t(product.categoryData?.categoryName ?? '-') },
		...product.productSpecs.map((ele) => ({ name: ele.specName, value: ele.specValue })),
		...groups.map((group) => ({
			name: t(groupLabel[group]) as string,
			value: product.productOptions
				.filter((ele) => ele.optionGroup === group)
				.map((ele) => ele.optionValue)
				.join(', '),
		})),
		{ name: t('Sku'), value: product.productSku },
	];

	/** LIFECYCLES **/
	useEffect(() => {
		const hashHandler = () => {
			if (window.location.hash !== '#reviews') return;
			setActive('reviews');
			boxRef.current?.scrollIntoView({ behavior: 'smooth' });
		};
		hashHandler();
		window.addEventListener('hashchange', hashHandler);
		return () => window.removeEventListener('hashchange', hashHandler);
	}, []);

	return (
		<Stack className={'product-tabs'} ref={boxRef}>
			<Box className={'tab-head'} role={'tablist'}>
				{tabs.map((tab) => (
					<button
						key={tab.key}
						type="button"
						role={'tab'}
						id={`tab-${tab.key}`}
						aria-controls={`panel-${tab.key}`}
						aria-selected={tab.key === active}
						className={tab.key === active ? 'active' : ''}
						onClick={() => setActive(tab.key)}
					>
						{tab.label}
					</button>
				))}
			</Box>
			<Box className={'tab-body'} role={'tabpanel'} id={`panel-${active}`} aria-labelledby={`tab-${active}`}>
				{active === 'about' && (
					<Box className={'description'}>
						<p>{product.productDesc || t('No description yet.')}</p>
						{product.productTags.length > 0 && (
							<Box className={'tags'}>
								{product.productTags.map((tag) => (
									<Link key={tag} href={`/shop?tag=${encodeURIComponent(tag)}`}>
										{t(tag)}
									</Link>
								))}
							</Box>
						)}
					</Box>
				)}
				{active === 'specs' && (
					<dl className={'specs'}>
						{specs.map((ele) => (
							<div key={ele.name}>
								<dt>{ele.name}</dt>
								<dd>{ele.value}</dd>
							</div>
						))}
					</dl>
				)}
				{active === 'reviews' && <ProductReviews product={product} />}
			</Box>
		</Stack>
	);
};

export default ProductTabs;
