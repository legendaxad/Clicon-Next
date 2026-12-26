import { createModel, ModelName, ProductModel } from './models';
import { createStage } from './stage';

export interface BannerSceneHandle {
	show: (name: ModelName) => void;
	/** where the mouse is over the banner, -1 to 1 on both axes, 0 0 is the resting pose **/
	point: (x: number, y: number) => void;
	start: () => void;
	stop: () => void;
	dispose: () => void;
}

interface Actor extends ProductModel {
	enter: number; // 0 to 1, below 0 it still waits for the one before it
	leave: number; // 0 to 1
}

const ENTER_TIME = 1.1;
const LEAVE_TIME = 0.35;

const easeOut = (value: number) => 1 - Math.pow(1 - value, 4);
/** goes a little past the end and settles back **/
const easeOutBack = (value: number) => 1 + 2.4 * Math.pow(value - 1, 3) + 1.4 * Math.pow(value - 1, 2);

/** home banner: one product at a time, it turns in with its slide and leans after the mouse **/
export const createBannerScene = (canvas: HTMLCanvasElement): BannerSceneHandle => {
	const actors: { [name: string]: Actor } = {};
	const target = { x: 0, y: 0 };
	const lean = { x: 0, y: 0 };
	let current: ModelName | null = null;
	let clock = 0;

	const stage = createStage(canvas, (delta) => {
		clock += delta;
		const follow = 1 - Math.exp(-delta * 6); // same speed on 60 and 120 Hz screens
		lean.x += (target.x - lean.x) * follow;
		lean.y += (target.y - lean.y) * follow;

		let floor = 0;
		Object.keys(actors).forEach((name) => {
			const actor = actors[name];
			if (name === current) actor.enter = Math.min(actor.enter + delta / ENTER_TIME, 1);
			else actor.leave = Math.min(actor.leave + delta / LEAVE_TIME, 1);

			const enter = Math.max(actor.enter, 0);
			const size = enter ? easeOutBack(enter) * (1 - actor.leave * actor.leave) : 0;
			actor.group.visible = size > 0.01;
			if (!actor.group.visible) return;

			actor.group.scale.setScalar(size);
			actor.group.rotation.y =
				lean.x * 0.6 + Math.sin(clock * 0.6) * 0.14 - (1 - easeOut(enter)) * 2.6 + actor.leave * 1.4;
			actor.group.rotation.x = lean.y * 0.26;
			actor.group.position.y = Math.sin(clock * 1.3) * 0.06;
			actor.animate?.(delta);
			floor = Math.max(floor, Math.min(size, 1));
		});
		stage.shadow.scale.setScalar(Math.max(floor, 0.01));
	});

	return {
		show: (name) => {
			if (name === current) return;
			if (!actors[name]) {
				actors[name] = { ...createModel(name), enter: 0, leave: 0 };
				stage.scene.add(actors[name].group);
			}
			actors[name].enter = current ? -LEAVE_TIME / ENTER_TIME : 0;
			actors[name].leave = 0;
			current = name;
		},
		point: (x, y) => {
			target.x = x;
			target.y = y;
		},
		start: stage.start,
		stop: stage.stop,
		dispose: stage.dispose,
	};
};
