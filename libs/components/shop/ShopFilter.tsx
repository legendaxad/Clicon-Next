import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { Box, Button, Checkbox, Divider, FormControlLabel, Radio, Slider, Stack } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import { GET_CATEGORIES } from '../../../apollo/user/query';
import { Category } from '../../types/category/category';
import { ProductsInquiry } from '../../types/product/product.input';
import { useMoney } from '../common/PriceTag';
import { useTranslation } from 'next-i18next/pages';
import AppImage from '../common/AppImage';

export const PRICE_MAX = 10000;
export const popularBrands = [
	'Apple',
	'Google',
	'Microsoft',
	'Samsung',
	'Dell',
	'HP',
	'Symphony',
	'Xiaomi',
	'Sony',
	'Panasonic',
	'LG',
	'Intel',
	'One Plus',
];
export const popularTags = [
	'Game',
	'iPhone',
	'TV',
	'Asus Laptops',
	'Macbook',
	'SSD',
	'Graphics Card',
	'Power Bank',
	'Smart TV',
	'Speaker',
	'Tablet',
	'Microwave',
	'Samsung',
];
const priceRanges = [
	{ label: 'All Price', start: 0, end: PRICE_MAX },
	{ label: 'Under $20', start: 0, end: 20 },
	{ label: '$25 to $100', start: 25, end: 100 },
	{ label: '$100 to $300', start: 100, end: 300 },
	{ label: '$300 to $500', start: 300, end: 500 },
	{ label: '$500 to $1,000', start: 500, end: 1000 },
	{ label: '$1,000 to $10,000', start: 1000, end: 10000 },
];

interface ShopFilterProps {
	searchFilter: ProductsInquiry;
	setFilter: (filter: ProductsInquiry) => void;
}

/** left column of screen 07 **/
const ShopFilter = ({ searchFilter, setFilter }: ShopFilterProps) => {
	const { t } = useTranslation('common');
	const money = useMoney();
	const search = searchFilter.search;
	const range = search.pricesRange ?? { start: 0, end: PRICE_MAX };
	const [sliderValue, setSliderValue] = useState<number[]>([range.start, range.end]);

	/** APOLLO REQUESTS **/
	const { data } = useQuery(GET_CATEGORIES, { fetchPolicy: 'cache-first' });
	const categories: Category[] = data?.getCategories ?? [];

	/** LIFECYCLES **/
	useEffect(() => {
		setSliderValue([range.start, range.end]);
	}, [range.start, range.end]);

	/** HANDLERS **/
	const changeSearch = (patch: Partial<ProductsInquiry['search']>) => {
		const next = { ...search, ...patch };
		Object.keys(next).forEach((key) => {
			// @ts-ignore
			const value = next[key];
			// @ts-ignore
			if (value === undefined || (Array.isArray(value) && !value.length)) delete next[key];
		});
		setFilter({ ...searchFilter, page: 1, search: next });
	};

	const priceHandler = (start: number, end: number) => {
		if (start <= 0 && end >= PRICE_MAX) changeSearch({ pricesRange: undefined });
		else changeSearch({ pricesRange: { start, end } });
	};

	const toggleList = (list: string[] | undefined, value: string) => {
		const current = list ?? [];
		return current.includes(value) ? current.filter((ele) => ele !== value) : [...current, value];
	};

	return (
		<Stack className={'shop-filter'}>
			<Box className={'filter-block'}>
				<h4>{t('CATEGORY')}</h4>
				<FormControlLabel
					control={<Radio size="small" checked={!search.categoryId} />}
					label={t('All Category')}
					onChange={() => changeSearch({ categoryId: undefined })}
				/>
				{categories.map((category) => (
					<FormControlLabel
						key={category._id}
						control={<Radio size="small" checked={search.categoryId === category._id} />}
						label={t(category.categoryName)}
						onChange={() => changeSearch({ categoryId: category._id })}
					/>
				))}
			</Box>
			<Divider />

			<Box className={'filter-block'}>
				<h4>{t('PRICE RANGE')}</h4>
				<Slider
					value={sliderValue}
					min={0}
					max={PRICE_MAX}
					step={10}
					onChange={(e, value) => setSliderValue(value as number[])}
					onChangeCommitted={(e, value) => priceHandler((value as number[])[0], (value as number[])[1])}
				/>
				<Box className={'price-inputs'}>
					<input
						type="number"
						placeholder={t('Min price')}
						value={range.start || ''}
						onChange={(e) => priceHandler(Number(e.target.value) || 0, range.end)}
					/>
					<input
						type="number"
						placeholder={t('Max price')}
						value={range.end >= PRICE_MAX ? '' : range.end}
						onChange={(e) => priceHandler(range.start, Number(e.target.value) || PRICE_MAX)}
					/>
				</Box>
				{priceRanges.map((ele) => (
					<FormControlLabel
						key={ele.label}
						control={<Radio size="small" checked={range.start === ele.start && range.end === ele.end} />}
						label={t(ele.label)}
						onChange={() => priceHandler(ele.start, ele.end)}
					/>
				))}
			</Box>
			<Divider />

			<Box className={'filter-block'}>
				<h4>{t('POPULAR BRANDS')}</h4>
				<Box className={'brand-grid'}>
					{popularBrands.map((brand) => (
						<FormControlLabel
							key={brand}
							control={<Checkbox size="small" checked={!!search.brandList?.includes(brand)} />}
							label={brand}
							onChange={() => changeSearch({ brandList: toggleList(search.brandList, brand) })}
						/>
					))}
				</Box>
			</Box>
			<Divider />

			<Box className={'filter-block'}>
				<h4>{t('POPULAR TAG')}</h4>
				<Box className={'tag-list'}>
					{popularTags.map((tag) => (
						<span
							key={tag}
							className={`tag ${search.tagList?.includes(tag) ? 'active' : ''}`}
							onClick={() => changeSearch({ tagList: toggleList(search.tagList, tag) })}
						>
							{tag}
						</span>
					))}
				</Box>
			</Box>

			<Box className={'filter-banner'}>
				<AppImage src="/img/banner/macbook.jpg" alt="Macbook" sizes={'312px'} />
				<h3>{t('Heavy on Features. Light on Price.')}</h3>
				<p>
					{t('Only for:')}{' '}
					<span className={'yellow'}>
						{money(1999)} {t('USD')}
					</span>
				</p>
				<Link href={'/shop?text=macbook'}>
					<Button variant="contained" fullWidth startIcon={<ShoppingCartOutlinedIcon />}>
						{t('ADD TO CART')}
					</Button>
				</Link>
				<Link href={'/shop?text=macbook'}>
					<Button variant="outlined" fullWidth endIcon={<ArrowForwardRoundedIcon />}>
						{t('VIEW DETAILS')}
					</Button>
				</Link>
			</Box>
		</Stack>
	);
};

export default ShopFilter;
