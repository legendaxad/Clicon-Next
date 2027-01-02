import React, { useEffect, useRef } from 'react';
import { createHeroScene, HeroSceneHandle } from '../../three/heroScene';
import { ModelName } from '../../three/models';

interface HeroCanvasProps {
	model: ModelName;
	open: boolean;
	/** false when 3D can't run here, the hero then keeps its pictures **/
	onReady: (ready: boolean) => void;
}

/** 3D product of the home hero. Loaded on its own after the page, see Hero **/
const HeroCanvas = ({ model, open, onReady }: HeroCanvasProps) => {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const sceneRef = useRef<HeroSceneHandle | null>(null);
	const openRef = useRef<boolean>(open);

	/** LIFECYCLES **/
	useEffect(() => {
		const canvas = canvasRef.current;
		const hero = canvas?.closest('.hero') as HTMLElement | null;
		if (!canvas || !hero) return;

		let scene: HeroSceneHandle;
		try {
			scene = createHeroScene(canvas, hero.querySelector<HTMLElement>('.hero-photo') ?? canvas);
		} catch (err) {
			onReady(false);
			return;
		}
		sceneRef.current = scene;

		const moveHandler = (e: PointerEvent) => {
			if (e.pointerType !== 'mouse') return;
			const area = hero.getBoundingClientRect();
			scene.point(((e.clientX - area.left) / area.width) * 2 - 1, ((e.clientY - area.top) / area.height) * 2 - 1);
		};
		const leaveHandler = () => scene.point(0, 0);
		// the product comes apart while the hero scrolls away
		const scrollHandler = () => {
			if (openRef.current) return;
			const area = hero.getBoundingClientRect();
			scene.takeApart(Math.min(Math.max(-area.top / area.height, 0) * 1.6, 1));
		};
		const lostHandler = () => onReady(false);
		hero.addEventListener('pointermove', moveHandler);
		hero.addEventListener('pointerleave', leaveHandler);
		window.addEventListener('scroll', scrollHandler, { passive: true });
		canvas.addEventListener('webglcontextlost', lostHandler);

		// nothing is drawn while the hero is out of sight
		const observer = new IntersectionObserver((entries) => {
			if (entries[entries.length - 1].isIntersecting) scene.start();
			else scene.stop();
		});
		observer.observe(canvas);
		// the picture leaves once the first frames are drawn, so the tile is never empty
		let frame = requestAnimationFrame(() => {
			frame = requestAnimationFrame(() => {
				frame = requestAnimationFrame(() => onReady(true));
			});
		});

		return () => {
			cancelAnimationFrame(frame);
			observer.disconnect();
			hero.removeEventListener('pointermove', moveHandler);
			hero.removeEventListener('pointerleave', leaveHandler);
			window.removeEventListener('scroll', scrollHandler);
			canvas.removeEventListener('webglcontextlost', lostHandler);
			scene.dispose();
			sceneRef.current = null;
		};
	}, [onReady]);

	useEffect(() => {
		sceneRef.current?.show(model);
	}, [model]);

	useEffect(() => {
		openRef.current = open;
		sceneRef.current?.takeApart(open ? 1 : 0);
	}, [open]);

	return <canvas ref={canvasRef} className={'hero-canvas'} aria-hidden />;
};

export default HeroCanvas;
