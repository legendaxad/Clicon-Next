import React, { useState } from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import { Box, Button, IconButton, Skeleton, Stack, Tooltip } from '@mui/material';
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import FacebookRoundedIcon from '@mui/icons-material/FacebookRounded';
import TwitterIcon from '@mui/icons-material/Twitter';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import LinkRoundedIcon from '@mui/icons-material/LinkRounded';
import FormatQuoteRoundedIcon from '@mui/icons-material/FormatQuoteRounded';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { GET_BOARD_ARTICLE } from '../../apollo/user/query';
import { LIKE_TARGET_BOARD_ARTICLE } from '../../apollo/user/mutation';
import { userVar } from '../../apollo/store';
import { BoardArticle } from '../../libs/types/board-article/board-article';
import { BoardArticleCategory } from '../../libs/enums/board-article.enum';
import { Message } from '../../libs/enums/common.enum';
import { T } from '../../libs/types/common';
import { getErrorMessage } from '../../libs/auth';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../libs/sweetAlert';
import EmptyState from '../../libs/components/common/EmptyState';
import ArticleMeta from '../../libs/components/blog/ArticleMeta';
import BlogSidebar from '../../libs/components/blog/BlogSidebar';
import CommentSection from '../../libs/components/blog/CommentSection';
import { useTranslation } from 'next-i18next/pages';
import AppImage from '../../libs/components/common/AppImage';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

/** screen 26 Blog Detail **/
const BlogDetail: NextPage = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const articleId = router.query.id as string;
	const [article, setArticle] = useState<BoardArticle | null>(null);
	const [notFound, setNotFound] = useState<boolean>(false);

	/** APOLLO REQUESTS **/
	useQuery(GET_BOARD_ARTICLE, {
		fetchPolicy: 'network-only',
		variables: { input: articleId },
		skip: !articleId,
		onCompleted: (data: T) => {
			setArticle(data?.getBoardArticle ?? null);
			setNotFound(false);
		},
		onError: () => setNotFound(true),
	});
	const [likeTargetBoardArticle] = useMutation(LIKE_TARGET_BOARD_ARTICLE);

	/** HANDLERS **/
	const likeHandler = async () => {
		try {
			if (!user?._id) throw new Error(Message.NOT_AUTHENTICATED);
			const result = await likeTargetBoardArticle({ variables: { input: articleId } });
			const updated = result?.data?.likeTargetBoardArticle;
			if (article && updated) setArticle({ ...article, articleLikes: updated.articleLikes, meLiked: updated.meLiked });
		} catch (err: any) {
			sweetMixinErrorAlert(getErrorMessage(err)).then();
		}
	};

	const copyLinkHandler = async () => {
		try {
			await navigator.clipboard.writeText(window.location.href);
			await sweetTopSmallSuccessAlert('Link copied', 800);
		} catch (err) {
			console.log('ERROR, copyLinkHandler:', err);
		}
	};

	const toList = (query: string) => router.push(`/blog?${query}`);

	if (notFound) {
		return (
			<Stack className={'blog-detail-page'}>
				<Stack className={'container'}>
					<EmptyState title={t('This story is not here any more')}>
						<Link href={'/blog'}>
							<Button variant="contained">{t('All stories')}</Button>
						</Link>
					</EmptyState>
				</Stack>
			</Stack>
		);
	}

	const paragraphs = (article?.articleContent ?? '').split(/\n\s*\n/).filter(Boolean);
	const shareUrl = typeof window !== 'undefined' ? encodeURIComponent(window.location.href) : '';
	const shareText = encodeURIComponent(article?.articleTitle ?? '');
	const liked = !!article?.meLiked?.[0]?.myFavorite;

	return (
		<Stack className={'blog-detail-page'}>
			<Stack className={'container column'}>
				{article ? (
					<AppImage
						className={'hero-image'}
						src={article.articleImage}
						alt={article.articleTitle}
						width={760}
						height={520}
						sizes={'(max-width: 1199px) 100vw, 900px'}
					/>
				) : (
					<Skeleton variant="rounded" className={'hero-image'} />
				)}

				<Stack className={'detail-body'}>
					<Stack className={'detail-main'}>
						{article ? (
							<>
								<ArticleMeta article={article} withCategory />
								<h1>{article.articleTitle}</h1>
								<Box className={'author-row'}>
									<Box className={'author'}>
										<AppImage src={article.memberData?.memberImage} alt={''} width={96} height={96} sizes={'48px'} />
										<strong>{article.memberData?.memberFullName ?? t('Clicon')}</strong>
										<span className={'views'}>
											<VisibilityOutlinedIcon /> {article.articleViews}
										</span>
									</Box>
									<Box className={'share'}>
										<Tooltip title={liked ? t('Unlike') : t('Like')}>
											<Button
												className={`like-button ${liked ? 'liked' : ''}`}
												startIcon={liked ? <FavoriteRoundedIcon /> : <FavoriteBorderRoundedIcon />}
												onClick={likeHandler}
											>
												{article.articleLikes}
											</Button>
										</Tooltip>
										<IconButton
											aria-label={t('Share on Facebook') as string}
											component="a"
											target="_blank"
											rel="noopener noreferrer"
											href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`}
										>
											<FacebookRoundedIcon />
										</IconButton>
										<IconButton
											aria-label={t('Share on X') as string}
											component="a"
											target="_blank"
											rel="noopener noreferrer"
											href={`https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareText}`}
										>
											<TwitterIcon />
										</IconButton>
										<IconButton
											aria-label={t('Share on LinkedIn') as string}
											component="a"
											target="_blank"
											rel="noopener noreferrer"
											href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`}
										>
											<LinkedInIcon />
										</IconButton>
										<Tooltip title={t('Copy link')}>
											<IconButton onClick={copyLinkHandler}>
												<LinkRoundedIcon />
											</IconButton>
										</Tooltip>
									</Box>
								</Box>

								<Box className={'article-content'}>
									{paragraphs.map((text, index) => (
										<React.Fragment key={index}>
											<p>{text}</p>
											{index === 1 && (
												<blockquote>
													<FormatQuoteRoundedIcon />
													<span>{article.articleSummary}</span>
												</blockquote>
											)}
										</React.Fragment>
									))}
								</Box>

								{article.articleTags.length > 0 && (
									<Box className={'tag-row'}>
										<span>{t('Tags:')}</span>
										{article.articleTags.map((tag) => (
											<Link key={tag} href={`/blog?tag=${encodeURIComponent(tag)}`} className={'tag'}>
												{tag}
											</Link>
										))}
									</Box>
								)}

								<CommentSection
									articleId={article._id}
									onChanged={(change: number) =>
										setArticle((prev) => (prev ? { ...prev, articleComments: prev.articleComments + change } : prev))
									}
								/>
							</>
						) : (
							<>
								<Skeleton width={'60%'} height={28} />
								<Skeleton width={'90%'} height={56} />
								<Skeleton variant="rounded" height={260} />
							</>
						)}
					</Stack>

					<BlogSidebar
						withSearch
						activeCategory={article?.articleCategory}
						categoryHandler={(category?: BoardArticleCategory) => toList(category ? `category=${category}` : '')}
						tagHandler={(tag?: string) => toList(tag ? `tag=${encodeURIComponent(tag)}` : '')}
						searchHandler={(text: string) => toList(text ? `text=${encodeURIComponent(text)}` : '')}
					/>
				</Stack>
			</Stack>
		</Stack>
	);
};

export default withLayoutBasic(BlogDetail);
