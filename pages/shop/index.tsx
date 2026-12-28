import React, { ChangeEvent, useEffect, useMemo, useState } from 'react';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import { useQuery } from '@apollo/client';
import { Box, Button, Drawer, IconButton, MenuItem, Pagination, Select, Stack } from '@mui/material';
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded';
import ViewListRoundedIcon from '@mui/icons-material/ViewListRounded';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { useTranslation } from 'next-i18next/pages';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import ShopFilter from '../../libs/components/shop/ShopFilter';
import { SkeletonList } from '../../libs/components/common/ProductCardSkeleton';
import ProductCard from '../../libs/components/common/ProductCard';
import QuickView from '../../libs/components/product/QuickView';
import { useMoney } from '../../libs/components/common/PriceTag';
import { GET_CATEGORIES, GET_PRODUCT_FACETS, GET_PRODUCTS } from '../../apollo/user/query';
import { assistantVar } from '../../apollo/store';
import { Product, ProductFacets } from '../../libs/types/product/product';
import { PISearch, ProductsInquiry } from '../../libs/types/product/product.input';
import { Category } from '../../libs/types/category/category';
import { changeSearch, PRICE_LIMIT, readFilter, sortKeyOf, sortOptions, writeFilter } from '../../libs/shopFilter';
import useLikeProduct from '../../libs/hooks/useLikeProduct';
import useDeviceDetect from '../../libs/hooks/useDeviceDetect';
import { productCount } from '../../libs/utils';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const LAYOUT_KEY = 'shopLayout';
type ShopLayout = 'grid' | 'list';

/** product list with search, filters and sorting. The address is the only place that holds the choices **/
const ShopList: NextPage = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const device = useDeviceDetect();
	const money = useMoney();
	const [layout, setLayout] = useState<ShopLayout>('grid');
	const [quickId, setQuickId] = useState<string>('');
	const [filterOpen, setFilterOpen] = useState<boolean>(false);
	const filter: ProductsInquiry = useMemo(() => readFilter(router.query), [router.query]);
	const { search } = filter;

	/** APOLLO REQUESTS **/
	const { data: getCategoriesData } = useQuery(GET_CATEGORIES, { fetchPolicy: 'cache-first' });
	const categories: Category[] = getCategoriesData?.getCategories ?? [];
	const category = categories.find((ele) => ele._id === search.categoryId);

	const { data, previousData, loading, error, refetch } = useQuery(GET_PRODUCTS, {
		// the cached list shows at once, so "back" from a product lands on the same spot
		fetchPolicy: 'cache-and-network',
		variables: { input: filter },
		skip: !router.isReady,
	});
	const { data: facetsData, previousData: previousFacets } = useQuery(GET_PRODUCT_FACETS, {
		fetchPolicy: 'cache-and-network',
		variables: { input: search },
		skip: !router.isReady,
	});
	// the old list stays while a new one is on its way, so the page doesn't jump
	const result = (data ?? previousData)?.getProducts;
	const changing = loading && !data && !!previousData;
	const products: Product[] = result?.list ?? [];
	const total: number = result?.metaCounter?.[0]?.total ?? 0;
	const facets: ProductFacets | undefined = (facetsData ?? previousFacets)?.getProductFacets;
	const likeProductHandler = useLikeProduct(() => refetch());
	const quickView = products.find((ele) => ele._id === quickId) ?? null;

	/** LIFECYCLES **/
	useEffect(() => {
		if (localStorage.getItem(LAYOUT_KEY) === 'list') setLayout('list');
	}, []);

	/** HANDLERS **/
	const setFilter = (next: ProductsInquiry) => router.push(writeFilter(next), undefined, { scroll: false });

	const pageHandler = async (event: ChangeEvent<unknown>, value: number) => {
		await setFilter({ ...filter, page: value });
		window.scrollTo({ top: 0, behavior: 'smooth' });
	};

	const sortHandler = (key: string) => {
		const option = sortOptions.find((ele) => ele.key === key) ?? sortOptions[0];
		setFilter({ ...filter, page: 1, sort: option.sort, direction: option.direction });
	};

	const layoutHandler = (value: ShopLayout) => {
		localStorage.setItem(LAYOUT_KEY, value);
		setLayout(value);
	};

	/** one chip per choice, a tap on it takes only that choice back **/
	const chips: { id: string; label: string; patch: Partial<PISearch> }[] = [];
	if (search.categoryId)
		chips.push({
			id: 'category',
			label: t(category?.categoryName ?? 'Category'),
			patch: { categoryId: undefined },
		});
	if (search.text) chips.push({ id: 'text', label: `"${search.text}"`, patch: { text: undefined } });
	if (search.pricesRange) {
		const { start, end } = search.pricesRange;
		const from = t('From {{price}}', { price: money(start) });
		const to = t('Up to {{price}}', { price: money(end) });
		chips.push({
			id: 'price',
			label: end >= PRICE_LIMIT ? from : start ? `${money(start)} - ${money(end)}` : to,
			patch: { pricesRange: undefined },
		});
	}
	search.brandList?.forEach((brand) =>
		chips.push({
			id: `brand-${brand}`,
			label: brand,
			patch: { brandList: search.brandList?.filter((ele) => ele !== brand) },
		}),
	);
	search.tagList?.forEach((tag) =>
		chips.push({ id: `tag-${tag}`, label: t(tag), patch: { tagList: search.tagList?.filter((ele) => ele !== tag) } }),
	);
	search.labelList?.forEach((label) =>
		chips.push({
			id: `label-${label}`,
			label: t(label),
			patch: { labelList: search.labelList?.filter((ele) => ele !== label) },
		}),
	);
	if (search.onSale) chips.push({ id: 'onSale', label: t('On sale'), patch: { onSale: undefined } });
	if (search.inStock) chips.push({ id: 'inStock', label: t('In Stock'), patch: { inStock: undefined } });
	if (search.minRating)
		chips.push({
			id: 'rating',
			label: t('{{n}} stars and up', { n: search.minRating }),
			patch: { minRating: undefined },
		});

	const title = search.text
		? t('Results for "{{text}}"', { text: search.text })
		: category
			? t(category.categoryName)
			: search.onSale
				? t('Deals')
				: search.brandList?.length === 1
					? search.brandList[0]
					: t('All products');
	const filterPanel = <ShopFilter filter={filter} facets={facets} setFilter={setFilter} />;

	return (
		<Stack className={'shop-page'}>
			<Box className={'container shop-head'}>
				<h1>{title}</h1>
				<p aria-live={'polite'}>{result ? productCount(t, total) : ' '}</p>
			</Box>
			<Stack className={'container'}>
				{device === 'mobile' ? (
					<Drawer
						anchor="bottom"
						open={filterOpen}
						disablePortal
						onClose={() => setFilterOpen(false)}
						PaperProps={{ className: 'shop-filter-drawer' }}
					>
						<Box className={'drawer-head'}>
							<strong>{t('Filters')}</strong>
							{chips.length > 0 && (
								<button type="button" onClick={() => setFilter({ ...filter, page: 1, search: {} })}>
									{t('Clear all')}
								</button>
							)}
							<IconButton onClick={() => setFilterOpen(false)} aria-label={t('Close filters') as string}>
								<CloseRoundedIcon />
							</IconButton>
						</Box>
						{filterPanel}
						<Button variant="contained" className={'drawer-done'} onClick={() => setFilterOpen(false)}>
							{t('Show {{n}} products', { n: total })}
						</Button>
					</Drawer>
				) : (
					filterPanel
				)}

				<Stack className={'shop-main'}>
					<Box className={'shop-toolbar'}>
						{device === 'mobile' && (
							<Button
								variant="outlined"
								startIcon={<TuneRoundedIcon />}
								onClick={() => setFilterOpen(true)}
								className={'filter-btn'}
							>
								{chips.length ? t('Filters ({{n}})', { n: chips.length }) : t('Filters')}
							</Button>
						)}
						<Box className={'chips'}>
							{chips.map((chip) => (
								<button
									key={chip.id}
									type="button"
									className={'chip'}
									aria-label={`${t('Remove')} ${chip.label}`}
									onClick={() => setFilter(changeSearch(filter, chip.patch))}
								>
									{chip.label}
									<CloseRoundedIcon />
								</button>
							))}
							{chips.length > 1 && (
								<button
									type="button"
									className={'clear-filters'}
									onClick={() => setFilter({ ...filter, page: 1, search: {} })}
								>
									{t('Clear all')}
								</button>
							)}
						</Box>
						<Select
							size="small"
							className={'sort-select'}
							value={sortKeyOf(filter)}
							onChange={(e) => sortHandler(e.target.value)}
							inputProps={{ 'aria-label': t('Sort by') as string }}
							MenuProps={{ disableScrollLock: true }}
						>
							{sortOptions.map((option) => (
								<MenuItem key={option.key} value={option.key}>
									{t(option.label)}
								</MenuItem>
							))}
						</Select>
						<Box className={'layout-switch'} role={'group'} aria-label={t('View') as string}>
							<button
								type="button"
								aria-label={t('Grid') as string}
								aria-pressed={layout === 'grid'}
								onClick={() => layoutHandler('grid')}
							>
								<GridViewRoundedIcon />
							</button>
							<button
								type="button"
								aria-label={t('List') as string}
								aria-pressed={layout === 'list'}
								onClick={() => layoutHandler('list')}
							>
								<ViewListRoundedIcon />
							</button>
						</Box>
					</Box>

					<Box className={`shop-grid ${layout} ${changing ? 'loading' : ''}`} aria-busy={changing} key={layout}>
						{!result && !error && <SkeletonList count={12} layout={layout} />}
						{products.map((product, index) => (
							<ProductCard
								key={product._id}
								product={product}
								layout={layout}
								priority={index < 4}
								likeProductHandler={likeProductHandler}
								quickViewHandler={(item) => setQuickId(item._id)}
							/>
						))}
					</Box>

					{error && !products.length && (
						<Box className={'shop-note'}>
							<h2>{t('The products did not load')}</h2>
							<p>{t('The shop did not answer. Check your connection and try again.')}</p>
							<Button variant="contained" onClick={() => refetch()}>
								{t('Try again')}
							</Button>
						</Box>
					)}
					{!loading && !!data && total === 0 && (
						<Box className={'shop-note'}>
							<h2>{t('Nothing matches all of that')}</h2>
							<p>{t('Take back one of your choices, or tell the assistant what you are looking for.')}</p>
							<Box className={'row'}>
								<Button variant="contained" onClick={() => setFilter({ ...filter, page: 1, search: {} })}>
									{t('Clear all filters')}
								</Button>
								<Button
									variant="outlined"
									onClick={() => assistantVar({ open: true, question: search.text || undefined })}
								>
									{t('Ask Clicon')}
								</Button>
							</Box>
						</Box>
					)}

					{total > filter.limit && (
						<Stack className={'pagination-box'}>
							<Pagination
								page={filter.page}
								count={Math.ceil(total / filter.limit)}
								onChange={pageHandler}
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

export default withLayoutBasic(ShopList);
