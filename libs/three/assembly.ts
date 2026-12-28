import * as THREE from 'three';

/** takes a model apart into its pieces and puts it together again **/

export interface Assembly {
	/** 1 = whole, 0 = every piece out on the shell and too small to see, in between it is taken apart **/
	set: (amount: number) => void;
}

interface Part {
	mesh: THREE.Object3D;
	home: THREE.Vector3;
	homeTurn: THREE.Quaternion;
	homeSize: THREE.Vector3;
	away: THREE.Vector3; // how far it flies, in its parent's own space
	turn: THREE.Quaternion;
	wait: number; // 0 to 1, pieces further out move first
}

const SPREAD = 0.45; // share of the time the last piece waits for the first one
const SHELL = 2.5;

const ease = (value: number) => (value < 0.5 ? 4 * value ** 3 : 1 - (-2 * value + 2) ** 3 / 2);
/** the same "random" numbers on every visit, so a pose always looks the same **/
const pick = (index: number, seed: number) => {
	const value = Math.sin(index * 127.1 + seed * 311.7) * 43758.5453;
	return value - Math.floor(value);
};

export const createAssembly = (model: THREE.Object3D): Assembly => {
	const parts: Part[] = [];
	const turnBack = model.quaternion.clone();
	model.quaternion.identity();
	model.updateMatrixWorld(true);

	const center = new THREE.Vector3();
	const size = new THREE.Vector3();
	const box = new THREE.Box3();
	model.traverse((object) => {
		if (!(object instanceof THREE.Mesh)) return;
		box.setFromObject(object).getCenter(center);
		// big pieces stay close to the middle and hardly turn, the small ones fly: it reads like an exploded drawing
		const heavy = THREE.MathUtils.clamp(box.getSize(size).length() / 3, 0, 1);
		const index = parts.length;
		// away from the middle of the product, with a little of its own direction so stacked pieces come apart
		const direction = center
			.clone()
			.add(new THREE.Vector3(pick(index, 1) - 0.5, pick(index, 2) - 0.5, pick(index, 3) - 0.5).multiplyScalar(0.5))
			.normalize();
		const goal = center
			.clone()
			.add(direction.multiplyScalar(SHELL * (1 - heavy * 0.5) * (0.55 + pick(index, 4) * 0.5)));

		const parent = object.parent!;
		const away = parent.worldToLocal(goal).sub(parent.worldToLocal(center.clone()));
		const axis = new THREE.Vector3(pick(index, 5) - 0.5, pick(index, 6) - 0.5, pick(index, 7) - 0.5).normalize();
		parts.push({
			mesh: object,
			home: object.position.clone(),
			homeTurn: object.quaternion.clone(),
			homeSize: object.scale.clone(),
			away,
			turn: new THREE.Quaternion().setFromAxisAngle(axis, (1 - heavy * 0.8) * (0.4 + pick(index, 8) * 0.9)),
			wait: Math.min(center.length() / 2.4, 1),
		});
	});
	model.quaternion.copy(turnBack);

	const still = new THREE.Quaternion();
	return {
		set: (amount) => {
			parts.forEach((part) => {
				const local = THREE.MathUtils.clamp(amount * (1 + SPREAD) - (1 - part.wait) * SPREAD, 0, 1);
				const out = 1 - ease(local);
				part.mesh.position.copy(part.home).addScaledVector(part.away, out);
				still.identity().slerp(part.turn, out);
				part.mesh.quaternion.copy(part.homeTurn).multiply(still);
				// the pieces only grow and shrink at the very end of the way out
				part.mesh.scale.copy(part.homeSize).multiplyScalar(Math.max(THREE.MathUtils.smoothstep(local, 0, 0.3), 0.0001));
			});
		},
	};
};
