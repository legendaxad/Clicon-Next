import React, { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { Button, IconButton, Stack } from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import PhotoOutlinedIcon from '@mui/icons-material/PhotoOutlined';
import ThreeSixtyRoundedIcon from '@mui/icons-material/ThreeSixtyRounded';
import { useTranslation } from 'next-i18next/pages';
import { sweetMixinErrorAlert } from '../../sweetAlert';
import AppImage from '../common/AppImage';
import type { ModelName } from '../../three/models';

// three.js only loads when a buyer opens the 360° view
const ProductViewer = dynamic(() => import('./ProductViewer'), { ssr: false });

const VISIBLE = 6;

interface ProductGalleryProps {
	images: string[];
	title: string;
	/** the small photo from the card, shown until the big one is loaded **/
	poster?: string;
	model?: ModelName;
}

const ProductGallery = ({ images, title, poster, model }: ProductGalleryProps) => {
	const { t } = useTranslation('common');
	const [active, setActive] = useState<number>(0);
	const [start, setStart] = useState<number>(0);
	const [loaded, setLoaded] = useState<boolean>(false);
	const [turning, setTurning] = useState<boolean>(false);
	const imageKey = images.join();

	/** LIFECYCLES **/
	useEffect(() => {
		setActive(0);
		setStart(0);
		setTurning(false);
	}, [imageKey]);

	/** HANDLERS **/
	const viewerFailHandler = useCallback(() => {
		setTurning(false);
		sweetMixinErrorAlert('Your browser can not show the 360° view').then();
	}, []);

	const moveHandler = (step: number) => {
		const next = (active + step + images.length) % images.length;
		setTurning(false);
		setActive(next);
		if (next < start) setStart(next);
		else if (next >= start + VISIBLE) setStart(next - VISIBLE + 1);
	};

	return (
		<Stack className={'product-gallery'}>
			<div
				className={`main-image ${turning ? 'turning' : ''}`}
				style={poster && !loaded ? { backgroundImage: `url("${poster}")` } : undefined}
			>
				{/* the photo stays under the 360° view, it is the one that flies to the cart */}
				<AppImage
					src={images[active]}
					alt={title}
					sizes={'(max-width: 899px) 100vw, 600px'}
					priority
					onLoad={() => setLoaded(true)}
				/>
				{turning && model && <ProductViewer model={model} title={title} onFail={viewerFailHandler} />}
				{model && (
					<Button
						className={'turn-btn'}
						startIcon={turning ? <PhotoOutlinedIcon /> : <ThreeSixtyRoundedIcon />}
						onClick={() => setTurning(!turning)}
					>
						{turning ? t('Show photo') : t('360° view')}
					</Button>
				)}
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
							onClick={() => {
								setTurning(false);
								setActive(start + index);
							}}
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
