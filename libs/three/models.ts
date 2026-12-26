import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/** 3D products drawn in code, so there are no model files to download. Every model is about 4 units big around 0,0,0 **/

export type ModelName = 'xbox' | 'playstation' | 'drone';
export interface ProductModel {
	group: THREE.Group;
	/** moving parts, called on every frame with the seconds since the last one **/
	animate?: (delta: number) => void;
}

type Point = [number, number, number];

const plastic = (color: string, roughness = 0.42) => new THREE.MeshStandardMaterial({ color, roughness });
const glossy = (color: string) =>
	new THREE.MeshPhysicalMaterial({ color, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12 });
const metal = (color: string) => new THREE.MeshStandardMaterial({ color, roughness: 0.3, metalness: 0.85 });
const glow = (color: string, intensity = 1.6) =>
	new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.5 });

const add = (
	parent: THREE.Object3D,
	geometry: THREE.BufferGeometry,
	material: THREE.Material,
	position: Point = [0, 0, 0],
	rotation: Point = [0, 0, 0],
) => {
	const mesh = new THREE.Mesh(geometry, material);
	mesh.position.set(...position);
	mesh.rotation.set(...rotation);
	parent.add(mesh);
	return mesh;
};
const box = (x: number, y: number, z: number, radius = 0.04) => new RoundedBoxGeometry(x, y, z, 4, radius);
const disc = (radius: number, height: number, top = radius) => new THREE.CylinderGeometry(top, radius, height, 40);
/** a cylinder that points at the viewer instead of up **/
const FRONT: Point = [Math.PI / 2, 0, 0];

/** GAMEPAD **/
const padShape = () => {
	const shape = new THREE.Shape();
	shape.moveTo(0, 0.66);
	shape.lineTo(0.72, 0.66);
	shape.bezierCurveTo(1.12, 0.7, 1.32, 0.56, 1.42, 0.22);
	shape.bezierCurveTo(1.56, -0.24, 1.72, -0.72, 1.66, -1.02);
	shape.bezierCurveTo(1.6, -1.3, 1.3, -1.28, 1.16, -1.04);
	shape.bezierCurveTo(1, -0.76, 0.88, -0.52, 0.6, -0.5);
	shape.lineTo(-0.6, -0.5);
	shape.bezierCurveTo(-0.88, -0.52, -1, -0.76, -1.16, -1.04);
	shape.bezierCurveTo(-1.3, -1.28, -1.6, -1.3, -1.66, -1.02);
	shape.bezierCurveTo(-1.72, -0.72, -1.56, -0.24, -1.42, 0.22);
	shape.bezierCurveTo(-1.32, 0.56, -1.12, 0.7, -0.72, 0.66);
	shape.closePath();
	return shape;
};

const addStick = (parent: THREE.Object3D, x: number, y: number, material: THREE.Material) => {
	add(parent, disc(0.25, 0.06), material, [x, y, 0.36], FRONT);
	add(parent, disc(0.11, 0.24), material, [x, y, 0.46], FRONT);
	add(parent, disc(0.19, 0.07, 0.2), material, [x, y, 0.58], FRONT);
	add(parent, new THREE.TorusGeometry(0.17, 0.035, 12, 36), material, [x, y, 0.61]);
};

const createGamepad = (kind: 'xbox' | 'playstation') => {
	const pad = new THREE.Group();
	const isXbox = kind === 'xbox';
	const shell = isXbox ? plastic('#1b1d20', 0.5) : plastic('#f3f4f6', 0.4);
	const dark = plastic('#141518', 0.55);

	const body = new THREE.ExtrudeGeometry(padShape(), {
		depth: 0.12,
		bevelThickness: 0.24,
		bevelSize: 0.16,
		bevelOffset: -0.1,
		bevelSegments: 12,
		curveSegments: 28,
	});
	add(pad, body, shell, [0, 0, -0.06]);
	[-1, 1].forEach((side) =>
		add(pad, box(0.62, 0.2, 0.3, 0.09), dark, [side * 0.94, 0.62, -0.02], [0, 0, side * -0.12]),
	);

	if (isXbox) {
		addStick(pad, -0.88, 0.24, dark);
		addStick(pad, 0.44, -0.2, dark);
		add(pad, disc(0.25, 0.05), metal('#3a3d42'), [-0.44, -0.2, 0.32], FRONT);
		add(pad, box(0.11, 0.36, 0.08, 0.02), metal('#6a6e74'), [-0.44, -0.2, 0.36]);
		add(pad, box(0.36, 0.11, 0.08, 0.02), metal('#6a6e74'), [-0.44, -0.2, 0.36]);
		add(pad, disc(0.12, 0.05), glow('#eaf7e6', 0.9), [0, 0.42, 0.31], FRONT);
		const colors = ['#6cc04a', '#e0483e', '#3f8fdc', '#f2b632'];
		const spots = [
			[0, -0.19],
			[0.19, 0],
			[-0.19, 0],
			[0, 0.19],
		];
		spots.forEach(([x, y], index) =>
			add(pad, disc(0.085, 0.1), glow(colors[index], 0.35), [0.9 + x, 0.24 + y, 0.35], FRONT),
		);
	} else {
		// the black middle part of the DualSense with the light around the touchpad
		add(pad, box(1.5, 0.62, 0.16, 0.08), dark, [0, -0.2, 0.245]);
		add(pad, box(1.06, 0.56, 0.08, 0.04), glow('#4aa8ff', 1.4), [0, 0.32, 0.285]);
		add(pad, box(1, 0.6, 0.12, 0.05), shell, [0, 0.33, 0.28]);
		addStick(pad, -0.46, -0.2, dark);
		addStick(pad, 0.46, -0.2, dark);
		const button = plastic('#d5d9de', 0.3);
		[
			[0, 0.17],
			[0.17, 0],
			[0, -0.17],
			[-0.17, 0],
		].forEach(([x, y]) => {
			add(pad, box(x ? 0.15 : 0.12, y ? 0.15 : 0.12, 0.1, 0.03), button, [-0.96 + x, 0.27 + y, 0.33]);
			add(pad, disc(0.075, 0.09), button, [0.96 + x * 1.1, 0.27 + y * 1.1, 0.33], FRONT);
		});
	}
	return pad;
};

/** XBOX: the black tower with the green light in its top grille **/
const createXbox = (): ProductModel => {
	const group = new THREE.Group();
	const shell = plastic('#363a41', 0.42);
	const tower = new THREE.Group();
	add(tower, box(1.6, 3.2, 1.6, 0.07), shell);
	add(tower, disc(0.62, 0.08), plastic('#0c0d0f'), [0, -1.63, 0]);

	add(tower, new THREE.CircleGeometry(0.72, 48), glow('#1d7a1d', 0.5), [0, 1.603, 0], [-Math.PI / 2, 0, 0]);
	const spots: Point[] = [];
	for (let x = -4; x <= 4; x++)
		for (let z = -4; z <= 4; z++) if (x * x + z * z <= 18) spots.push([x * 0.155, 1.606, z * 0.155]);
	const grille = new THREE.InstancedMesh(
		new THREE.TorusGeometry(0.066, 0.024, 8, 20).rotateX(Math.PI / 2),
		plastic('#0b0c0e', 0.6),
		spots.length,
	);
	spots.forEach((spot, index) => grille.setMatrixAt(index, new THREE.Matrix4().makeTranslation(...spot)));
	tower.add(grille);

	add(tower, disc(0.09, 0.02), glow('#ffffff', 1.1), [-0.56, 1.32, 0.8], FRONT);
	add(tower, box(0.03, 1.15, 0.02, 0.008), plastic('#050506', 0.8), [-0.56, -0.2, 0.801]);
	add(tower, box(0.1, 0.03, 0.02, 0.008), plastic('#050506', 0.8), [-0.56, -1.05, 0.801]);
	add(tower, box(0.05, 0.12, 0.02, 0.01), plastic('#050506', 0.8), [0.58, -1.32, 0.801]);
	tower.position.set(-0.45, 0.1, -0.3);
	tower.rotation.y = 0.5;
	group.add(tower);

	const pad = createGamepad('xbox');
	pad.scale.setScalar(0.62);
	pad.position.set(0.95, -0.92, 1.05);
	pad.rotation.set(-0.42, 0.12, 0.1);
	group.add(pad);
	return { group };
};

/** PLAYSTATION 5: two bent white panels around a glossy black core **/
const createPlaystation = (): ProductModel => {
	const group = new THREE.Group();
	const white = plastic('#f5f6f8', 0.38);
	const black = glossy('#0b0c10');
	const blue = glow('#3d9bff', 2.2);
	const tower = new THREE.Group();
	const bend = (y: number) => 0.3 + 0.13 * Math.pow((y + 0.25) / 1.7, 2);

	add(tower, box(0.5, 3.1, 1.86, 0.1), black);
	[-1, 1].forEach((side) => {
		const panel = new THREE.BoxGeometry(0.07, 3.5, 2.24, 1, 48, 32);
		const position = panel.attributes.position as THREE.BufferAttribute;
		for (let i = 0; i < position.count; i++) {
			const u = position.getZ(i) / 1.12;
			const v = position.getY(i) / 1.75;
			// round corners, then lean the top and the bottom outwards
			const y = 1.75 * v * (1 - 0.07 * Math.pow(Math.abs(u), 8));
			const z = 1.12 * u * (1 - 0.1 * Math.pow(Math.abs(v), 8));
			const edge = 0.07 * Math.pow(Math.abs(u), 4);
			position.setXYZ(i, position.getX(i) + side * (bend(y) - edge), y, z);
		}
		panel.computeVertexNormals();
		add(tower, panel, white);

		// the blue light between the panel and the core
		const points = [];
		for (let step = 0; step <= 16; step++) {
			const y = -1.35 + (2.75 * step) / 16;
			points.push(new THREE.Vector3(side * (bend(y) - 0.1), y, 0.93));
		}
		add(tower, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 32, 0.018, 8), blue);
	});
	add(tower, box(0.03, 0.95, 0.02, 0.008), plastic('#000000', 0.9), [0.12, -0.75, 0.932]);
	add(tower, box(0.1, 0.04, 0.02, 0.01), metal('#8a9097'), [-0.05, 0.1, 0.932]);
	add(tower, box(0.05, 0.12, 0.02, 0.01), metal('#8a9097'), [-0.05, -0.1, 0.932]);
	add(tower, disc(0.72, 0.1, 0.66), plastic('#101114', 0.5), [0, -1.72, 0]);
	tower.position.set(0.4, 0.1, -0.35);
	tower.rotation.y = -0.62;
	group.add(tower);

	const pad = createGamepad('playstation');
	pad.scale.setScalar(0.62);
	pad.position.set(-0.98, -0.95, 0.95);
	pad.rotation.set(-0.42, 0.18, -0.08);
	group.add(pad);
	return { group };
};

/** CAMERA DRONE: white body, four spinning propellers, landing legs and a camera under it **/
const createDrone = (): ProductModel => {
	const group = new THREE.Group();
	const white = plastic('#f4f5f7', 0.32);
	const orange = plastic('#fa8232', 0.4);
	const steel = metal('#aeb4ba');
	const dark = glossy('#101216');
	const propellers: THREE.Group[] = [];

	const shell = add(group, new THREE.SphereGeometry(0.82, 48, 32), white, [0, 0.06, 0]);
	shell.scale.set(1, 0.42, 1);
	add(group, box(0.5, 0.07, 0.8, 0.035), plastic('#dfe3e7', 0.35), [0, 0.385, 0]);

	const blade = new THREE.Shape();
	blade.moveTo(0, -0.03);
	blade.bezierCurveTo(0.25, -0.12, 0.6, -0.08, 0.82, -0.02);
	blade.quadraticCurveTo(0.86, 0.02, 0.8, 0.035);
	blade.bezierCurveTo(0.55, 0.05, 0.25, 0.06, 0, 0.03);
	const bladeGeometry = new THREE.ExtrudeGeometry(blade, { depth: 0.012, bevelEnabled: false }).rotateX(-Math.PI / 2);
	const blur = new THREE.MeshBasicMaterial({ color: '#c9d2da', transparent: true, opacity: 0.16, depthWrite: false });

	[45, 135, 225, 315].forEach((degrees, index) => {
		const arm = new THREE.Group();
		arm.rotation.y = THREE.MathUtils.degToRad(degrees);
		const beam = add(arm, disc(0.27, 1.35, 0.13), white, [1, 0.04, 0], [0, 0, -Math.PI / 2]);
		beam.scale.z = 1.15;
		add(arm, disc(0.176, 0.1, 0.166), orange, [1.42, 0.04, 0], [0, 0, -Math.PI / 2]).scale.z = 1.15;
		add(arm, disc(0.2, 0.3, 0.19), white, [1.72, 0.06, 0]);
		add(arm, disc(0.15, 0.14), steel, [1.72, 0.27, 0]);
		add(arm, disc(0.05, 0.16), steel, [1.72, 0.38, 0]);
		add(arm, new THREE.SphereGeometry(0.05, 16, 12), glow(index < 2 ? '#35d04a' : '#ff4a3d', 2), [1.72, -0.12, 0]);

		const propeller = new THREE.Group();
		propeller.position.set(1.72, 0.44, 0);
		add(propeller, bladeGeometry, white);
		add(propeller, bladeGeometry, white, [0, 0, 0], [0, Math.PI, 0]);
		add(propeller, disc(0.07, 0.07, 0.05), steel, [0, 0.02, 0]);
		add(propeller, new THREE.CircleGeometry(0.84, 48).rotateX(-Math.PI / 2), blur, [0, 0.006, 0]);
		arm.add(propeller);
		propellers.push(propeller);
		group.add(arm);
	});

	// landing legs
	[-1, 1].forEach((side) => {
		const curve = new THREE.CatmullRomCurve3(
			(
				[
					[side * 0.42, -0.12, 0.42],
					[side * 0.68, -0.6, 0.52],
					[side * 0.8, -1.04, 0.56],
					[side * 0.82, -1.12, 0.4],
					[side * 0.82, -1.12, -0.4],
					[side * 0.8, -1.04, -0.56],
					[side * 0.68, -0.6, -0.52],
					[side * 0.42, -0.12, -0.42],
				] as Point[]
			).map((point) => new THREE.Vector3(...point)),
		);
		add(group, new THREE.TubeGeometry(curve, 80, 0.045, 12), white);
	});

	// camera
	add(group, box(0.42, 0.1, 0.42, 0.04), plastic('#c9ced4'), [0, -0.33, 0.12]);
	add(group, disc(0.05, 0.22), steel, [0, -0.46, 0.12]);
	add(group, box(0.4, 0.36, 0.36, 0.09), plastic('#d9dde2', 0.3), [0, -0.68, 0.16]);
	add(group, disc(0.14, 0.12), dark, [0, -0.68, 0.37], FRONT);
	add(group, new THREE.SphereGeometry(0.1, 24, 16), glossy('#1d3550'), [0, -0.68, 0.39]);

	group.position.y = 0.3;
	group.scale.setScalar(0.84);
	const holder = new THREE.Group();
	holder.add(group);
	return {
		group: holder,
		animate: (delta) => propellers.forEach((ele, index) => (ele.rotation.y += delta * 22 * (index % 2 ? 1 : -1))),
	};
};

export const createModel = (name: ModelName): ProductModel => {
	if (name === 'xbox') return createXbox();
	if (name === 'playstation') return createPlaystation();
	return createDrone();
};
