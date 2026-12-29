import React from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { GET_BOARD_ARTICLES, GET_LATEST_REVIEWS } from '../../../../apollo/user/query';
import { BoardArticle } from '../../../types/board-article/board-article';
import { Review } from '../../../types/review/review';
import { Direction } from '../../../enums/common.enum';
import AppImage from '../../common/AppImage';
import RatingStars from '../../common/RatingStars';
import useDesignText from '../common/useDesignText';
import Spread from './Spread';
import styles from '../../../../scss/designs/editorial.module.scss';

/** the newest reviews as letters to the editor, good and bad, next to the newest stories of the blog **/
const Letters = () => {
	const { t } = useDesignText();

	/** APOLLO REQUESTS **/
	const { data: reviewData } = useQuery(GET_LATEST_REVIEWS, { variables: { input: 5 } });
	const { data: articleData } = useQuery(GET_BOARD_ARTICLES, {
		variables: { input: { page: 1, limit: 4, sort: 'createdAt', direction: Direction.DESC, search: {} } },
	});
	const reviews: Review[] = reviewData?.getLatestReviews ?? [];
	const [first, ...rest]: BoardArticle[] = articleData?.getBoardArticles?.list ?? [];

	return (
		<Spread className={styles.letters}>
			<div className={styles.letterList}>
				<h2>{t('Letters')}</h2>
				{reviews.map((review) => (
					<article key={review._id}>
						<p>{review.reviewContent}</p>
						<footer>
							<RatingStars value={review.reviewRating} />
							<span>{review.memberData?.memberFullName}</span>
							<Link href={`/shop/detail?id=${review.productId}`}>{review.productData?.productTitle}</Link>
						</footer>
					</article>
				))}
			</div>
			{first && (
				<div className={styles.stories}>
					<Link href={`/blog/detail?id=${first._id}`} className={styles.firstStory}>
						<AppImage src={first.articleImage} width={1600} height={1100} sizes={'(max-width: 899px) 100vw, 46vw'} />
						<h3>{first.articleTitle}</h3>
						<p>{first.articleSummary}</p>
					</Link>
					<ul>
						{rest.map((article) => (
							<li key={article._id}>
								<Link href={`/blog/detail?id=${article._id}`}>{article.articleTitle}</Link>
							</li>
						))}
					</ul>
					<Link href={'/blog'} className={styles.underlined}>
						{t('All stories')}
					</Link>
				</div>
			)}
		</Spread>
	);
};

export default Letters;
