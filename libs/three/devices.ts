import * as THREE from 'three';
import {
	add,
	box,
	disc,
	display,
	glossy,
	metal,
	pictureArea,
	plastic,
	ProductModel,
	roundedShape,
	slab,
} from './parts';

/** LAPTOP: a thin metal notebook, the lid opens once when it comes in **/
export const createLaptop = (): ProductModel => {
	const group = new THREE.Group();
	const shell = new THREE.MeshStandardMaterial({ color: '#566274', roughness: 0.4, metalness: 0.65 });
	const [width, depth] = [3.6, 2.5];
	const FLAT = -Math.PI / 2;

	const base = new THREE.Group();
	add(base, slab(roundedShape(width, depth, 0.14), 0.1, 0.035), shell, [0, 0, 0], [FLAT, 0, 0]);
	add(base, slab(roundedShape(3.1, 1.16, 0.05), 0.012, 0.004), plastic('#1b1f26', 0.7), [0, 0.05, -0.42], [FLAT, 0, 0]);
	add(base, slab(roundedShape(1.4, 0.86, 0.05), 0.012, 0.004), metal('#465060'), [0, 0.05, 0.74], [FLAT, 0, 0]);

	// 6 rows of keys, drawn in one go
	const rows = 6;
	const columns = 14;
	const keys = new THREE.InstancedMesh(box(0.185, 0.03, 0.15, 0.012), plastic('#0c0e12', 0.6), rows * columns);
	const spot = new THREE.Matrix4();
	for (let row = 0; row < rows; row++) {
		for (let column = 0; column < columns; column++) {
			spot.makeTranslation(-1.41 + column * 0.217, 0.066, -0.88 + row * 0.184);
			keys.setMatrixAt(row * columns + column, spot);
		}
	}
	base.add(keys);
	group.add(base);

	const lid = new THREE.Group();
	lid.position.set(0, 0.06, -depth / 2 + 0.03);
	const screen = new THREE.Group();
	screen.position.y = depth / 2 - 0.02;
	add(screen, slab(roundedShape(width, depth - 0.1, 0.14, 0.05), 0.06, 0.02), shell);
	add(screen, slab(roundedShape(width - 0.05, depth - 0.15, 0.12, 0.04), 0.01, 0.003), glossy('#050608'), [0, 0, 0.03]);
	const picture = display(1024, 660, (context, w, h) => {
		const sky = context.createLinearGradient(0, 0, w, h);
		['#0b1230', '#1f5bff', '#38d5f5', '#eaf6ff'].forEach((color, index) => sky.addColorStop(index / 3, color));
		context.fillStyle = sky;
		context.fillRect(0, 0, w, h);
		['rgba(10, 18, 48, 0.55)', 'rgba(10, 18, 48, 0.5)', 'rgba(8, 12, 32, 0.6)'].forEach((color, index) => {
			const top = h * (0.5 + index * 0.16);
			context.fillStyle = color;
			context.beginPath();
			context.moveTo(0, top);
			context.bezierCurveTo(w * 0.3, top - h * 0.24, w * 0.6, top + h * 0.2, w, top - h * 0.1);
			context.lineTo(w, h);
			context.lineTo(0, h);
			context.fill();
		});
	});
	add(screen, pictureArea(roundedShape(width - 0.16, depth - 0.3, 0.07)), picture, [0, 0.02, 0.038]);
	add(screen, new THREE.CircleGeometry(0.014, 16), glossy('#1a2436'), [0, depth / 2 - 0.09, 0.04]);
	lid.add(screen);
	group.add(lid);
	add(group, disc(0.05, width * 0.72), plastic('#1b1f26', 0.6), [0, 0.05, -depth / 2 + 0.02], [0, 0, Math.PI / 2]);

	const OPEN = -0.32;
	lid.rotation.x = OPEN;
	group.position.set(0, -0.85, 0.15);
	group.scale.setScalar(0.86);
	group.rotation.x = 0.06;
	const holder = new THREE.Group();
	holder.add(group);
	let time = 0;
	return {
		group: holder,
		animate: (delta) => {
			if (time > 1.6) return;
			time += delta;
			const share = 1 - Math.pow(1 - Math.min(time / 1.6, 1), 3);
			lid.rotation.x = THREE.MathUtils.lerp(Math.PI / 2, OPEN, share);
		},
	};
};

/** HEADPHONES: matte black, soft cushions, a band that follows the head **/
export const createHeadphones = (): ProductModel => {
	const group = new THREE.Group();
	const shell = new THREE.MeshPhysicalMaterial({ color: '#1b1d21', roughness: 0.45, clearcoat: 0.3 });
	const soft = plastic('#0d0e10', 0.95);
	const steel = metal('#8d939b');

	const arch = (points: [number, number][]) =>
		new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, y, 0)));
	const outer = arch([
		[-1.36, 0.1],
		[-1.32, 0.8],
		[-0.86, 1.52],
		[0, 1.78],
		[0.86, 1.52],
		[1.32, 0.8],
		[1.36, 0.1],
	]);
	const band = add(group, new THREE.TubeGeometry(outer, 80, 0.11, 16), shell);
	band.scale.z = 2.1;
	const inner = arch([
		[-0.98, 1.2],
		[-0.6, 1.5],
		[0, 1.63],
		[0.6, 1.5],
		[0.98, 1.2],
	]);
	const cushion = add(group, new THREE.TubeGeometry(inner, 60, 0.12, 16), soft);
	cushion.scale.z = 1.7;
	[-1, 1].forEach((side) => {
		add(group, new THREE.SphereGeometry(0.12, 20, 14), soft, [side * 0.98, 1.2, 0]).scale.z = 1.7;
	});

	[-1, 1].forEach((side) => {
		add(group, box(0.05, 0.5, 0.3, 0.02), steel, [side * 1.38, 0.34, 0], [0, 0, side * 0.04]);
		const cup = new THREE.Group();
		cup.position.set(side * 1.32, -0.42, 0);
		cup.rotation.z = side * 0.1;
		const LYING = Math.PI / 2;
		add(cup, disc(0.74, 0.24), shell, [side * 0.1, 0, 0], [0, 0, LYING]);
		const lid = add(cup, new THREE.SphereGeometry(0.74, 48, 24), shell, [side * 0.2, 0, 0]);
		lid.scale.x = 0.22;
		add(cup, new THREE.TorusGeometry(0.5, 0.012, 8, 64), steel, [side * 0.33, 0, 0], [0, LYING, 0]);
		const pad = add(cup, new THREE.TorusGeometry(0.52, 0.2, 20, 56), soft, [side * -0.14, 0, 0], [0, LYING, 0]);
		pad.scale.z = 0.95;
		add(cup, disc(0.5, 0.04), plastic('#16171a', 1), [side * -0.08, 0, 0], [0, 0, LYING]);
		group.add(cup);
	});
	group.position.y = -0.45;
	group.scale.setScalar(1.05);
	const holder = new THREE.Group();
	holder.add(group);
	return { group: holder };
};
