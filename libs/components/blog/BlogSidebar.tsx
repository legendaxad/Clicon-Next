import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import moment from 'moment';
import { useQuery } from '@apollo/client';
import { Box, FormControlLabel, Radio, RadioGroup } from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { GET_ARTICLE_CATEGORY_COUNTS, GET_BOARD_ARTICLES } from '../../../apollo/user/query';
import { ArticleCategoryCount, BoardArticle } from '../../types/board-article/board-article';
import { BoardArticleCategory } from '../../enums/board-article.enum';
import { Direction } from '../../enums/common.enum';
import { articleCategoryLabels } from '../../content';
import { useTranslation } from 'next-i18next/pages';
import AppImage from '../common/AppImage';

interface BlogSidebarProps {
	activeCategory?: BoardArticleCategory;
	activeTag?: string;
	searchText?: string;
	withSearch?: boolean;
	categoryHandler: (category?: BoardArticleCategory) => void;
	tagHandler: (tag?: string) => void;
	searchHandler?: (text: string) => void;
}

/** left column of screen 25 and right column of screen 26 **/
const BlogSidebar = (props: BlogSidebarProps) => {
	const { t } = useTranslation('common');
	const { activeCategory, activeTag, searchText = '', withSearch, categoryHandler, tagHandler, searchHandler } = props;
	const [text, setText] = useState<string>(searchText);

	/** APOLLO REQUESTS **/
	const { data: countsData } = useQuery(GET_ARTICLE_CATEGORY_COUNTS, { fetchPolicy: 'cache-and-network' });
	const counts: ArticleCategoryCount[] = countsData?.getArticleCategoryCounts ?? [];
	const total = counts.reduce((sum, ele) => sum + ele.count, 0);

	const { data: latestData } = useQuery(GET_BOARD_ARTICLES, {
		fetchPolicy: 'cache-and-network',
		variables: { input: { page: 1, limit: 8, sort: 'createdAt', direction: Direction.DESC, search: {} } },
	});
	const latest: BoardArticle[] = latestData?.getBoardArticles?.list ?? [];
	const tags = Array.from(new Set(latest.flatMap((ele) => ele.articleTags))).slice(0, 14);

	/** LIFECYCLES **/
	useEffect(() => {
		setText(searchText);
	}, [searchText]);

	return (
		<Box className={'blog-sidebar'}>
			{withSearch && searchHandler && (
				<Box className={'side-box'}>
					<h3>{t('Search')}</h3>
					<form
						className={'side-search'}
						onSubmit={(e) => {
							e.preventDefault();
							searchHandler(text.trim());
						}}
					>
						<input value={text} placeholder={t('Search...')} onChange={(e) => setText(e.target.value)} />
						<button type="submit" aria-label={t('search')}>
							<SearchRoundedIcon />
						</button>
					</form>
				</Box>
			)}

			<Box className={'side-box'}>
				<h3>{t('Topics')}</h3>
				<RadioGroup
					value={activeCategory ?? 'ALL'}
					onChange={(e) =>
						categoryHandler(e.target.value === 'ALL' ? undefined : (e.target.value as BoardArticleCategory))
					}
				>
					<FormControlLabel
						value={'ALL'}
						control={<Radio size="small" />}
						label={
							<span className={'radio-label'}>
								{t('All')} <em>{total}</em>
							</span>
						}
					/>
					{Object.values(BoardArticleCategory).map((category) => (
						<FormControlLabel
							key={category}
							value={category}
							control={<Radio size="small" />}
							label={
								<span className={'radio-label'}>
									{t(articleCategoryLabels[category])}{' '}
									<em>{counts.find((ele) => ele.articleCategory === category)?.count ?? 0}</em>
								</span>
							}
						/>
					))}
				</RadioGroup>
			</Box>

			<Box className={'side-box'}>
				<h3>{t('Latest stories')}</h3>
				<Box className={'latest-list'}>
					{latest.slice(0, 3).map((article) => (
						<Link key={article._id} href={`/blog/detail?id=${article._id}`} className={'latest-item'}>
							<AppImage src={article.articleImage} alt={article.articleTitle} width={760} height={520} sizes={'96px'} />
							<div>
								<p>{article.articleTitle}</p>
								<span>{moment(article.createdAt).format('DD MMM, YYYY')}</span>
							</div>
						</Link>
					))}
				</Box>
			</Box>

			<Box className={'side-box'}>
				<h3>{t('Gallery')}</h3>
				<Box className={'gallery-grid'}>
					{latest.map((article) => (
						<Link key={article._id} href={`/blog/detail?id=${article._id}`} title={article.articleTitle}>
							<AppImage src={article.articleImage} alt={article.articleTitle} width={760} height={520} sizes={'96px'} />
						</Link>
					))}
				</Box>
			</Box>

			<Box className={'side-box'}>
				<h3>{t('Popular tags')}</h3>
				<Box className={'tag-list'}>
					{tags.map((tag) => (
						<button
							key={tag}
							className={`tag ${activeTag === tag ? 'active' : ''}`}
							onClick={() => tagHandler(activeTag === tag ? undefined : tag)}
						>
							{tag}
						</button>
					))}
				</Box>
			</Box>
		</Box>
	);
};

export default BlogSidebar;
