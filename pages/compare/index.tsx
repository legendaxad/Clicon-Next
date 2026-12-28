import React, { useState } from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { useQuery, useReactiveVar } from '@apollo/client';
import { Box, Button, FormControlLabel, IconButton, Stack, Switch } from '@mui/material';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import SyncAltRoundedIcon from '@mui/icons-material/SyncAltRounded';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { useTranslation } from 'next-i18next/pages';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { GET_PRODUCTS_BY_IDS } from '../../apollo/user/query';
import { assistantVar, compareVar } from '../../apollo/store';
import { Product } from '../../libs/types/product/product';
import { ProductOptionGroup } from '../../libs/enums/product.enum';
import { COMPARE_MAX, addToCart, toggleCompare } from '../../libs/shop';
import AppImage from '../../libs/components/common/AppImage';
import EmptyState from '../../libs/components/common/EmptyState';
import PriceTag from '../../libs/components/common/PriceTag';
import RatingStars from '../../libs/components/common/RatingStars';
import RecentlyViewed from '../../libs/components/product/RecentlyViewed';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

interface CompareRow {
	label: string;
	/** what the row says as plain text, used to find the differences **/
	text: (product: Product) => string;
	render?: (product: Product) => React.ReactNode;
}

const fixedLabels = ['Rating', 'Brand', 'Category', 'Sold by', 'Availability', 'Colors', 'Memory', 'Storage'];

const optionText = (product: Product, group: ProductOptionGroup) =>
	product.productOptions
		.filter((ele) => ele.optionGroup === group)
		.map((ele) => ele.optionValue)
		.join(', ');

/** up to 4 products side by side, kept in compareVar **/
const Compare: NextPage = () => {
	const { t } = useTranslation('common');
	const compareList = useReactiveVar(compareVar);
	const [onlyDifferences, setOnlyDifferences] = useState<boolean>(false);

	/** APOLLO REQUESTS **/
	const { data, previousData, loading } = useQuery(GET_PRODUCTS_BY_IDS, {
		fetchPolicy: 'cache-and-network',
		variables: { input: compareList },
		skip: !compareList.length,
	});
	const products: Product[] = ((data ?? previousData)?.getProductsByIds ?? []).filter((ele: Product) =>
		compareList.includes(ele._id),
	);

	const specNames = Array.from(new Set(products.flatMap((ele) => ele.productSpecs.map((spec) => spec.specName))));
	const allRows: CompareRow[] = [
		{
			label: 'Rating',
			text: (p) => `${p.productRating}/${p.productReviews}`,
			render: (p) =>
				p.productReviews ? <RatingStars value={p.productRating} count={p.productReviews} /> : t('No reviews yet'),
		},
		{ label: 'Brand', text: (p) => p.productBrand },
		{ label: 'Category', text: (p) => t(p.categoryData?.categoryName ?? '') },
		{ label: 'Sold by', text: (p) => p.memberData?.memberStoreName ?? '' },
		{
			label: 'Availability',
			text: (p) => (p.productStock > 0 ? t('In stock') : t('Sold out')),
		},
		{ label: 'Colors', text: (p) => optionText(p, ProductOptionGroup.COLOR) },
		{ label: 'Memory', text: (p) => optionText(p, ProductOptionGroup.MEMORY) },
		{ label: 'Storage', text: (p) => optionText(p, ProductOptionGroup.STORAGE) },
		// some sellers repeat the brand or the storage in their specs
		...specNames
			.filter((name) => !fixedLabels.includes(name))
			.map((name) => ({
				label: name,
				text: (p: Product) => p.productSpecs.find((spec) => spec.specName === name)?.specValue ?? '',
			})),
	];
	const rows = allRows.filter((row) => products.some((product) => row.text(product)));
	const isDifferent = (row: CompareRow) => new Set(products.map((product) => row.text(product))).size > 1;
	const shownRows = onlyDifferences ? rows.filter(isDifferent) : rows;

	/** HANDLERS **/
	const askHandler = () => {
		const names = products.map((product) => product.productTitle).join(' / ');
		assistantVar({ open: true, question: t('Which of these should I buy, and why? {{names}}', { names }) });
	};

	if (!compareList.length || (!loading && !products.length)) {
		return (
			<Stack className={'compare-page'}>
				<Box className={'container column'}>
					<EmptyState
						icon={<SyncAltRoundedIcon />}
						title={t('Nothing to compare yet')}
						text={t('Add up to {{n}} products with the compare button on any product.', { n: COMPARE_MAX }) as string}
					>
						<Link href={'/shop'}>
							<Button variant="contained" component={'span'}>
								{t('Start shopping')}
							</Button>
						</Link>
					</EmptyState>
				</Box>
				<RecentlyViewed />
			</Stack>
		);
	}

	return (
		<Stack className={'compare-page'}>
			<Box className={'container page-title'}>
				<h1>{t('Compare')}</h1>
				<Box className={'compare-tools'}>
					{products.length > 1 && (
						<>
							<FormControlLabel
								control={<Switch checked={onlyDifferences} onChange={(e) => setOnlyDifferences(e.target.checked)} />}
								label={t('Only show differences')}
							/>
							<Button variant="outlined" startIcon={<AutoAwesomeOutlinedIcon />} onClick={askHandler}>
								{t('Help me choose')}
							</Button>
						</>
					)}
				</Box>
			</Box>
			<Box className={'container'}>
				<Box className={'compare-scroll'} tabIndex={0} role={'region'} aria-label={t('Compare') as string}>
					<table className={'compare-table'}>
						<thead>
							<tr>
								<td />
								{products.map((product) => (
									<th key={product._id} scope={'col'}>
										<Box className={'compare-head'}>
											<Link href={`/shop/detail?id=${product._id}`} className={'photo'}>
												<AppImage src={product.productImages[0]} alt={''} sizes={'240px'} />
											</Link>
											<IconButton
												className={'remove'}
												aria-label={t('Remove {{title}}', { title: product.productTitle }) as string}
												onClick={() => toggleCompare(product._id)}
											>
												<CloseRoundedIcon />
											</IconButton>
											<Link href={`/shop/detail?id=${product._id}`} className={'title'}>
												{product.productTitle}
											</Link>
											<PriceTag price={product.productPrice} salePrice={product.productSalePrice} />
											<Button
												variant="contained"
												disabled={product.productStock < 1}
												onClick={(e) => addToCart(product, 1, undefined, e.currentTarget.closest('th'))}
											>
												{product.productStock > 0 ? t('Add to cart') : t('Sold out')}
											</Button>
										</Box>
									</th>
								))}
							</tr>
						</thead>
						<tbody>
							{shownRows.map((row) => (
								<tr key={row.label} className={products.length > 1 && isDifferent(row) ? 'different' : ''}>
									<th scope={'row'}>{t(row.label)}</th>
									{products.map((product) => (
										<td key={product._id}>{(row.render ?? row.text)(product) || '-'}</td>
									))}
								</tr>
							))}
						</tbody>
					</table>
				</Box>
			</Box>
		</Stack>
	);
};

export default withLayoutBasic(Compare);
