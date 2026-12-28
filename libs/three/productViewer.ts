import { createModel, ModelName } from './models';
import { createStage } from './stage';

export interface ProductViewerHandle {
	/** turn by a step, used by the arrow keys **/
	turn: (x: number, y: number) => void;
	dispose: () => void;
}

const IDLE_SPEED = 0.5; // radians per second until the buyer takes over
const DRAG_SPEED = 0.01; // radians per pixel
const MAX_TILT = 0.7;

/** product page: turn the product by dragging, it keeps rolling a little after letting go **/
export const createProductViewer = (canvas: HTMLCanvasElement, name: ModelName, idle: boolean): ProductViewerHandle => {
	const model = createModel(name);
	const goal = { x: 0, y: -0.4 };
	let touched = !idle; // idle: it turns slowly by itself until the buyer takes over
	let dragging = false;
	let speed = 0;

	const stage = createStage(canvas, (delta) => {
		if (!touched) goal.y += IDLE_SPEED * delta;
		else if (!dragging) {
			goal.y += speed * delta;
			speed *= Math.exp(-delta * 3);
		}
		const follow = 1 - Math.exp(-delta * 14);
		model.group.rotation.y += (goal.y - model.group.rotation.y) * follow;
		model.group.rotation.x += (goal.x - model.group.rotation.x) * follow;
		// a visitor who asked for less motion gets a still model
		if (idle) model.animate?.(delta);
	});
	model.group.rotation.y = goal.y;
	stage.scene.add(model.group);

	const turn = (x: number, y: number) => {
		touched = true;
		goal.y += x;
		goal.x = Math.max(-MAX_TILT, Math.min(MAX_TILT, goal.x + y));
	};

	/** POINTER **/
	const last = { x: 0, y: 0, time: 0 };
	const downHandler = (e: PointerEvent) => {
		if (e.button !== 0) return;
		touched = dragging = true;
		speed = 0;
		Object.assign(last, { x: e.clientX, y: e.clientY, time: e.timeStamp });
		canvas.setPointerCapture(e.pointerId);
	};
	const moveHandler = (e: PointerEvent) => {
		if (!dragging) return;
		const step = (e.clientX - last.x) * DRAG_SPEED;
		// a finger moving up or down scrolls the page, so only the mouse tilts
		turn(step, e.pointerType === 'mouse' ? (e.clientY - last.y) * DRAG_SPEED : 0);
		speed = Math.max(-8, Math.min(8, (step * 1000) / Math.max(e.timeStamp - last.time, 8)));
		Object.assign(last, { x: e.clientX, y: e.clientY, time: e.timeStamp });
	};
	const upHandler = (e: PointerEvent) => {
		dragging = false;
		if (e.timeStamp - last.time > 80) speed = 0; // held still before letting go
	};
	canvas.addEventListener('pointerdown', downHandler);
	canvas.addEventListener('pointermove', moveHandler);
	canvas.addEventListener('pointerup', upHandler);
	canvas.addEventListener('pointercancel', upHandler);
	stage.start();

	return {
		turn,
		dispose: () => {
			canvas.removeEventListener('pointerdown', downHandler);
			canvas.removeEventListener('pointermove', moveHandler);
			canvas.removeEventListener('pointerup', upHandler);
			canvas.removeEventListener('pointercancel', upHandler);
			stage.dispose();
		},
	};
};
