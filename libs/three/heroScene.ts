import * as THREE from 'three';
import { Assembly, createAssembly } from './assembly';
import { createModel, ModelName } from './models';
import { ProductModel } from './parts';
import { createStage } from './stage';

export interface HeroSceneHandle {
	show: (name: ModelName) => void;
	/** where the mouse is over the hero, -1 to 1 on both axes, 0 0 is the resting pose **/
	point: (x: number, y: number) => void;
	/** 0 = whole, 1 = taken apart: the button and the scroll position share it **/
	takeApart: (amount: number) => void;
	start: () => void;
	stop: () => void;
	dispose: () => void;
}

interface Actor extends ProductModel {
	assembly: Assembly;
	whole: number; // 0 to 1
}

const BUILD_TIME = 1.5;
const LEAVE_TIME = 0.75;
const OPEN_AT = 0.52; // how far "taken apart" goes: every piece still in sight
const STEP_BACK = 0.3; // the camera steps back while it is apart, so no piece is cut off
const REST_AFTER = 4; // seconds without a new move until the picture stands still

/** home page hero: one product at a time. It comes apart and the next one is built from the pieces.
    The product fits in `room`, its flying pieces may use the whole canvas **/
export const createHeroScene = (canvas: HTMLCanvasElement, room: HTMLElement = canvas): HeroSceneHandle => {
	const actors: { [name: string]: Actor } = {};
	const target = { x: 0, y: 0, open: 0 };
	const now = { x: 0, y: 0, open: 0 };
	const home = new THREE.Vector3();
	let current: ModelName | null = null;
	let clock = 0;
	let awake = REST_AFTER;
	let inSight = false;
	let running = false;

	const run = () => {
		if (!inSight || running) return;
		running = true;
		stage.start();
	};
	const wake = () => {
		awake = REST_AFTER;
		run();
	};

	const stage = createStage(
		canvas,
		(delta) => {
			const life = THREE.MathUtils.smoothstep(awake, 0, 1.5);
			clock += delta * life;
			awake -= delta;
			const follow = 1 - Math.exp(-delta * 6); // same speed on 60 and 120 Hz screens
			now.x += (target.x - now.x) * follow;
			now.y += (target.y - now.y) * follow;
			now.open += (target.open - now.open) * (1 - Math.exp(-delta * 4));
			stage.camera.position.copy(home).multiplyScalar(1 + now.open * STEP_BACK);

			let busy = false;
			Object.keys(actors).forEach((name) => {
				const actor = actors[name];
				const isCurrent = name === current;
				const others = Object.keys(actors).some((ele) => ele !== name && actors[ele].whole > 0.32);
				// the next product starts once the pieces of the last one are out
				if (isCurrent && !others) actor.whole = Math.min(actor.whole + delta / BUILD_TIME, 1);
				else if (!isCurrent) actor.whole = Math.max(actor.whole - delta / LEAVE_TIME, 0);
				if (isCurrent ? actor.whole < 1 : actor.whole > 0) busy = true;

				actor.group.visible = actor.whole > 0.01;
				if (!actor.group.visible) return;
				actor.assembly.set(actor.whole * (1 - now.open * OPEN_AT));
				actor.group.rotation.y = now.x * 0.55 + Math.sin(clock * 0.6) * 0.12 - (1 - actor.whole) * 1.2;
				actor.group.rotation.x = now.y * 0.24;
				actor.group.position.y = Math.sin(clock * 1.1) * 0.05;
				actor.animate?.(delta * life);
			});

			const settled =
				Math.abs(target.x - now.x) + Math.abs(target.y - now.y) + Math.abs(target.open - now.open) < 0.004;
			if (awake <= 0 && settled && !busy) {
				running = false;
				stage.stop();
			}
		},
		{ night: true, room },
	);
	home.copy(stage.camera.position);

	return {
		show: (name) => {
			if (name === current) return;
			if (!actors[name]) {
				const model = createModel(name);
				// the first one takes the place of its picture, so it is already built
				actors[name] = { ...model, assembly: createAssembly(model.group), whole: current ? 0 : 1 };
				stage.scene.add(model.group);
			}
			current = name;
			wake();
		},
		point: (x, y) => {
			target.x = x;
			target.y = y;
			wake();
		},
		takeApart: (amount) => {
			target.open = amount;
			wake();
		},
		start: () => {
			inSight = true;
			run();
		},
		stop: () => {
			inSight = false;
			running = false;
			stage.stop();
		},
		dispose: stage.dispose,
	};
};
