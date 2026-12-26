import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'next-i18next/pages';
import { prefersReducedMotion } from '../../motion';
import { createProductViewer, ProductViewerHandle } from '../../three/productViewer';
import { ModelName } from '../../three/models';

interface ProductViewerProps {
	model: ModelName;
	title: string;
	onFail: () => void;
}

const KEY_STEP = 0.25; // radians

/** 360° view: drag, swipe or use the arrow keys to turn the product **/
const ProductViewer = ({ model, title, onFail }: ProductViewerProps) => {
	const { t } = useTranslation('common');
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const viewerRef = useRef<ProductViewerHandle | null>(null);

	/** LIFECYCLES **/
	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		try {
			viewerRef.current = createProductViewer(canvas, model, !prefersReducedMotion());
		} catch (err) {
			onFail();
			return;
		}
		return () => {
			viewerRef.current?.dispose();
			viewerRef.current = null;
		};
	}, [model, onFail]);

	/** HANDLERS **/
	const keyHandler = (e: React.KeyboardEvent) => {
		const steps: { [key: string]: [number, number] } = {
			ArrowLeft: [-KEY_STEP, 0],
			ArrowRight: [KEY_STEP, 0],
			ArrowUp: [0, -KEY_STEP],
			ArrowDown: [0, KEY_STEP],
		};
		if (!steps[e.key]) return;
		e.preventDefault();
		viewerRef.current?.turn(...steps[e.key]);
	};

	return (
		<div
			className={'product-viewer'}
			tabIndex={0}
			role={'img'}
			aria-label={`${title}, ${t('360° view')}`}
			onKeyDown={keyHandler}
		>
			<canvas ref={canvasRef} />
			<span className={'hint'}>{t('Drag to turn')}</span>
		</div>
	);
};

export default ProductViewer;
