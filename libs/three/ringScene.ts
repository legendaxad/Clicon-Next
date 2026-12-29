import * as THREE from 'three';
import { createModel, ModelName } from './models';
import { createStage } from './stage';

export interface RingSceneHandle {
	/** other products take the place on the ring **/
	fill: (names: ModelName[]) => void;
	/** turn by whole places, to the right is positive **/
	step: (places: number) => void;
	start: () => void;
	stop: () => void;
	dispose: () => void;
}

const HEIGHT = 2.7; // every product gets the same height on the ring
const WIDEST = 2.6;
const DRAG_SPEED = 0.0042; // radians per pixel
const REST_AFTER = 5; // seconds without a new move until the picture stands still
const FULL = Math.PI * 2;

/** design 3: products on a ring that turns with the hand. The front one is the chosen one **/
export const createRingScene = (canvas: HTMLCanvasElement, onFront: (index: number) => void): RingSceneHandle => {
	const ring = new THREE.Group();
	let places: { holder: THREE.Group; animate?: (delta: number) => void }[] = [];
	let waiting: ModelName[] = [];
	let radius = 4;
	let count = 1;
	let goal = 0;
	let angle = 0;
	let speed = 0;
	let dragging = false;
	let front = -1;
	let clock = 0;
	let awake = REST_AFTER;
	let inSight = false;
	let running = false;

	const step = () => FULL / count;

	const stage = createStage(canvas, (delta) => {
		clock += delta;
		awake -= delta;
		// one model per frame, so the page never stops while the ring fills up
		const name = waiting.shift();
		if (name) {
			awake = REST_AFTER;
			const model = createModel(name);
			const box = new THREE.Box3().setFromObject(model.group);
			const size = box.getSize(new THREE.Vector3());
			const scale = Math.min(HEIGHT / size.y, WIDEST / Math.max(size.x, size.z * 0.8));
			const holder = new THREE.Group();
			model.group.position.sub(box.getCenter(new THREE.Vector3()));
			const inner = new THREE.Group();
			inner.add(model.group);
			inner.scale.setScalar(scale);
			holder.add(inner);
			const turn = places.length * step();
			holder.position.set(Math.sin(turn) * radius, 0, Math.cos(turn) * radius);
			holder.rotation.y = turn;
			holder.scale.setScalar(0.001);
			ring.add(holder);
			places.push({ holder, animate: model.animate });
		}

		if (!dragging) {
			goal += speed * delta;
			speed *= Math.exp(-delta * 4);
			// the nearest product comes to the front once the ring is slow
			if (Math.abs(speed) < 0.9) goal += (Math.round(goal / step()) * step() - goal) * (1 - Math.exp(-delta * 5));
		}
		angle += (goal - angle) * (1 - Math.exp(-delta * 7));
		ring.rotation.y = angle;

		const index = ((Math.round(-angle / step()) % count) + count) % count;
		if (index !== front && places.length === count) {
			front = index;
			onFront(index);
		}
		places.forEach((ele, place) => {
			const grow = Math.min(ele.holder.scale.x + delta * 2.4, 1);
			ele.holder.scale.setScalar(grow);
			// the chosen one steps out of the ring and looks around
			const chosen = place === front && !dragging ? 1 : 0;
			const inner = ele.holder.children[0];
			const follow = 1 - Math.exp(-delta * 5);
			inner.position.z += (chosen * 1.1 - inner.position.z) * follow;
			inner.rotation.y += (chosen * Math.sin(clock * 0.9) * 0.4 - inner.rotation.y) * follow;
			ele.animate?.(delta);
		});

		if (awake < 0 && !dragging) {
			running = false;
			stage.stop();
		}
	});
	stage.scene.add(ring);
	stage.shadow.visible = false;
	stage.scene.environmentIntensity = 0.85;

	const frame = () => {
		stage.camera.position.set(0, 2.3, radius + 8.4);
		stage.camera.lookAt(0, -0.1, radius * 0.25);
	};

	const run = () => {
		if (!inSight || running) return;
		running = true;
		stage.start();
	};
	const wake = () => {
		awake = REST_AFTER;
		run();
	};

	const fill = (names: ModelName[]) => {
		places.forEach((ele) => {
			ring.remove(ele.holder);
			ele.holder.traverse((object) => {
				if (!(object instanceof THREE.Mesh)) return;
				object.geometry.dispose();
				(Array.isArray(object.material) ? object.material : [object.material]).forEach((material) =>
					material.dispose(),
				);
			});
		});
		places = [];
		waiting = [...names];
		count = names.length;
		radius = Math.max(2.7, (count * 2.05) / FULL);
		front = -1;
		speed = 0;
		goal = 0;
		angle = 1.6; // the ring glides in
		frame();
		wake();
	};

	/** POINTER **/
	const last = { x: 0, time: 0 };
	const downHandler = (e: PointerEvent) => {
		if (e.button !== 0) return;
		dragging = true;
		speed = 0;
		Object.assign(last, { x: e.clientX, time: e.timeStamp });
		canvas.setPointerCapture(e.pointerId);
		wake();
	};
	const moveHandler = (e: PointerEvent) => {
		if (!dragging) return;
		const turn = (e.clientX - last.x) * DRAG_SPEED;
		goal += turn;
		speed = Math.max(-7, Math.min(7, (turn * 1000) / Math.max(e.timeStamp - last.time, 8)));
		Object.assign(last, { x: e.clientX, time: e.timeStamp });
		wake();
	};
	const upHandler = (e: PointerEvent) => {
		dragging = false;
		if (e.timeStamp - last.time > 80) speed = 0; // held still before letting go
		wake();
	};
	canvas.addEventListener('pointerdown', downHandler);
	canvas.addEventListener('pointermove', moveHandler);
	canvas.addEventListener('pointerup', upHandler);
	canvas.addEventListener('pointercancel', upHandler);

	return {
		fill,
		step: (amount) => {
			speed = 0;
			goal = (Math.round(goal / step()) - amount) * step();
			wake();
		},
		start: () => {
			inSight = true;
			wake();
		},
		stop: () => {
			inSight = false;
			running = false;
			stage.stop();
		},
		dispose: () => {
			canvas.removeEventListener('pointerdown', downHandler);
			canvas.removeEventListener('pointermove', moveHandler);
			canvas.removeEventListener('pointerup', upHandler);
			canvas.removeEventListener('pointercancel', upHandler);
			stage.dispose();
		},
	};
};
