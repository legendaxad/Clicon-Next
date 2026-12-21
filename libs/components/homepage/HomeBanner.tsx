import React from 'react';
import Link from 'next/link';
import { Box, Button, Stack } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import CreditCardOutlinedIcon from '@mui/icons-material/CreditCardOutlined';
import HeadsetMicOutlinedIcon from '@mui/icons-material/HeadsetMicOutlined';
import { useMoney } from '../common/PriceTag';

const features = [
	{ icon: <LocalShippingOutlinedIcon />, title: 'FASTED DELIVERY', text: 'Delivery in 24/H' },
	{ icon: <EmojiEventsOutlinedIcon />, title: '24 HOURS RETURN', text: '100% money-back guarantee' },
	{ icon: <CreditCardOutlinedIcon />, title: 'SECURE PAYMENT', text: 'Your money is safe' },
	{ icon: <HeadsetMicOutlinedIcon />, title: 'SUPPORT 24/7', text: 'Live contact/message' },
];

/** screen 01 header widgets: main slider, two small promos and the feature strip **/
const HomeBanner = () => {
	const money = useMoney();

	return (
		<Stack className={'home-banner'}>
			<Stack className={'container'}>
				<Stack className={'widgets'}>
					<Box className={'main-widget'}>
						<Box className={'content'}>
							<span className={'eyebrow'}>THE BEST PLACE TO PLAY</span>
							<h2>Xbox Consoles</h2>
							<p>Save up to 50% on select Xbox games. Get 3 months of PC Game Pass for $2 USD.</p>
							<Link href={'/shop?text=xbox'}>
								<Button variant="contained" endIcon={<ArrowForwardRoundedIcon />}>
									SHOP NOW
								</Button>
							</Link>
							<Box className={'dots'}>
								<span className={'active'} />
								<span />
								<span />
							</Box>
						</Box>
						<img src="/img/banner/xbox.png" alt="Xbox Consoles" />
						<span className={'price-circle'}>{money(299)}</span>
					</Box>
					<Stack className={'small-widgets'}>
						<Box className={'small-widget dark'}>
							<Box className={'content'}>
								<span className={'eyebrow'}>SUMMER SALES</span>
								<h3>New Google Pixel 6 Pro</h3>
								<Link href={'/shop?text=pixel'}>
									<Button variant="contained" endIcon={<ArrowForwardRoundedIcon />}>
										SHOP NOW
									</Button>
								</Link>
							</Box>
							<img src="/img/banner/pixel.png" alt="Google Pixel 6 Pro" />
							<span className={'off-tag'}>29% OFF</span>
						</Box>
						<Box className={'small-widget light'}>
							<img src="/img/banner/earbuds.png" alt="Xiaomi FlipBuds Pro" />
							<Box className={'content'}>
								<h3>Xiaomi FlipBuds Pro</h3>
								<span className={'price'}>{money(299)} USD</span>
								<Link href={'/shop?text=flipbuds'}>
									<Button variant="contained" endIcon={<ArrowForwardRoundedIcon />}>
										SHOP NOW
									</Button>
								</Link>
							</Box>
						</Box>
					</Stack>
				</Stack>
				<Stack className={'features'}>
					{features.map((feature) => (
						<Box key={feature.title} className={'feature'}>
							{feature.icon}
							<Box>
								<strong>{feature.title}</strong>
								<span>{feature.text}</span>
							</Box>
						</Box>
					))}
				</Stack>
			</Stack>
		</Stack>
	);
};

export default HomeBanner;
