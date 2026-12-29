import React, { useEffect, useRef } from 'react';
import { createRingScene, RingSceneHandle } from '../../../three/ringScene';
import { ModelName } from '../../../three/models';

interface RingCanvasProps {
	models: ModelName[];
	/** counts up or down with every press of an arrow button **/
	turns: number;
	onFront: (index: number) => void;
	/** false when 3D can't run here, the picture then stays **/
	onReady: (ready: boolean) => void;
	className?: string;
}

/** the ring of products, loaded on its own after the page **/
const RingCanvas = ({ models, turns, onFront, onReady, className }: RingCanvasProps) => {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const sceneRef = useRef<RingSceneHandle | null>(null);
	const turnsRef = useRef<number>(turns);

	/** LIFECYCLES **/
	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		let scene: RingSceneHandle;
		try {
			scene = createRingScene(canvas, onFront);
		} catch (err) {
			onReady(false);
			return;
		}
		sceneRef.current = scene;
		const lostHandler = () => onReady(false);
		canvas.addEventListener('webglcontextlost', lostHandler);
		const observer = new IntersectionObserver((entries) => {
			if (entries[entries.length - 1].isIntersecting) scene.start();
			else scene.stop();
		});
		observer.observe(canvas);
		onReady(true);

		return () => {
			observer.disconnect();
			canvas.removeEventListener('webglcontextlost', lostHandler);
			scene.dispose();
			sceneRef.current = null;
		};
	}, [onFront, onReady]);

	useEffect(() => {
		sceneRef.current?.fill(models);
	}, [models]);

	useEffect(() => {
		const way = turns - turnsRef.current;
		turnsRef.current = turns;
		if (way) sceneRef.current?.step(way);
	}, [turns]);

	return <canvas ref={canvasRef} className={className} aria-hidden />;
};

export default RingCanvas;
