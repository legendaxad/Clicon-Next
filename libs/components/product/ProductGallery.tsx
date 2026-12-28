import React, { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { Button, Dialog, IconButton, Stack } from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import ThreeSixtyRoundedIcon from '@mui/icons-material/ThreeSixtyRounded';
import ZoomInRoundedIcon from '@mui/icons-material/ZoomInRounded';
import { useTranslation } from 'next-i18next/pages';
import { sweetMixinErrorAlert } from '../../sweetAlert';
import AppImage from '../common/AppImage';
import type { ModelName } from '../../three/models';

// three.js only loads when a buyer opens the 360° view
const ProductViewer = dynamic(() => import('./ProductViewer'), { ssr: false });

const TURN = -1; // the 360° view sits in the thumb row after the photos

interface ProductGalleryProps {
	images: string[];
	title: string;
	/** the small photo from the card, shown until the big one is loaded **/
	poster?: string;
	model?: ModelName;
}

/** big photo, all angles below it. The mouse magnifies, a click or tap opens the photo full screen **/
const ProductGallery = ({ images, title, poster, model }: ProductGalleryProps) => {
	const { t } = useTranslation('common');
	const [active, setActive] = useState<number>(0);
	const [loaded, setLoaded] = useState<boolean>(false);
	const [full, setFull] = useState<boolean>(false);
	const [zoomed, setZoomed] = useState<boolean>(false);
	const imageKey = images.join();
	const turning = active === TURN;
	const photo = images[turning ? 0 : active] ?? images[0];

	/** LIFECYCLES **/
	useEffect(() => {
		setActive(0);
	}, [imageKey]);

	/** HANDLERS **/
	const viewerFailHandler = useCallback(() => {
		setActive(0);
		sweetMixinErrorAlert('Your browser can not show the 360° view').then();
	}, []);

	const moveHandler = (step: number) => {
		setZoomed(false);
		setActive((Math.max(active, 0) + step + images.length) % images.length);
	};

	const magnifyHandler = (e: React.PointerEvent<HTMLButtonElement>) => {
		if (e.pointerType !== 'mouse') return;
		const area = e.currentTarget.getBoundingClientRect();
		e.currentTarget.style.setProperty('--zoom-x', `${((e.clientX - area.left) / area.width) * 100}%`);
		e.currentTarget.style.setProperty('--zoom-y', `${((e.clientY - area.top) / area.height) * 100}%`);
	};

	const fullKeyHandler = (e: React.KeyboardEvent) => {
		if (e.key === 'ArrowRight') moveHandler(1);
		if (e.key === 'ArrowLeft') moveHandler(-1);
	};

	return (
		<Stack className={'product-gallery'}>
			<div
				className={`main-image ${turning ? 'turning' : ''}`}
				style={poster && !loaded ? { backgroundImage: `url("${poster}")` } : undefined}
			>
				{/* the photo stays under the 360° view, it is the one that flies to the cart */}
				<button
					type="button"
					className={'zoom-area'}
					aria-label={t('Open the photo full screen') as string}
					tabIndex={turning ? -1 : 0}
					onPointerMove={magnifyHandler}
					onClick={() => setFull(true)}
				>
					<AppImage
						src={photo}
						alt={title}
						sizes={'(max-width: 899px) 100vw, 680px'}
						priority
						onLoad={() => setLoaded(true)}
					/>
				</button>
				{!turning && <ZoomInRoundedIcon className={'zoom-hint'} />}
				{turning && model && <ProductViewer model={model} title={title} onFail={viewerFailHandler} />}
			</div>
			{(images.length > 1 || model) && (
				<div className={'thumbs'}>
					{images.map((image, index) => (
						<button
							key={image + index}
							type="button"
							className={`thumb ${index === active ? 'active' : ''}`}
							aria-label={t('Photo {{n}}', { n: index + 1 }) as string}
							aria-pressed={index === active}
							onClick={() => setActive(index)}
						>
							<AppImage src={image} alt={''} sizes={'84px'} />
						</button>
					))}
					{model && (
						<Button
							className={`thumb turn-btn ${turning ? 'active' : ''}`}
							aria-pressed={turning}
							onClick={() => setActive(turning ? 0 : TURN)}
						>
							<ThreeSixtyRoundedIcon />
							{t('360° view')}
						</Button>
					)}
				</div>
			)}

			<Dialog
				open={full}
				fullScreen
				className={'photo-full'}
				aria-label={title}
				onClose={() => setFull(false)}
				onKeyDown={fullKeyHandler}
				TransitionProps={{ onExited: () => setZoomed(false) }}
			>
				<IconButton className={'close'} onClick={() => setFull(false)} aria-label={t('Close') as string}>
					<CloseRoundedIcon />
				</IconButton>
				<div className={`photo-stage ${zoomed ? 'zoomed' : ''}`} onClick={() => setZoomed(!zoomed)}>
					<AppImage src={photo} alt={title} width={1200} height={1200} sizes={'100vw'} />
				</div>
				{images.length > 1 && (
					<div className={'photo-nav'}>
						<IconButton onClick={() => moveHandler(-1)} aria-label={t('Previous photo') as string}>
							<ArrowBackRoundedIcon />
						</IconButton>
						<span>
							{Math.max(active, 0) + 1} / {images.length}
						</span>
						<IconButton onClick={() => moveHandler(1)} aria-label={t('Next photo') as string}>
							<ArrowForwardRoundedIcon />
						</IconButton>
					</div>
				)}
			</Dialog>
		</Stack>
	);
};

export default ProductGallery;
