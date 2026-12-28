import React, { ChangeEvent, useEffect, useState } from 'react';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import { useQuery } from '@apollo/client';
import { Box, MenuItem, Pagination, Select, Stack } from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { GET_BOARD_ARTICLES } from '../../apollo/user/query';
import { BoardArticle } from '../../libs/types/board-article/board-article';
import { BoardArticlesInquiry } from '../../libs/types/board-article/board-article.input';
import { BoardArticleCategory } from '../../libs/enums/board-article.enum';
import { Direction } from '../../libs/enums/common.enum';
import { T } from '../../libs/types/common';
import { articleCategoryLabels, articleSortOptions } from '../../libs/content';
import ArticleCard from '../../libs/components/blog/ArticleCard';
import BlogSidebar from '../../libs/components/blog/BlogSidebar';
import AnimatedTitle from '../../libs/components/common/AnimatedTitle';
import EmptyState from '../../libs/components/common/EmptyState';
import Reveal from '../../libs/components/common/Reveal';
import { useTranslation } from 'next-i18next/pages';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

/** reads ?input= like the shop page, plus short links: ?category= ?tag= ?text= **/
const readFilter = (query: T, initialInput: BoardArticlesInquiry): BoardArticlesInquiry => {
	if (query.input) {
		try {
			return JSON.parse(query.input as string);
		} catch (err) {
			console.log('ERROR, readFilter:', err);
		}
	}
	const search: BoardArticlesInquiry['search'] = {};
	if (query.category) search.articleCategory = query.category as BoardArticleCategory;
	if (query.tag) search.articleTag = query.tag as string;
	if (query.text) search.text = query.text as string;
	return { ...initialInput, search };
};

const initialInput = {
	page: 1,
	limit: 6,
	sort: 'createdAt',
	direction: Direction.DESC,
	search: {},
};

/** screen 25 Blog List **/
const BlogList: NextPage = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const [searchFilter, setSearchFilter] = useState<BoardArticlesInquiry>(readFilter(router.query, initialInput));
	const [articles, setArticles] = useState<BoardArticle[]>([]);
	const [total, setTotal] = useState<number>(0);
	const [searchText, setSearchText] = useState<string>('');

	/** APOLLO REQUESTS **/
	const { loading } = useQuery(GET_BOARD_ARTICLES, {
		fetchPolicy: 'network-only',
		variables: { input: searchFilter },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setArticles(data?.getBoardArticles?.list ?? []);
			setTotal(data?.getBoardArticles?.metaCounter[0]?.total ?? 0);
		},
	});

	/** LIFECYCLES **/
	useEffect(() => {
		if (!router.isReady) return;
		const filter = readFilter(router.query, initialInput);
		setSearchFilter(filter);
		setSearchText(filter.search.text ?? '');
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [router.isReady, router.query]);

	/** HANDLERS **/
	const pushFilter = async (filter: BoardArticlesInquiry) => {
		await router.push(`/blog?input=${JSON.stringify(filter)}`, `/blog?input=${JSON.stringify(filter)}`, {
			scroll: false,
		});
	};

	const changeSearch = async (key: keyof BoardArticlesInquiry['search'], value?: string) => {
		const search: T = { ...searchFilter.search, [key]: value };
		if (!value) delete search[key];
		await pushFilter({ ...searchFilter, page: 1, search });
	};

	const paginationHandler = async (event: ChangeEvent<unknown>, value: number) => {
		await pushFilter({ ...searchFilter, page: value });
		window.scrollTo({ top: 0, behavior: 'smooth' });
	};

	const sortHandler = async (sort: string) => {
		await pushFilter({ ...searchFilter, page: 1, sort, direction: Direction.DESC });
	};

	const { articleCategory, articleTag, text } = searchFilter.search;
	const heading = [
		articleCategory ? articleCategoryLabels[articleCategory] : '',
		articleTag ? `#${articleTag}` : '',
		text ? `"${text}"` : '',
	]
		.filter(Boolean)
		.join(' · ');

	return (
		<Stack className={'blog-page'}>
			<Stack className={'container'}>
				<BlogSidebar
					activeCategory={articleCategory}
					activeTag={articleTag}
					categoryHandler={(value) => changeSearch('articleCategory', value)}
					tagHandler={(value) => changeSearch('articleTag', value)}
				/>

				<Stack className={'blog-main'}>
					<Box className={'blog-title'}>
						<AnimatedTitle tag={'h1'} text={t('Stories')} />
						<p>{t('Guides, reviews and news to help you choose well.')}</p>
					</Box>
					<Box className={'blog-toolbar'}>
						<form
							className={'search-input'}
							onSubmit={(e) => {
								e.preventDefault();
								changeSearch('text', searchText.trim());
							}}
						>
							<input value={searchText} placeholder={t('Search...')} onChange={(e) => setSearchText(e.target.value)} />
							<button type="submit" aria-label={t('search')}>
								<SearchRoundedIcon />
							</button>
						</form>
						<Box className={'sort-box'}>
							<span>{t('Sort by:')}</span>
							<Select
								size="small"
								value={searchFilter.sort ?? 'createdAt'}
								onChange={(e) => sortHandler(e.target.value as string)}
							>
								{articleSortOptions.map((option) => (
									<MenuItem key={option.sort} value={option.sort}>
										{t(option.label)}
									</MenuItem>
								))}
							</Select>
						</Box>
					</Box>

					{heading && (
						<Box className={'result-line'}>
							<span>
								<b>{total}</b> {t('results for')} {heading}
							</span>
							<button onClick={() => pushFilter({ ...searchFilter, page: 1, search: {} })}>{t('Clear filters')}</button>
						</Box>
					)}

					{loading && !articles.length ? (
						<Box className={'article-grid'}>
							{[0, 1, 2, 3].map((index) => (
								<Box key={index} className={'article-card skeleton'}>
									<div className={'skeleton-image'} />
									<div className={'skeleton-line'} />
									<div className={'skeleton-line short'} />
								</Box>
							))}
						</Box>
					) : articles.length ? (
						<Box className={'article-grid'}>
							{articles.map((article, index) => (
								<Reveal key={article._id} delay={(index % 2) * 80}>
									<ArticleCard article={article} />
								</Reveal>
							))}
						</Box>
					) : (
						<EmptyState title={t('No stories found')} text={t('Try another word or category.') as string} />
					)}

					{total > searchFilter.limit && (
						<Pagination
							className={'pagination'}
							count={Math.ceil(total / searchFilter.limit)}
							page={searchFilter.page}
							shape="circular"
							color="primary"
							onChange={paginationHandler}
						/>
					)}
				</Stack>
			</Stack>
		</Stack>
	);
};

export default withLayoutBasic(BlogList);
