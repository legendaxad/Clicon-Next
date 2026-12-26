import React from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { Box, Stack } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { GET_BOARD_ARTICLES } from '../../../apollo/user/query';
import { BoardArticle } from '../../types/board-article/board-article';
import { Direction } from '../../enums/common.enum';
import ArticleCard from '../blog/ArticleCard';
import { useTranslation } from 'next-i18next/pages';
import AnimatedTitle from '../common/AnimatedTitle';

/** "Latest News" on screen 01: the three newest blog posts **/
const LatestNews = () => {
	const { t } = useTranslation('common');
	/** APOLLO REQUESTS **/
	const { data } = useQuery(GET_BOARD_ARTICLES, {
		fetchPolicy: 'cache-and-network',
		variables: { input: { page: 1, limit: 3, sort: 'createdAt', direction: Direction.DESC, search: {} } },
	});
	const articles: BoardArticle[] = data?.getBoardArticles?.list ?? [];

	if (!articles.length) return null;

	return (
		<Stack className={'latest-news'}>
			<Stack className={'container column'}>
				<Box className={'news-head'}>
					<AnimatedTitle text={t('Latest News')} />
					<Link href={'/blog'} className={'browse'}>
						{t('Browse All Posts')} <ArrowForwardRoundedIcon />
					</Link>
				</Box>
				<Box className={'news-grid'}>
					{articles.map((article) => (
						<ArticleCard key={article._id} article={article} />
					))}
				</Box>
			</Stack>
		</Stack>
	);
};

export default LatestNews;
