import React, { useEffect, useRef } from 'react';
import { BannerSceneHandle, createBannerScene } from '../../three/bannerScene';
import { ModelName } from '../../three/models';

interface BannerSceneProps {
	model: ModelName;
	/** false when 3D can't run here, the banner then shows its photos **/
	onReady: (ready: boolean) => void;
}

/** 3D product over the home banner slides. Loaded on its own after the page, see HomeBanner **/
const BannerScene = ({ model, onReady }: BannerSceneProps) => {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const sceneRef = useRef<BannerSceneHandle | null>(null);

	/** LIFECYCLES **/
	useEffect(() => {
		const canvas = canvasRef.current;
		const banner = canvas?.closest('.main-widget') as HTMLElement | null;
		if (!canvas || !banner) return;

		let scene: BannerSceneHandle;
		try {
			scene = createBannerScene(canvas);
		} catch (err) {
			onReady(false);
			return;
		}
		sceneRef.current = scene;

		const moveHandler = (e: PointerEvent) => {
			if (e.pointerType !== 'mouse') return;
			const area = banner.getBoundingClientRect();
			scene.point(((e.clientX - area.left) / area.width) * 2 - 1, ((e.clientY - area.top) / area.height) * 2 - 1);
		};
		const leaveHandler = () => scene.point(0, 0);
		const lostHandler = () => onReady(false);
		banner.addEventListener('pointermove', moveHandler);
		banner.addEventListener('pointerleave', leaveHandler);
		canvas.addEventListener('webglcontextlost', lostHandler);

		// nothing is drawn while the banner is scrolled away
		const observer = new IntersectionObserver((entries) => {
			if (entries[entries.length - 1].isIntersecting) scene.start();
			else scene.stop();
		});
		observer.observe(canvas);
		onReady(true);

		return () => {
			observer.disconnect();
			banner.removeEventListener('pointermove', moveHandler);
			banner.removeEventListener('pointerleave', leaveHandler);
			canvas.removeEventListener('webglcontextlost', lostHandler);
			scene.dispose();
			sceneRef.current = null;
		};
	}, [onReady]);

	useEffect(() => {
		sceneRef.current?.show(model);
	}, [model]);

	return <canvas ref={canvasRef} className={'banner-scene'} aria-hidden />;
};

export default BannerScene;
