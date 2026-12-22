import React, { useEffect, useState } from 'react';
import { IconButton, Stack } from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import AppImage from '../common/AppImage';

const VISIBLE = 6;

const ProductGallery = ({ images, title }: { images: string[]; title: string }) => {
	const [active, setActive] = useState<number>(0);
	const [start, setStart] = useState<number>(0);

	/** LIFECYCLES **/
	useEffect(() => {
		setActive(0);
		setStart(0);
	}, [images]);

	/** HANDLERS **/
	const moveHandler = (step: number) => {
		const next = (active + step + images.length) % images.length;
		setActive(next);
		if (next < start) setStart(next);
		else if (next >= start + VISIBLE) setStart(next - VISIBLE + 1);
	};

	return (
		<Stack className={'product-gallery'}>
			<div className={'main-image'}>
				<AppImage src={images[active]} alt={title} sizes={'(max-width: 899px) 100vw, 600px'} priority />
			</div>
			{images.length > 1 && (
				<Stack className={'thumbs'}>
					<IconButton className={'arrow left'} onClick={() => moveHandler(-1)}>
						<ArrowBackRoundedIcon />
					</IconButton>
					{images.slice(start, start + VISIBLE).map((image, index) => (
						<div
							key={image + index}
							className={`thumb ${start + index === active ? 'active' : ''}`}
							onClick={() => setActive(start + index)}
						>
							<AppImage src={image} alt={title} sizes={'96px'} />
						</div>
					))}
					<IconButton className={'arrow right'} onClick={() => moveHandler(1)}>
						<ArrowForwardRoundedIcon />
					</IconButton>
				</Stack>
			)}
		</Stack>
	);
};

export default ProductGallery;
