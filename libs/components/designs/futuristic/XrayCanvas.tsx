import React, { useEffect, useRef } from 'react';
import { createHeroScene, HeroSceneHandle } from '../../../three/heroScene';
import { ModelName } from '../../../three/models';

interface XrayCanvasProps {
	model: ModelName;
	/** 0 = whole, 1 = in pieces **/
	open: number;
	onReady: (ready: boolean) => void;
	className?: string;
}

/** a product that comes apart as far as the slider says **/
const XrayCanvas = ({ model, open, onReady, className }: XrayCanvasProps) => {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const sceneRef = useRef<HeroSceneHandle | null>(null);

	/** LIFECYCLES **/
	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		let scene: HeroSceneHandle;
		try {
			scene = createHeroScene(canvas);
		} catch (err) {
			onReady(false);
			return;
		}
		sceneRef.current = scene;
		// the size of the canvas is read once per visit of the mouse, not on every move
		let area = canvas.getBoundingClientRect();
		const enterHandler = () => {
			area = canvas.getBoundingClientRect();
		};
		const moveHandler = (e: PointerEvent) => {
			if (e.pointerType !== 'mouse') return;
			scene.point(((e.clientX - area.left) / area.width) * 2 - 1, ((e.clientY - area.top) / area.height) * 2 - 1);
		};
		const leaveHandler = () => scene.point(0, 0);
		canvas.addEventListener('pointerenter', enterHandler);
		canvas.addEventListener('pointermove', moveHandler);
		canvas.addEventListener('pointerleave', leaveHandler);
		const observer = new IntersectionObserver((entries) => {
			if (entries[entries.length - 1].isIntersecting) scene.start();
			else scene.stop();
		});
		observer.observe(canvas);
		onReady(true);

		return () => {
			observer.disconnect();
			canvas.removeEventListener('pointerenter', enterHandler);
			canvas.removeEventListener('pointermove', moveHandler);
			canvas.removeEventListener('pointerleave', leaveHandler);
			scene.dispose();
			sceneRef.current = null;
		};
	}, [onReady]);

	useEffect(() => {
		sceneRef.current?.show(model);
	}, [model]);

	useEffect(() => {
		sceneRef.current?.takeApart(open);
	}, [open]);

	return <canvas ref={canvasRef} className={className} aria-hidden />;
};

export default XrayCanvas;
