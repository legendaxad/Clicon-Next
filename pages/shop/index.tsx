import React, { ChangeEvent, useEffect, useState } from 'react';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import { useQuery } from '@apollo/client';
import { Box, Button, Drawer, IconButton, MenuItem, Pagination, Select, Stack } from '@mui/material';
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import ShopFilter, { PRICE_MAX } from '../../libs/components/shop/ShopFilter';
import { SkeletonList } from '../../libs/components/common/ProductCardSkeleton';
import ProductCard from '../../libs/components/common/ProductCard';
import QuickView from '../../libs/components/product/QuickView';
import { GET_CATEGORIES, GET_PRODUCTS } from '../../apollo/user/query';
import { Product } from '../../libs/types/product/product';
import { ProductsInquiry } from '../../libs/types/product/product.input';
import { Category } from '../../libs/types/category/category';
import { Direction } from '../../libs/enums/common.enum';
import { T } from '../../libs/types/common';
import useLikeProduct from '../../libs/hooks/useLikeProduct';
import useDeviceDetect from '../../libs/hooks/useDeviceDetect';
import { useTranslation } from 'next-i18next/pages';
import { useMoney } from '../../libs/components/common/PriceTag';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const sortOptions = [
	{ label: 'Most Popular', sort: 'productRank', direction: Direction.DESC },
	{ label: 'Newest', sort: 'createdAt', direction: Direction.DESC },
	{ label: 'Price: Low to High', sort: 'productFinalPrice', direction: Direction.ASC },
	{ label: 'Price: High to Low', sort: 'productFinalPrice', direction: Direction.DESC },
	{ label: 'Top Rated', sort: 'productRating', direction: Direction.DESC },
	{ label: 'Best Selling', sort: 'productSold', direction: Direction.DESC },
];

/** reads ?input= like nestar, plus the short links the top bar uses: ?category= ?text= ?sale= **/
const readFilter = (query: T, initialInput: ProductsInquiry): ProductsInquiry => {
	if (query.input) {
		try {
			return JSON.parse(query.input as string);
		} catch (err) {
			console.log('ERROR, readFilter:', err);
		}
	}
	const search: ProductsInquiry['search'] = {};
	if (query.category) search.categoryId = query.category as string;
	if (query.text) search.text = query.text as string;
	if (query.sale) search.onSale = true;
	return { ...initialInput, search };
};

/** screen 07 Shop page **/
const ShopList: NextPage = ({ initialInput, ...props }: any) => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const [searchFilter, setSearchFilter] = useState<ProductsInquiry>(readFilter(router.query, initialInput));
	const [products, setProducts] = useState<Product[]>([]);
	const [total, setTotal] = useState<number>(0);
	const [searchText, setSearchText] = useState<string>('');
	const [quickId, setQuickId] = useState<string>('');
	const [filterOpen, setFilterOpen] = useState<boolean>(false);
	const device = useDeviceDetect();
	const money = useMoney();

	/** APOLLO REQUESTS **/
	const { data: getCategoriesData } = useQuery(GET_CATEGORIES, { fetchPolicy: 'cache-first' });
	const categories: Category[] = getCategoriesData?.getCategories ?? [];

	const { loading: getProductsLoading, refetch: getProductsRefetch } = useQuery(GET_PRODUCTS, {
		fetchPolicy: 'network-only',
		variables: { input: searchFilter },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setProducts(data?.getProducts?.list ?? []);
			setTotal(data?.getProducts?.metaCounter[0]?.total ?? 0);
		},
	});
	const likeProductHandler = useLikeProduct(() => getProductsRefetch({ input: searchFilter }));

	/** LIFECYCLES **/
	useEffect(() => {
		if (!router.isReady) return;
		const filter = readFilter(router.query, initialInput);
		setSearchFilter(filter);
		setSearchText(filter.search.text ?? '');
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [router.isReady, router.query]);

	/** HANDLERS **/
	const pushFilter = async (filter: ProductsInquiry) => {
		await router.push(`/shop?input=${JSON.stringify(filter)}`, `/shop?input=${JSON.stringify(filter)}`, {
			scroll: false,
		});
	};

	const paginationHandler = async (event: ChangeEvent<unknown>, value: number) => {
		await pushFilter({ ...searchFilter, page: value });
		window.scrollTo({ top: 0, behavior: 'smooth' });
	};

	const sortHandler = async (index: number) => {
		const option = sortOptions[index];
		await pushFilter({ ...searchFilter, page: 1, sort: option.sort, direction: option.direction });
	};

	const textHandler = async () => {
		const text = searchText.trim();
		const search = { ...searchFilter.search, text: text || undefined };
		if (!text) delete search.text;
		await pushFilter({ ...searchFilter, page: 1, search });
	};

	/** active filter chips: one chip per choice, a tap on it removes only that choice **/
	const s = searchFilter.search;
	const without = (key: keyof ProductsInquiry['search'], keep?: T) => {
		const search: T = { ...s };
		if (keep && keep.length) search[key] = keep;
		else delete search[key];
		return search;
	};
	const chips: { id: string; label: string; search: T }[] = [];
	if (s.categoryId)
		chips.push({
			id: 'categoryId',
			label: t(categories.find((ele) => ele._id === s.categoryId)?.categoryName ?? 'Category'),
			search: without('categoryId'),
		});
	if (s.text) chips.push({ id: 'text', label: `"${s.text}"`, search: without('text') });
	if (s.pricesRange)
		chips.push({
			id: 'pricesRange',
			label: `${money(s.pricesRange.start)} - ${s.pricesRange.end >= PRICE_MAX ? `${money(PRICE_MAX)}+` : money(s.pricesRange.end)}`,
			search: without('pricesRange'),
		});
	s.brandList?.forEach((brand) =>
		chips.push({
			id: `brand-${brand}`,
			label: brand,
			search: without(
				'brandList',
				s.brandList?.filter((ele) => ele !== brand),
			),
		}),
	);
	s.tagList?.forEach((tag) =>
		chips.push({
			id: `tag-${tag}`,
			label: `#${t(tag)}`,
			search: without(
				'tagList',
				s.tagList?.filter((ele) => ele !== tag),
			),
		}),
	);
	s.labelList?.forEach((label) =>
		chips.push({
			id: `label-${label}`,
			label: t(label),
			search: without(
				'labelList',
				s.labelList?.filter((ele) => ele !== label),
			),
		}),
	);
	if (s.onSale) chips.push({ id: 'onSale', label: t('On sale'), search: without('onSale') });
	if (s.inStock) chips.push({ id: 'inStock', label: t('In Stock'), search: without('inStock') });
	if (s.minRating)
		chips.push({ id: 'minRating', label: t('{{n}} Star Rating', { n: s.minRating }), search: without('minRating') });

	const removeFilter = async (search: T) => {
		await pushFilter({ ...searchFilter, page: 1, search });
	};

	const sortIndex = Math.max(
		sortOptions.findIndex((ele) => ele.sort === searchFilter.sort && ele.direction === searchFilter.direction),
		0,
	);
	const quickView = products.find((ele) => ele._id === quickId) ?? null;

	return (
		<Stack className={'shop-page'}>
			<Stack className={'container'}>
				{device === 'mobile' ? (
					<Drawer
						anchor="left"
						open={filterOpen}
						disablePortal
						onClose={() => setFilterOpen(false)}
						PaperProps={{ className: 'shop-filter-drawer' }}
					>
						<Box className={'drawer-head'}>
							<strong>{t('Filters')}</strong>
							<IconButton onClick={() => setFilterOpen(false)} aria-label={t('Close filters')}>
								<CloseRoundedIcon />
							</IconButton>
						</Box>
						<ShopFilter searchFilter={searchFilter} setFilter={pushFilter} />
						<Button variant="contained" className={'drawer-done'} onClick={() => setFilterOpen(false)}>
							{t('Show')} {total.toLocaleString('en-US')} {t('results')}
						</Button>
					</Drawer>
				) : (
					<ShopFilter searchFilter={searchFilter} setFilter={pushFilter} />
				)}
				<Stack className={'shop-main'}>
					<Box className={'shop-toolbar'}>
						<Box className={'shop-search'}>
							<input
								value={searchText}
								placeholder={t('Search for anything...')}
								onChange={(e) => setSearchText(e.target.value)}
								onKeyDown={(e) => {
									if (e.key === 'Enter') textHandler();
								}}
							/>
							<SearchRoundedIcon onClick={textHandler} />
						</Box>
						<Box className={'sort-by'}>
							{device === 'mobile' && (
								<Button
									variant="outlined"
									startIcon={<TuneRoundedIcon />}
									onClick={() => setFilterOpen(true)}
									className={'filter-btn'}
								>
									{t('Filters')}
									{chips.length ? ` (${chips.length})` : ''}
								</Button>
							)}
							<span>{t('Sort by:')}</span>
							<Select size="small" value={sortIndex} onChange={(e) => sortHandler(Number(e.target.value))}>
								{sortOptions.map((option, index) => (
									<MenuItem key={option.label} value={index}>
										{t(option.label)}
									</MenuItem>
								))}
							</Select>
						</Box>
					</Box>

					<Box className={'active-filters'}>
						<Box className={'chips'}>
							<span className={'label'}>{t('Active Filters:')}</span>
							{chips.length === 0 && <span className={'none'}>{t('None')}</span>}
							{chips.map((chip) => (
								<button
									key={chip.id}
									type="button"
									className={'chip'}
									aria-label={`${t('Remove')} ${chip.label}`}
									onClick={() => removeFilter(chip.search)}
								>
									{chip.label}
									<CloseRoundedIcon />
								</button>
							))}
							{chips.length > 1 && (
								<button type="button" className={'clear-filters'} onClick={() => removeFilter({})}>
									{t('Clear all')}
								</button>
							)}
						</Box>
						<span className={'results'}>
							<strong>{total.toLocaleString('en-US')}</strong> {t('Results found.')}
						</span>
					</Box>

					<Box className={`shop-grid ${getProductsLoading ? 'loading' : ''}`}>
						{getProductsLoading && !products.length && <SkeletonList count={12} />}
						{products.map((product) => (
							<ProductCard
								key={product._id}
								product={product}
								likeProductHandler={likeProductHandler}
								quickViewHandler={(item) => setQuickId(item._id)}
							/>
						))}
					</Box>
					{!getProductsLoading && products.length === 0 && (
						<div className={'no-data'}>
							<img src="/img/icons/empty.svg" alt="" />
							<p>{t('No products match these filters.')}</p>
						</div>
					)}

					{total > searchFilter.limit && (
						<Stack className={'pagination-box'}>
							<Pagination
								page={searchFilter.page}
								count={Math.ceil(total / searchFilter.limit)}
								onChange={paginationHandler}
								shape="circular"
								color="primary"
							/>
						</Stack>
					)}
				</Stack>
			</Stack>
			<QuickView product={quickView} onClose={() => setQuickId('')} likeProductHandler={likeProductHandler} />
		</Stack>
	);
};

ShopList.defaultProps = {
	initialInput: {
		page: 1,
		limit: 24,
		sort: 'productRank',
		direction: Direction.DESC,
		search: {},
	},
};

export default withLayoutBasic(ShopList);
