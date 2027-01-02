import React from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { Box, Stack } from '@mui/material';
import { GET_BOARD_ARTICLES } from '../../../apollo/user/query';
import { BoardArticle } from '../../types/board-article/board-article';
import { Direction } from '../../enums/common.enum';
import AppImage from '../common/AppImage';
import { useTranslation } from 'next-i18next/pages';
import AnimatedTitle from '../common/AnimatedTitle';

/** the three newest blog posts, a picture and a title each **/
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
			<Box className={'container'}>
				<Box className={'section-head'}>
					<AnimatedTitle text={t('Stories')} />
					<Link href={'/blog'}>{t('All stories')}</Link>
				</Box>
				<Box className={'news-grid'}>
					{articles.map((article) => (
						<Link key={article._id} href={`/blog/detail?id=${article._id}`} className={'story'}>
							<span className={'photo'}>
								<AppImage
									src={article.articleImage}
									alt={''}
									width={760}
									height={520}
									sizes={'(max-width: 599px) 40vw, 420px'}
								/>
							</span>
							<h3>{article.articleTitle}</h3>
						</Link>
					))}
				</Box>
			</Box>
		</Stack>
	);
};

export default LatestNews;
