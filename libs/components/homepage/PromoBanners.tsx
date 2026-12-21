import React from 'react';
import Link from 'next/link';
import { Box, Button, Stack } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { useMoney } from '../common/PriceTag';

export const FeaturedSide = () => (
	<Box className={'promo-tall yellow'}>
		<span className={'eyebrow'}>COMPUTER & ACCESSORIES</span>
		<h3>32% Discount</h3>
		<p>For all ellectronics products</p>
		<span className={'offer'}>
			Offers ends in: <strong>ENDS OF CHRISTMAS</strong>
		</span>
		<Link href={'/shop?sale=true'}>
			<Button variant="contained" endIcon={<ArrowForwardRoundedIcon />}>
				SHOP NOW
			</Button>
		</Link>
		<img src="/img/banner/keyboard.jpg" alt="Computer and accessories" />
	</Box>
);

export const AccessoriesSide = () => {
	const money = useMoney();
	return (
		<Stack className={'side-stack'}>
			<Box className={'promo-tall cream'}>
				<img src="/img/banner/headphone.jpg" alt="Wireless earbuds" />
				<h3>Xiaomi True Wireless Earbuds</h3>
				<p>Escape the noise, It&apos;s time to hear the magic with Xiaomi Earbuds.</p>
				<span className={'offer'}>
					Only for: <strong>{money(299)} USD</strong>
				</span>
				<Link href={'/shop?text=earbuds'}>
					<Button variant="contained" endIcon={<ArrowForwardRoundedIcon />}>
						SHOP NOW
					</Button>
				</Link>
			</Box>
			<Box className={'promo-short navy'}>
				<span className={'eyebrow'}>SUMMER SALES</span>
				<h3>37% DISCOUNT</h3>
				<p>
					only for <strong>SmartPhone</strong> product.
				</p>
				<Link href={'/shop?text=phone'}>
					<Button variant="contained" endIcon={<ArrowForwardRoundedIcon />}>
						SHOP NOW
					</Button>
				</Link>
			</Box>
		</Stack>
	);
};

export const DoubleBanner = () => (
	<Stack className={'double-banner'}>
		<Stack className={'container'}>
			<Box className={'promo-wide light'}>
				<Box className={'content'}>
					<span className={'badge-blue'}>INTRODUCING</span>
					<h3>New Apple Homepod Mini</h3>
					<p>Jam-packed with innovation, HomePod mini delivers unexpectedly.</p>
					<Link href={'/shop?text=apple'}>
						<Button variant="contained" endIcon={<ArrowForwardRoundedIcon />}>
							SHOP NOW
						</Button>
					</Link>
				</Box>
				<img src="/img/banner/headphone.jpg" alt="Apple" />
			</Box>
			<Box className={'promo-wide dark'}>
				<Box className={'content'}>
					<span className={'badge-yellow'}>INTRODUCING NEW</span>
					<h3>Xiaomi Mi 11 Ultra 12GB+256GB</h3>
					<p>*Data provided by internal laboratories. Industry measurment.</p>
					<Link href={'/shop?text=phone'}>
						<Button variant="contained" endIcon={<ArrowForwardRoundedIcon />}>
							SHOP NOW
						</Button>
					</Link>
				</Box>
				<img src="/img/banner/pixel.png" alt="Smartphone" />
			</Box>
		</Stack>
	</Stack>
);

export const MacbookBanner = () => {
	const money = useMoney();
	return (
		<Stack className={'macbook-banner'}>
			<Stack className={'container'}>
				<Box className={'content'}>
					<span className={'badge-blue'}>SAVE UP TO $200.00</span>
					<h2>Macbook Pro</h2>
					<p>Apple M1 Max Chip. 32GB Unified Memory, 1TB SSD Storage</p>
					<Link href={'/shop?text=macbook'}>
						<Button variant="contained" endIcon={<ArrowForwardRoundedIcon />}>
							SHOP NOW
						</Button>
					</Link>
				</Box>
				<Box className={'image'}>
					<span className={'price-circle'}>{money(1999)}</span>
					<img src="/img/banner/macbook.jpg" alt="Macbook Pro" />
				</Box>
			</Stack>
		</Stack>
	);
};
