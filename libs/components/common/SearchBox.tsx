import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useLazyQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next/pages';
import { Box, ClickAwayListener, IconButton } from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import HistoryRoundedIcon from '@mui/icons-material/HistoryRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded';
import { GET_PRODUCT_FACETS, GET_PRODUCTS, GET_SEARCH_SUGGESTIONS } from '../../../apollo/user/query';
import { FacetCount, Product, SearchSuggestion } from '../../types/product/product';
import { Direction } from '../../enums/common.enum';
import PriceTag from './PriceTag';
import AppImage from './AppImage';

const RECENT_KEY = 'recentSearches';
const RECENT_MAX = 6;

const readRecent = (): string[] => {
	try {
		return JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]');
	} catch {
		return [];
	}
};

/** bolds the part of the title that matches what the buyer typed **/
const Highlight = ({ text, word }: { text: string; word: string }) => {
	const index = text.toLowerCase().indexOf(word.toLowerCase());
	if (!word || index < 0) return <>{text}</>;
	return (
		<>
			{text.slice(0, index)}
			<mark>{text.slice(index, index + word.length)}</mark>
			{text.slice(index + word.length)}
		</>
	);
};

/** top bar search: recent and popular searches when empty, then getSearchSuggestions after a 300 ms debounce **/
const SearchBox = () => {
	const router = useRouter();
	const { t } = useTranslation('common');
	const [text, setText] = useState<string>('');
	const [open, setOpen] = useState<boolean>(false);
	const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
	const [searching, setSearching] = useState<boolean>(false);
	const [recent, setRecent] = useState<string[]>([]);
	const [activeIndex, setActiveIndex] = useState<number>(-1);
	const timer = useRef<any>(null);
	const word = text.trim();
	const typing = word.length >= 2;

	/** APOLLO REQUESTS **/
	const [getSearchSuggestions] = useLazyQuery(GET_SEARCH_SUGGESTIONS, { fetchPolicy: 'network-only' });
	const [getTrending, { data: trendingData, called: trendingCalled }] = useLazyQuery(GET_PRODUCTS);
	const [getTags, { data: tagsData }] = useLazyQuery(GET_PRODUCT_FACETS);
	// real tags of the catalog, so every suggestion finds something
	const popularTags: FacetCount[] = tagsData?.getProductFacets?.tags ?? [];
	const trending: Product[] = trendingData?.getProducts?.list ?? [];

	/** LIFECYCLES **/
	useEffect(() => {
		setText((router.query.text as string) ?? '');
	}, [router.query.text]);

	useEffect(() => {
		setRecent(readRecent());
	}, []);

	useEffect(() => {
		clearTimeout(timer.current);
		setActiveIndex(-1);
		if (!typing) {
			setSuggestions([]);
			setSearching(false);
			return;
		}
		setSearching(true);
		timer.current = setTimeout(async () => {
			const { data } = await getSearchSuggestions({ variables: { text: word } });
			setSuggestions(data?.getSearchSuggestions ?? []);
			setSearching(false);
		}, 300);
		return () => clearTimeout(timer.current);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [word]);

	/** HANDLERS **/
	const saveRecent = (value: string) => {
		if (!value) return;
		const list = [value, ...recent.filter((ele) => ele.toLowerCase() !== value.toLowerCase())].slice(0, RECENT_MAX);
		setRecent(list);
		localStorage.setItem(RECENT_KEY, JSON.stringify(list));
	};

	const removeRecentHandler = (e: React.MouseEvent, value?: string) => {
		e.stopPropagation();
		const list = value ? recent.filter((ele) => ele !== value) : [];
		setRecent(list);
		localStorage.setItem(RECENT_KEY, JSON.stringify(list));
	};

	const searchHandler = async (value: string = word) => {
		setOpen(false);
		setText(value);
		saveRecent(value);
		await router.push(value ? `/shop?text=${encodeURIComponent(value)}` : '/shop');
	};

	const pickHandler = async (id: string) => {
		setOpen(false);
		saveRecent(word);
		await router.push(`/shop/detail?id=${id}`);
	};

	const openHandler = () => {
		setOpen(true);
		if (trendingCalled) return;
		getTags({ variables: { input: {} } });
		getTrending({
			variables: { input: { page: 1, limit: 4, sort: 'productRank', direction: Direction.DESC, search: {} } },
		});
	};

	const closeHandler = () => setOpen(false);

	const keyDownHandler = (e: React.KeyboardEvent<HTMLInputElement>) => {
		const count = typing ? suggestions.length : recent.length;
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			setOpen(true);
			setActiveIndex(Math.min(activeIndex + 1, count - 1));
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			setActiveIndex(Math.max(activeIndex - 1, -1));
		} else if (e.key === 'Escape') setOpen(false);
		else if (e.key === 'Enter') {
			if (typing && suggestions[activeIndex]) pickHandler(suggestions[activeIndex]._id);
			else if (!typing && recent[activeIndex]) searchHandler(recent[activeIndex]);
			else searchHandler();
		}
	};

	const popularChips = popularTags.length > 0 && (
		<Box className={'search-group'}>
			<span className={'group-title'}>{t('Popular searches')}</span>
			<Box className={'chips'}>
				{popularTags.slice(0, 8).map((ele) => (
					<Link
						key={ele.key}
						href={`/shop?tag=${encodeURIComponent(ele.key)}`}
						className={'chip'}
						onClick={closeHandler}
					>
						{t(ele.key)}
					</Link>
				))}
			</Box>
		</Box>
	);

	const productRow = (
		id: string,
		image: string,
		title: string,
		sub: string,
		price: number,
		sale?: number | null,
		index = -1,
	) => (
		<Box
			key={id}
			className={`suggestion ${index > -1 && index === activeIndex ? 'active' : ''}`}
			onMouseEnter={() => index > -1 && setActiveIndex(index)}
			onClick={() => pickHandler(id)}
		>
			<AppImage src={image} alt={title} sizes={'48px'} />
			<Box className={'text'}>
				<p>
					<Highlight text={title} word={typing ? word : ''} />
				</p>
				<span>{sub}</span>
			</Box>
			<PriceTag price={price} salePrice={sale} />
		</Box>
	);

	return (
		<ClickAwayListener onClickAway={() => setOpen(false)}>
			<Box className={'search-box'}>
				<input
					type="search"
					value={text}
					placeholder={t('Search for anything...') as string}
					enterKeyHint={'search'}
					onChange={(e) => {
						setText(e.target.value);
						setOpen(true);
					}}
					onFocus={openHandler}
					onKeyDown={keyDownHandler}
				/>
				{text && (
					<IconButton className={'clear-text'} aria-label={t('Clear') as string} onClick={() => setText('')}>
						<CloseRoundedIcon />
					</IconButton>
				)}
				<SearchRoundedIcon onClick={() => searchHandler()} />
				{open && (
					<Box className={'search-suggestions'}>
						{typing ? (
							<>
								{searching && suggestions.length === 0 && <p className={'search-note'}>{t('Searching...')}</p>}
								{!searching && suggestions.length === 0 && (
									<>
										<p className={'search-note'}>
											{t('No products match "')}
											{word}
											{t('"')}
										</p>
										{popularChips}
									</>
								)}
								{suggestions.map((item, index) =>
									productRow(
										item._id,
										item.productImage ?? '',
										item.productTitle,
										item.productBrand ?? '',
										item.productPrice,
										item.productSalePrice,
										index,
									),
								)}
								{suggestions.length > 0 && (
									<Box className={'suggestion all'} onClick={() => searchHandler()}>
										{t('See all results for "')}
										{word}
										{t('"')}
									</Box>
								)}
							</>
						) : (
							<>
								{recent.length > 0 && (
									<Box className={'search-group'}>
										<Box className={'group-head'}>
											<span className={'group-title'}>{t('Recent searches')}</span>
											<span className={'clear-all'} onClick={(e) => removeRecentHandler(e)}>
												{t('Clear all')}
											</span>
										</Box>
										{recent.map((ele, index) => (
											<Box
												key={ele}
												className={`recent ${index === activeIndex ? 'active' : ''}`}
												onMouseEnter={() => setActiveIndex(index)}
												onClick={() => searchHandler(ele)}
											>
												<HistoryRoundedIcon />
												<span>{ele}</span>
												<IconButton aria-label={t('Remove') as string} onClick={(e) => removeRecentHandler(e, ele)}>
													<CloseRoundedIcon />
												</IconButton>
											</Box>
										))}
									</Box>
								)}
								{popularChips}
								{trending.length > 0 && (
									<Box className={'search-group'}>
										<span className={'group-title'}>
											<TrendingUpRoundedIcon /> {t('Trending now')}
										</span>
										{trending.map((product) =>
											productRow(
												product._id,
												product.productImages[0],
												product.productTitle,
												product.productBrand,
												product.productPrice,
												product.productSalePrice,
											),
										)}
									</Box>
								)}
							</>
						)}
					</Box>
				)}
			</Box>
		</ClickAwayListener>
	);
};

export default SearchBox;
