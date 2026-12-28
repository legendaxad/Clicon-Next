import React, { useEffect, useState } from 'react';
import { Box, Checkbox, Slider, Stack, Switch } from '@mui/material';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import { useTranslation } from 'next-i18next/pages';
import { FacetCount, ProductFacets } from '../../types/product/product';
import { ProductsInquiry } from '../../types/product/product.input';
import { changeSearch, PRICE_LIMIT, toggleValue } from '../../shopFilter';
import { useMoney } from '../common/PriceTag';

const SHORT_LIST = 7;

interface ShopFilterProps {
	filter: ProductsInquiry;
	facets?: ProductFacets;
	setFilter: (filter: ProductsInquiry) => void;
}

interface FacetListProps {
	title: string;
	list: FacetCount[];
	chosen: string[];
	pickHandler: (key: string) => void;
}

/** check boxes with counts; long lists start short, the chosen ones are always there **/
const FacetList = ({ title, list, chosen, pickHandler }: FacetListProps) => {
	const { t } = useTranslation('common');
	const [all, setAll] = useState<boolean>(false);
	const missing = chosen.filter((key) => !list.some((ele) => ele.key === key)).map((key) => ({ key, count: 0 }));
	const full: FacetCount[] = [...missing, ...list];
	const shown = all ? full : full.filter((ele, index) => index < SHORT_LIST || chosen.includes(ele.key));
	if (!full.length) return null;

	return (
		<fieldset className={'filter-block'}>
			<legend>{title}</legend>
			{shown.map((ele) => (
				<label key={ele.key} className={'facet'}>
					<Checkbox size="small" checked={chosen.includes(ele.key)} onChange={() => pickHandler(ele.key)} />
					<span>{t(ele.key)}</span>
					<em>{ele.count}</em>
				</label>
			))}
			{full.length > SHORT_LIST && (
				<button type="button" className={'more'} aria-expanded={all} onClick={() => setAll(!all)}>
					{all ? t('Show less') : t('Show all {{n}}', { n: full.length })}
				</button>
			)}
		</fieldset>
	);
};

/** left column of the shop. Every choice and number comes from the products that match right now **/
const ShopFilter = ({ filter, facets, setFilter }: ShopFilterProps) => {
	const { t } = useTranslation('common');
	const money = useMoney();
	const { search } = filter;
	const low = Math.floor(facets?.minPrice ?? 0);
	const high = Math.max(Math.ceil(facets?.maxPrice ?? 0), low + 1);
	const start = Math.min(Math.max(search.pricesRange?.start ?? low, low), high);
	const end = Math.min(Math.max(search.pricesRange?.end ?? high, low), high);
	const [price, setPrice] = useState<number[]>([start, end]);

	/** LIFECYCLES **/
	useEffect(() => {
		setPrice([start, end]);
	}, [start, end]);

	/** HANDLERS **/
	const priceHandler = (from: number, to: number) => {
		const pricesRange =
			from <= low && to >= high ? undefined : { start: Math.max(from, 0), end: to >= high ? PRICE_LIMIT : to };
		setFilter(changeSearch(filter, { pricesRange }));
	};

	return (
		<Stack className={'shop-filter'}>
			{!!facets?.categories.length && (
				<nav className={'filter-block categories'} aria-label={t('Categories') as string}>
					<h2>{t('Categories')}</h2>
					<button
						type="button"
						className={!search.categoryId ? 'active' : ''}
						onClick={() => setFilter(changeSearch(filter, { categoryId: undefined }))}
					>
						<span>{t('All products')}</span>
					</button>
					{facets.categories.map((ele) => (
						<button
							key={ele.key}
							type="button"
							className={search.categoryId === ele.key ? 'active' : ''}
							aria-pressed={search.categoryId === ele.key}
							onClick={() => setFilter(changeSearch(filter, { categoryId: ele.key }))}
						>
							<span>{t(ele.name ?? '')}</span>
							<em>{ele.count}</em>
						</button>
					))}
				</nav>
			)}

			<Box className={'filter-block switches'}>
				<label>
					<span>
						{t('In stock only')} <em>{facets?.inStock ?? ''}</em>
					</span>
					<Switch
						size="small"
						checked={!!search.inStock}
						onChange={(e) => setFilter(changeSearch(filter, { inStock: e.target.checked }))}
					/>
				</label>
				<label>
					<span>
						{t('On sale')} <em>{facets?.onSale ?? ''}</em>
					</span>
					<Switch
						size="small"
						checked={!!search.onSale}
						onChange={(e) => setFilter(changeSearch(filter, { onSale: e.target.checked }))}
					/>
				</label>
			</Box>

			{!!facets && facets.maxPrice > facets.minPrice && (
				<fieldset className={'filter-block price'}>
					<legend>{t('Price')}</legend>
					<p>
						{money(price[0])} - {money(price[1])}
					</p>
					<Slider
						size="small"
						value={price}
						min={low}
						max={high}
						getAriaLabel={(index) => (index ? t('Highest price') : t('Lowest price')) as string}
						getAriaValueText={(value) => money(value)}
						onChange={(e, value) => setPrice(value as number[])}
						onChangeCommitted={(e, value) => priceHandler((value as number[])[0], (value as number[])[1])}
					/>
				</fieldset>
			)}

			<FacetList
				title={t('Brands')}
				list={facets?.brands ?? []}
				chosen={search.brandList ?? []}
				pickHandler={(key) => setFilter(changeSearch(filter, { brandList: toggleValue(search.brandList, key) }))}
			/>

			{!!facets?.ratings.some((ele) => ele.count > 0) && (
				<fieldset className={'filter-block ratings'}>
					<legend>{t('Customer rating')}</legend>
					{facets.ratings.map((ele) => {
						const value = Number(ele.key);
						const active = search.minRating === value;
						return (
							<button
								key={ele.key}
								type="button"
								className={active ? 'active' : ''}
								aria-pressed={active}
								onClick={() => setFilter(changeSearch(filter, { minRating: active ? undefined : value }))}
							>
								<span>
									{ele.key} <StarRoundedIcon /> {t('and up')}
								</span>
								<em>{ele.count}</em>
							</button>
						);
					})}
				</fieldset>
			)}

			<FacetList
				title={t('Popular tags')}
				list={facets?.tags ?? []}
				chosen={search.tagList ?? []}
				pickHandler={(key) => setFilter(changeSearch(filter, { tagList: toggleValue(search.tagList, key) }))}
			/>
		</Stack>
	);
};

export default ShopFilter;
