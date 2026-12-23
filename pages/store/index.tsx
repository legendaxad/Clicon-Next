import React, { ChangeEvent, useState } from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useQuery } from '@apollo/client';
import { Avatar, Box, Button, MenuItem, Pagination, Select, Skeleton, Stack } from '@mui/material';
import PersonAddAlt1OutlinedIcon from '@mui/icons-material/PersonAddAlt1Outlined';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import StarOutlineRoundedIcon from '@mui/icons-material/StarOutlineRounded';
import moment from 'moment';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { SkeletonList } from '../../libs/components/common/ProductCardSkeleton';
import ProductCard from '../../libs/components/common/ProductCard';
import QuickView from '../../libs/components/product/QuickView';
import { GET_MEMBER, GET_PRODUCTS } from '../../apollo/user/query';
import { Member } from '../../libs/types/member/member';
import { Product } from '../../libs/types/product/product';
import { ProductsInquiry } from '../../libs/types/product/product.input';
import { Direction } from '../../libs/enums/common.enum';
import { MemberType } from '../../libs/enums/member.enum';
import { T } from '../../libs/types/common';
import { getImageUrl } from '../../libs/utils';
import useLikeProduct from '../../libs/hooks/useLikeProduct';
import useStoreFollow from '../../libs/hooks/useStoreFollow';
import { useTranslation } from 'next-i18next/pages';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const sortOptions = [
	{ label: 'Newest', sort: 'createdAt', direction: Direction.DESC },
	{ label: 'Most Popular', sort: 'productRank', direction: Direction.DESC },
	{ label: 'Best Selling', sort: 'productSold', direction: Direction.DESC },
	{ label: 'Price: Low to High', sort: 'productFinalPrice', direction: Direction.ASC },
	{ label: 'Price: High to Low', sort: 'productFinalPrice', direction: Direction.DESC },
];

/** public store page: who sells it, follow the store, all its products **/
const StorePage: NextPage = ({ initialInput, ...props }: any) => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const storeId = `${router.query.id ?? ''}`;
	const [store, setStore] = useState<Member | null>(null);
	const [products, setProducts] = useState<Product[]>([]);
	const [total, setTotal] = useState<number>(0);
	const [sortIndex, setSortIndex] = useState<number>(0);
	const [page, setPage] = useState<number>(1);
	const [quickId, setQuickId] = useState<string>('');
	const { followers, followed, busy, isMine, toggleFollowHandler } = useStoreFollow(storeId);

	const inquiry: ProductsInquiry = {
		...initialInput,
		page: page,
		sort: sortOptions[sortIndex].sort,
		direction: sortOptions[sortIndex].direction,
		search: { memberId: storeId },
	};

	/** APOLLO REQUESTS **/
	const { loading: getMemberLoading, error: getMemberError } = useQuery(GET_MEMBER, {
		fetchPolicy: 'network-only',
		variables: { input: storeId },
		skip: !storeId,
		onCompleted: (data: T) => setStore(data?.getMember ?? null),
	});

	const { loading: getProductsLoading, refetch: getProductsRefetch } = useQuery(GET_PRODUCTS, {
		fetchPolicy: 'network-only',
		variables: { input: inquiry },
		skip: !storeId,
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setProducts(data?.getProducts?.list ?? []);
			setTotal(data?.getProducts?.metaCounter[0]?.total ?? 0);
		},
	});
	const likeProductHandler = useLikeProduct(() => getProductsRefetch({ input: inquiry }));

	/** HANDLERS **/
	const paginationHandler = (event: ChangeEvent<unknown>, value: number) => {
		setPage(value);
		document.querySelector('.store-products')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	};

	const sortHandler = (index: number) => {
		setSortIndex(index);
		setPage(1);
	};

	const isStore = store?.memberType === MemberType.SELLER;
	if (getMemberError || (store && !isStore)) {
		return (
			<Stack className={'store-page'}>
				<Stack className={'container'}>
					<div className={'no-data'}>
						<img src="/img/icons/empty.svg" alt="" />
						<p>{t('This store does not exist or is closed.')}</p>
						<Link href={'/shop'}>
							<Button variant="contained">{t('GO TO SHOP')}</Button>
						</Link>
					</div>
				</Stack>
			</Stack>
		);
	}

	const quickView = products.find((ele) => ele._id === quickId) ?? null;
	const storeName = store?.memberStoreName ?? '';

	return (
		<Stack className={'store-page'}>
			<Stack className={'container'}>
				<Box className={'store-hero'}>
					<Box className={'store-cover'} />
					<Box className={'store-head'}>
						{getMemberLoading && !store ? (
							<Skeleton variant="rounded" width={112} height={112} className={'store-logo'} />
						) : (
							<Avatar
								className={'store-logo'}
								variant="rounded"
								src={store?.memberStoreLogo ? getImageUrl(store.memberStoreLogo) : undefined}
							>
								{storeName.slice(0, 2).toUpperCase()}
							</Avatar>
						)}
						<Box className={'store-title'}>
							<h1>
								{store ? storeName : <Skeleton width={240} />}
								{store?.approvedAt && (
									<VerifiedRoundedIcon className={'verified'} titleAccess={t('Approved by Clicon')} />
								)}
							</h1>
							<p>
								{store ? (
									store.memberStoreDesc || t('{{store}} sells on Clicon.', { store: storeName })
								) : (
									<Skeleton width={360} />
								)}
							</p>
							{store && (
								<span className={'joined'}>
									{t('Selling on Clicon since')} {moment(store.approvedAt ?? store.createdAt).format('MMMM YYYY')}
								</span>
							)}
						</Box>
						{!isMine && (
							<Button
								className={`follow-btn big ${followed ? 'followed' : ''}`}
								variant={followed ? 'outlined' : 'contained'}
								disabled={busy || !store}
								onClick={toggleFollowHandler}
							>
								{followed ? <CheckRoundedIcon /> : <PersonAddAlt1OutlinedIcon />}
								<span className={'label-on'}>{followed ? t('Following') : t('Follow store')}</span>
								{followed && <span className={'label-hover'}>{t('Unfollow')}</span>}
							</Button>
						)}
						{isMine && (
							<Link href={'/_seller/store'}>
								<Button variant="outlined" className={'follow-btn big'}>
									{t('Edit my store')}
								</Button>
							</Link>
						)}
					</Box>
					<Box className={'store-stats'}>
						<Box className={'stat'}>
							<PeopleAltOutlinedIcon />
							<strong key={followers}>{followers.toLocaleString('en-US')}</strong>
							<span>{followers === 1 ? t('Follower') : t('Followers')}</span>
						</Box>
						<Box className={'stat'}>
							<Inventory2OutlinedIcon />
							<strong>{(store?.memberProducts ?? 0).toLocaleString('en-US')}</strong>
							<span>{t('Products')}</span>
						</Box>
						<Box className={'stat'}>
							<LocalShippingOutlinedIcon />
							<strong>{(store?.memberSales ?? 0).toLocaleString('en-US')}</strong>
							<span>{t('Items sold')}</span>
						</Box>
						<Box className={'stat'}>
							<StarOutlineRoundedIcon />
							<strong>{(store?.memberReviews ?? 0).toLocaleString('en-US')}</strong>
							<span>{t('Reviews')}</span>
						</Box>
					</Box>
				</Box>

				<Stack className={'store-products'}>
					<Box className={'store-toolbar'}>
						<h2>
							{t('All products')} <span>({total.toLocaleString('en-US')})</span>
						</h2>
						<Box className={'sort-by'}>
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

					<Box className={`shop-grid ${getProductsLoading ? 'loading' : ''}`}>
						{getProductsLoading && !products.length && <SkeletonList count={10} />}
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
							<p>{t('This store has no products for sale right now.')}</p>
						</div>
					)}

					{total > inquiry.limit && (
						<Stack className={'pagination-box'}>
							<Pagination
								page={page}
								count={Math.ceil(total / inquiry.limit)}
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

StorePage.defaultProps = {
	initialInput: {
		page: 1,
		limit: 20,
		sort: 'createdAt',
		direction: Direction.DESC,
		search: {},
	},
};

export default withLayoutBasic(StorePage);
