import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { useLazyQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next';
import { Box, ClickAwayListener } from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { GET_SEARCH_SUGGESTIONS } from '../../../apollo/user/query';
import { SearchSuggestion } from '../../types/product/product';
import { getImageUrl } from '../../utils';
import PriceTag from './PriceTag';

/** top bar search: 300 ms debounce, then getSearchSuggestions (text index + prefix match) **/
const SearchBox = () => {
	const router = useRouter();
	const { t } = useTranslation('common');
	const [text, setText] = useState<string>('');
	const [open, setOpen] = useState<boolean>(false);
	const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
	const [activeIndex, setActiveIndex] = useState<number>(-1);
	const timer = useRef<any>(null);

	/** APOLLO REQUESTS **/
	const [getSearchSuggestions] = useLazyQuery(GET_SEARCH_SUGGESTIONS, { fetchPolicy: 'network-only' });

	/** LIFECYCLES **/
	useEffect(() => {
		setText((router.query.text as string) ?? '');
	}, [router.query.text]);

	useEffect(() => {
		clearTimeout(timer.current);
		const word = text.trim();
		if (word.length < 2) {
			setSuggestions([]);
			return;
		}
		timer.current = setTimeout(async () => {
			const { data } = await getSearchSuggestions({ variables: { text: word } });
			setSuggestions(data?.getSearchSuggestions ?? []);
			setActiveIndex(-1);
		}, 300);
		return () => clearTimeout(timer.current);
	}, [text]);

	/** HANDLERS **/
	const searchHandler = async () => {
		setOpen(false);
		const word = text.trim();
		await router.push(word ? `/shop?text=${encodeURIComponent(word)}` : '/shop');
	};

	const pickHandler = async (item: SearchSuggestion) => {
		setOpen(false);
		await router.push(`/shop/detail?id=${item._id}`);
	};

	const keyDownHandler = (e: React.KeyboardEvent<HTMLInputElement>) => {
		if (e.key === 'ArrowDown') setActiveIndex(Math.min(activeIndex + 1, suggestions.length - 1));
		else if (e.key === 'ArrowUp') setActiveIndex(Math.max(activeIndex - 1, -1));
		else if (e.key === 'Escape') setOpen(false);
		else if (e.key === 'Enter') {
			if (activeIndex > -1 && suggestions[activeIndex]) pickHandler(suggestions[activeIndex]);
			else searchHandler();
		}
	};

	return (
		<ClickAwayListener onClickAway={() => setOpen(false)}>
			<Box className={'search-box'}>
				<input
					type="text"
					value={text}
					placeholder={t('Search for anything...') as string}
					onChange={(e) => {
						setText(e.target.value);
						setOpen(true);
					}}
					onFocus={() => setOpen(true)}
					onKeyDown={keyDownHandler}
				/>
				<SearchRoundedIcon onClick={searchHandler} />
				{open && suggestions.length > 0 && (
					<Box className={'search-suggestions'}>
						{suggestions.map((item, index) => (
							<Box
								key={item._id}
								className={`suggestion ${index === activeIndex ? 'active' : ''}`}
								onMouseEnter={() => setActiveIndex(index)}
								onClick={() => pickHandler(item)}
							>
								<img src={getImageUrl(item.productImage)} alt={item.productTitle} />
								<Box className={'text'}>
									<p>{item.productTitle}</p>
									<span>{item.productBrand}</span>
								</Box>
								<PriceTag price={item.productPrice} salePrice={item.productSalePrice} />
							</Box>
						))}
						<Box className={'suggestion all'} onClick={searchHandler}>
							{t('See all results for "')}
							{text.trim()}
							{t('"')}
						</Box>
					</Box>
				)}
			</Box>
		</ClickAwayListener>
	);
};

export default SearchBox;
