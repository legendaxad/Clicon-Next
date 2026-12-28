import * as THREE from 'three';
import {
	add,
	box,
	disc,
	display,
	FRONT,
	glossy,
	glow,
	metal,
	pictureArea,
	plastic,
	ProductModel,
	roundedShape,
	slab,
} from './parts';

/**
 * Smartphones drawn in code. Sizes are the real ones in millimeters, SCALE turns them into the units of the scene.
 * They show shape, color and cameras; there are no brand logos and no copied wallpapers.
 */

export const phoneNames = [
	'iphone11',
	'iphone15pro',
	'galaxyA71',
	'galaxyS21',
	'galaxyS24ultra',
	'galaxyZflip5',
	'pixel6pro',
	'pixel8',
	'oneplus9pro',
	'vivoY51',
	'xperia1',
	'xiaomi14',
	'nothing2',
] as const;
export type PhoneName = (typeof phoneNames)[number];

const SCALE = 0.0232;

type Cutout = 'notch' | 'drop' | 'island' | 'hole' | 'holeLeft' | 'none';

interface PhoneBody {
	size: [number, number, number]; // width, height, thickness
	corner: number;
	frame: THREE.Material;
	back: THREE.Material;
	cutout: Cutout;
	/** black border around the picture: sides, top, bottom **/
	border?: [number, number, number];
	/** round (2 and more) or flat (below 1) edges **/
	edge?: number;
	pattern: Pattern;
	wallpaper: string[]; // the ground first
	/** 'left': the power button is on the left side when you look at the display **/
	volume?: 'left' | 'right';
}

/** WALLPAPERS: simple shapes in the colors of the phone, with a clock **/
type Pattern = 'waves' | 'orbs' | 'bars' | 'hills' | 'rings';

const patterns: {
	[name in Pattern]: (
		context: CanvasRenderingContext2D,
		w: number,
		h: number,
		colors: string[],
		ground: string,
	) => void;
} = {
	waves: (context, w, h, colors, ground) =>
		colors.forEach((color, index) => {
			const top = h * (0.36 + (index * 0.5) / colors.length);
			const lift = h * 0.13 * (index % 2 ? 1 : -1);
			const paint = context.createLinearGradient(0, top - h * 0.12, w, top + h * 0.4);
			paint.addColorStop(0, color);
			paint.addColorStop(1, ground);
			context.fillStyle = paint;
			context.beginPath();
			context.moveTo(0, top);
			context.bezierCurveTo(w * 0.3, top - lift, w * 0.65, top + lift, w, top - lift * 0.5);
			context.lineTo(w, h);
			context.lineTo(0, h);
			context.fill();
		}),
	orbs: (context, w, h, colors) =>
		colors.forEach((color, index) => {
			const [x, y] = [w * (index % 2 ? 0.86 : 0.18), h * (0.4 + (index * 0.52) / colors.length)];
			const radius = w * (0.62 - index * 0.07);
			const paint = context.createRadialGradient(x - radius * 0.3, y - radius * 0.35, 0, x, y, radius);
			paint.addColorStop(0, '#ffffff');
			paint.addColorStop(0.35, color);
			paint.addColorStop(1, color);
			context.globalAlpha = 0.92;
			context.fillStyle = paint;
			context.beginPath();
			context.arc(x, y, radius, 0, Math.PI * 2);
			context.fill();
			context.globalAlpha = 1;
		}),
	bars: (context, w, h, colors) => {
		const count = 7;
		const step = w / count;
		for (let index = 0; index < count; index++) {
			const top = h * (0.62 - 0.22 * Math.sin(index * 1.35 + 0.4));
			context.fillStyle = colors[index % colors.length];
			context.beginPath();
			context.arc((index + 0.5) * step, top, step * 0.42, Math.PI, 0);
			context.lineTo((index + 0.92) * step, h);
			context.lineTo((index + 0.08) * step, h);
			context.fill();
		}
	},
	hills: (context, w, h, colors) => {
		context.fillStyle = colors[0];
		context.beginPath();
		context.arc(w * 0.66, h * 0.46, w * 0.2, 0, Math.PI * 2);
		context.fill();
		colors.slice(1).forEach((color, index) => {
			const top = h * (0.55 + index * 0.13);
			context.fillStyle = color;
			context.beginPath();
			context.moveTo(0, top);
			const steps = 5;
			for (let step = 1; step <= steps; step++) {
				const up = (step + index) % 2 ? -0.07 : 0.045;
				context.lineTo((w * step) / steps, top + h * up);
			}
			context.lineTo(w, h);
			context.lineTo(0, h);
			context.fill();
		});
	},
	rings: (context, w, h, colors) => {
		for (let index = 0; index < 9; index++) {
			context.fillStyle = colors[index % colors.length];
			context.beginPath();
			context.arc(w * 0.5, h * 0.64, w * (0.72 - index * 0.08), 0, Math.PI * 2);
			context.fill();
		}
	},
};

const paintWallpaper =
	(pattern: Pattern, [ground, ...colors]: string[]) =>
	(context: CanvasRenderingContext2D, width: number, height: number) => {
		context.fillStyle = ground;
		context.fillRect(0, 0, width, height);
		patterns[pattern](context, width, height, colors, ground);
		context.fillStyle = 'rgba(255, 255, 255, 0.95)';
		context.textAlign = 'center';
		context.font = `600 ${width * 0.23}px system-ui, sans-serif`;
		context.fillText('10:10', width / 2, height * 0.225);
		context.fillRect(width * 0.34, height * 0.972, width * 0.32, height * 0.0045);
	};

/** CAMERAS: positions are the ones you see when you look at the back, from the middle of the phone **/
const addLens = (back: THREE.Object3D, x: number, y: number, radius: number, z: number, ring = metal('#3b3f45')) => {
	const glass = glossy('#07080b');
	add(back, disc(radius, 1.6), ring, [x, y, z + 0.5], FRONT);
	add(back, disc(radius * 0.86, 0.3), glass, [x, y, z + 1.25], FRONT);
	add(back, new THREE.TorusGeometry(radius * 0.5, radius * 0.07, 8, 32), metal('#22262d'), [x, y, z + 1.4]);
	const eye = add(back, new THREE.SphereGeometry(radius * 0.36, 20, 12), glossy('#16294a'), [x, y, z + 1.3]);
	eye.scale.z = 0.35;
};
const addFlash = (back: THREE.Object3D, x: number, y: number, radius: number, z: number) =>
	add(back, disc(radius, 0.4), glow('#fff3d6', 0.55), [x, y, z + 0.1], FRONT);
/** the raised plate under the cameras **/
const addPlate = (
	back: THREE.Object3D,
	material: THREE.Material,
	[x, y, width, height]: [number, number, number, number],
	corner: number,
	depth: number,
) => add(back, slab(roundedShape(width, height, corner), depth, Math.min(0.5, depth / 3)), material, [x, y, depth / 2]);

const addCutout = (phone: THREE.Object3D, cutout: Cutout, width: number, top: number, z: number) => {
	const black = plastic('#020203', 0.3);
	if (cutout === 'none') return;
	if (cutout === 'notch') {
		add(phone, new THREE.ShapeGeometry(roundedShape(width * 0.48, 6, 0.4, 3)), black, [0, top - 2.6, z]);
		add(phone, new THREE.ShapeGeometry(roundedShape(9, 1, 0.5)), plastic('#2b2e34'), [0, top - 1.6, z + 0.05]);
	} else if (cutout === 'drop') {
		add(phone, new THREE.CircleGeometry(3.4, 32), black, [0, top - 1.6, z]);
		add(phone, new THREE.CircleGeometry(1.3, 24), glossy('#141c2e'), [0, top - 2.2, z + 0.05]);
	} else if (cutout === 'island') {
		add(phone, new THREE.ShapeGeometry(roundedShape(19, 5.6, 2.8), 16), black, [0, top - 5.4, z]);
		add(phone, new THREE.CircleGeometry(1.4, 24), glossy('#141c2e'), [6, top - 5.4, z + 0.05]);
	} else {
		const x = cutout === 'hole' ? 0 : -width / 2 + 8;
		add(phone, new THREE.CircleGeometry(2.1, 32), black, [x, top - 5, z]);
		add(phone, new THREE.CircleGeometry(1.1, 24), glossy('#141c2e'), [x, top - 5, z + 0.05]);
	}
};

/** frame, glass, display, buttons and the plug; gives the phone and a group that lies on its back **/
const createBody = (body: PhoneBody) => {
	const { size, corner, frame, back: backMaterial, cutout, border = [2.4, 2.4, 2.8], edge = 2.4 } = body;
	const [width, height, depth] = size;
	const phone = new THREE.Group();
	const inset = Math.max(1.4, edge * 1.1); // the glass lies where the frame is nearly flat

	add(phone, slab(roundedShape(width, height, corner), depth, edge), frame);
	const inner = roundedShape(width - inset, height - inset, corner - inset / 2);
	add(phone, slab(inner, 1, 0.35), backMaterial, [0, 0, -depth / 2 + 0.32]);
	add(phone, slab(inner, 1, 0.35), glossy('#050608'), [0, 0, depth / 2 - 0.32]);

	const [side, top, bottom] = border.map((ele) => Math.max(ele, inset / 2 + 0.4));
	const [screenWidth, screenHeight] = [width - side * 2, height - top - bottom];
	const screenY = (bottom - top) / 2;
	const picture = display(
		512,
		Math.round((512 * screenHeight) / screenWidth),
		paintWallpaper(body.pattern, body.wallpaper),
	);
	const face = depth / 2 + 0.24;
	add(phone, pictureArea(roundedShape(screenWidth, screenHeight, Math.max(corner - side, 1.5))), picture, [
		0,
		screenY,
		face,
	]);
	addCutout(phone, cutout, screenWidth, screenY + screenHeight / 2, face + 0.06);

	// buttons, plug and speaker
	const volumeX = (width / 2) * (body.volume === 'right' ? 1 : -1);
	add(phone, box(1.1, 11, 2.6, 0.5), frame, [width / 2, height * 0.13, 0]);
	add(phone, box(1.1, 20, 2.6, 0.5), frame, [volumeX, height * (volumeX > 0 ? 0.25 : 0.17), 0]);
	const hole = plastic('#0a0b0d', 0.8);
	add(phone, box(9, 0.6, 2.8, 0.28), hole, [0, -height / 2, 0]);
	for (let i = 0; i < 6; i++) add(phone, disc(0.6, 0.6), hole, [12 + i * 2.4, -height / 2 + 0.02, 0]);

	const back = new THREE.Group();
	back.rotation.y = Math.PI;
	back.position.z = -depth / 2 - 0.18;
	phone.add(back);
	return { phone, back };
};

const finish = (phone: THREE.Object3D, animate?: ProductModel['animate']): ProductModel => {
	phone.scale.setScalar(SCALE);
	phone.position.y = 0.14;
	const group = new THREE.Group();
	group.add(phone);
	return { group, animate };
};

/** matte glass: almost no reflection of its own, a soft shine **/
const matte = (color: string) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.5, metalness: 0.15 });

/** THE PHONES **/
const createIphone11 = () => {
	const { phone, back } = createBody({
		size: [75.7, 150.9, 8.3],
		corner: 15,
		edge: 3.6,
		frame: metal('#c9c1da'),
		back: glossy('#cfc6e2'),
		cutout: 'notch',
		border: [4.6, 4.6, 4.6],
		pattern: 'waves',
		wallpaper: ['#241b52', '#5a7be8', '#f0a06c', '#e35d9b', '#8d4be0'],
	});
	addPlate(back, matte('#d6cee8'), [-20.5, 58, 28, 28], 8, 1.2);
	addLens(back, -27, 64.4, 6.1, 1);
	addLens(back, -27, 50.8, 6.1, 1);
	addFlash(back, -13.6, 61, 2.6, 1.2);
	return finish(phone);
};

const createIphone15Pro = () => {
	const titanium = new THREE.MeshStandardMaterial({ color: '#a39d92', roughness: 0.42, metalness: 0.8 });
	const { phone, back } = createBody({
		size: [70.6, 146.6, 8.25],
		corner: 14,
		edge: 1.8,
		frame: titanium,
		back: matte('#b1aa9e'),
		cutout: 'island',
		border: [2, 2, 2],
		pattern: 'rings',
		wallpaper: ['#15161b', '#2c3342', '#4b566c', '#8b7f70', '#1d212b'],
	});
	addPlate(back, matte('#b8b1a5'), [-16.2, 54, 34.5, 34.5], 10, 1.8);
	addLens(back, -24.2, 62, 7.2, 1.7, titanium);
	addLens(back, -24.2, 46, 7.2, 1.7, titanium);
	addLens(back, -8.4, 54, 7.2, 1.7, titanium);
	addFlash(back, -7.6, 66, 2.4, 1.8);
	add(back, disc(1.5, 0.4), glossy('#0b0c0f'), [-7.6, 42.4, 1.8], FRONT);
	return finish(phone);
};

const createGalaxyA71 = () => {
	const { phone, back } = createBody({
		size: [76, 163.6, 7.7],
		corner: 10,
		frame: metal('#9fc9ce'),
		back: glossy('#9bd4d9'),
		cutout: 'hole',
		border: [2, 2.6, 4.4],
		volume: 'right',
		pattern: 'bars',
		wallpaper: ['#0f3d4c', '#35b6c2', '#e8f4f4', '#e07a9c', '#1f7f97'],
	});
	// the crushed pattern: wide facets that catch the light in different ways
	const facets: [string, [number, number][]][] = [
		['#b6e3e6', [[-36, -20], [36, 34], [36, -8], [-8, -40]]], // prettier-ignore
		['#84c4cd', [[-36, -22], [-8, -41], [-36, -62]]], // prettier-ignore
		['#c9eef0', [[36, 36], [-36, 20], [-36, -18]]], // prettier-ignore
		['#a5d9e6', [[36, -10], [-6, -41], [14, -78], [36, -70]]], // prettier-ignore
	];
	facets.forEach(([color, points], index) => {
		const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
		add(back, new THREE.ShapeGeometry(shape), glossy(color), [0, 0, 0.03 + index * 0.02]);
	});
	addPlate(back, glossy('#15181d'), [-22.5, 60, 22, 32], 5, 1.4);
	const dark = metal('#24272d');
	addLens(back, -27, 69, 3.9, 0.8, dark);
	addLens(back, -27, 59.5, 3.9, 0.8, dark);
	addLens(back, -27, 50, 3.4, 0.8, dark);
	addLens(back, -17.6, 50.4, 2.9, 0.8, dark);
	addFlash(back, -17.6, 60, 2, 1.4);
	return finish(phone);
};

const createGalaxyS21 = () => {
	const pink = metal('#d9a58f');
	const { phone, back } = createBody({
		size: [71.2, 151.7, 7.9],
		corner: 10,
		frame: pink,
		back: matte('#8f86ad'),
		cutout: 'hole',
		border: [1.8, 2, 2.8],
		volume: 'right',
		pattern: 'orbs',
		wallpaper: ['#2a1f4a', '#7d63c4', '#e6a58c', '#b98be0'],
	});
	// the metal of the frame grows over the corner and holds the cameras
	add(back, slab(roundedShape(23, 48, 9, 6), 1.8, 0.7), pink, [-23.7, 51.4, 0.5]);
	[66, 51.6, 37.2].forEach((y) => addLens(back, -23.2, y, 5.6, 1, metal('#2a2c33')));
	addFlash(back, -7.6, 58, 2.2, 0.1);
	return finish(phone);
};

const createGalaxyS24Ultra = () => {
	const titanium = new THREE.MeshStandardMaterial({ color: '#8b8883', roughness: 0.38, metalness: 0.85 });
	const { phone, back } = createBody({
		size: [79, 162.3, 8.6],
		corner: 3.6,
		edge: 2.2,
		frame: titanium,
		back: matte('#77757a'),
		cutout: 'hole',
		border: [1.7, 1.9, 1.9],
		volume: 'right',
		pattern: 'hills',
		wallpaper: ['#1a2136', '#e6b450', '#5e6b86', '#3b4664', '#20283f'],
	});
	const ring = metal('#5a5a5e');
	[67.5, 49.5, 31.5].forEach((y) => addLens(back, -27.5, y, 7.3, 0.6, ring));
	addLens(back, -10.5, 60, 4.8, 0.5, ring);
	addLens(back, -10.5, 45.6, 4.8, 0.5, ring);
	addFlash(back, -10.5, 69.4, 2.2, 0.1);
	// the pen in the bottom edge
	add(phone, disc(2.4, 1.2), titanium, [-31, -81.3, 0]);
	return finish(phone);
};

const createPixel6Pro = () => {
	const { phone, back } = createBody({
		size: [75.9, 163.9, 8.9],
		corner: 9,
		edge: 3,
		frame: metal('#d9dadb'),
		back: glossy('#eceeef'),
		cutout: 'hole',
		border: [1.5, 2.4, 2.8],
		volume: 'right',
		pattern: 'hills',
		wallpaper: ['#c98a68', '#f6e2c4', '#a85c3f', '#6d4038', '#33343f'],
	});
	add(back, slab(roundedShape(74.4, 23, 3), 3, 1), glossy('#0d0e11'), [0, 47, 1]);
	add(back, slab(roundedShape(74.6, 33, 8, 1), 0.7, 0.2), glossy('#d8dbdc'), [0, 62.6, 0.2]);
	const dark = metal('#1d2025');
	addLens(back, -23, 47, 5.6, 1.7, dark);
	addLens(back, -6.4, 47, 5.6, 1.7, dark);
	add(back, slab(roundedShape(14, 9, 2), 1, 0.3), glossy('#0a1222'), [11.4, 47, 2.6]);
	addFlash(back, 27, 47, 2.4, 2.5);
	return finish(phone);
};

const createPixel8 = () => {
	const hazel = metal('#87908a');
	const { phone, back } = createBody({
		size: [70.8, 150.5, 8.9],
		corner: 13,
		edge: 3.2,
		frame: hazel,
		back: glossy('#a5aea6'),
		cutout: 'hole',
		border: [2.6, 2.8, 3.2],
		volume: 'right',
		pattern: 'orbs',
		wallpaper: ['#1d2f2b', '#7fa08e', '#e8d9b0', '#3f6b5e'],
	});
	add(back, slab(roundedShape(72, 21, 5), 3.4, 1.4), hazel, [0, 48, 0.9]);
	add(back, slab(roundedShape(34, 13.6, 6.8), 0.8, 0.3), glossy('#08090c'), [-13.4, 48, 2.6]);
	const dark = metal('#16191e');
	addLens(back, -22.6, 48, 5.3, 2.2, dark);
	addLens(back, -4.4, 48, 5.3, 2.2, dark);
	addFlash(back, 11.6, 48, 2.5, 2.5);
	return finish(phone);
};

const createOneplus9Pro = () => {
	const green = metal('#5d776c');
	const { phone, back } = createBody({
		size: [73.6, 163.2, 8.7],
		corner: 10,
		edge: 3,
		frame: green,
		back: matte('#3f5f54'),
		cutout: 'holeLeft',
		border: [1.5, 2, 2.6],
		pattern: 'bars',
		wallpaper: ['#0c3a2c', '#19b56b', '#b9f0cf', '#0f7a5a'],
	});
	addPlate(back, glossy('#4a6b60'), [-19.4, 55, 27.4, 44], 8, 1.5);
	addLens(back, -21, 65.6, 7.4, 1.1, metal('#8c9a94'));
	addLens(back, -21, 48.6, 7.4, 1.1, metal('#8c9a94'));
	addLens(back, -25, 37.6, 2.9, 1);
	addLens(back, -16.6, 37.6, 2.9, 1);
	addFlash(back, -10, 57.2, 1.9, 1.5);
	return finish(phone);
};

const createVivoY51 = () => {
	const { phone, back } = createBody({
		size: [75.3, 163.9, 8.4],
		corner: 9,
		frame: metal('#28406f'),
		back: glossy('#1c2f5c'),
		cutout: 'drop',
		border: [2.4, 2.8, 5],
		volume: 'right',
		pattern: 'orbs',
		wallpaper: ['#1b3a8c', '#4f9af0', '#f2703c', '#d93a5c', '#6fb3f5'],
	});
	// two colors on one plate: black for the cameras, blue for the flash
	addPlate(back, glossy('#3f66b4'), [-24, 56, 18.6, 42], 5, 1.3);
	addPlate(back, glossy('#101318'), [-24, 62.6, 18.6, 28.8], 5, 1.6);
	addLens(back, -24, 69.6, 5.2, 1.1);
	addLens(back, -24, 57.4, 5.2, 1.1);
	addLens(back, -27.4, 42.6, 2.4, 0.8);
	addFlash(back, -20.2, 42.6, 2, 1.3);
	return finish(phone);
};

const createXperia1 = () => {
	const { phone, back } = createBody({
		size: [72, 167, 8.2],
		corner: 5.5,
		edge: 2.8,
		frame: metal('#1b1c20'),
		back: glossy('#0c0d10'),
		cutout: 'none',
		border: [2.2, 8, 5],
		volume: 'right',
		pattern: 'waves',
		wallpaper: ['#0a0a18', '#7a3f8c', '#f08a5a', '#2456c8', '#0b1026'],
	});
	add(phone, box(13, 0.7, 0.3, 0.12), plastic('#26282d'), [0, 79.2, 4.28]);
	add(phone, disc(1.1, 0.2), glossy('#141c2e'), [22, 79.2, 4.3], FRONT);
	addPlate(back, glossy('#17181c'), [0, 52, 12.4, 37], 6.2, 1.2);
	[64.2, 53, 41.8].forEach((y) => addLens(back, 0, y, 4.5, 0.8));
	addFlash(back, 0, 73, 1.7, 0.1);
	return finish(phone);
};

const createXiaomi14 = () => {
	const green = metal('#a3b8ab');
	const { phone, back } = createBody({
		size: [71.5, 152.8, 8.2],
		corner: 12,
		edge: 1.8,
		frame: green,
		back: glossy('#b5c9bb'),
		cutout: 'hole',
		border: [1.8, 1.8, 1.8],
		volume: 'right',
		pattern: 'rings',
		wallpaper: ['#0f2a21', '#1d4a3b', '#2e6f59', '#69a88a'],
	});
	addPlate(back, metal('#8fa598'), [-13.4, 54, 38, 38], 9, 1.4);
	addPlate(back, glossy('#101316'), [-13.4, 54, 35.6, 35.6], 8, 2.6);
	// thin lines cut the glass into four fields
	const line = plastic('#2f353a', 0.5);
	add(back, box(35, 0.5, 0.2, 0.08), line, [-13.4, 54, 2.62]);
	add(back, box(0.5, 35, 0.2, 0.08), line, [-13.4, 54, 2.62]);
	addLens(back, -22.2, 62.6, 6.6, 2);
	addLens(back, -22.2, 45.4, 6.6, 2);
	addLens(back, -4.8, 45.4, 6.6, 2);
	addFlash(back, -4.8, 62.6, 3, 2.6);
	return finish(phone);
};

/** NOTHING PHONE (2): parts under clear glass and lights that breathe **/
const createNothing2 = () => {
	const { phone, back } = createBody({
		size: [76.4, 162.1, 8.6],
		corner: 13,
		edge: 1.8,
		frame: metal('#b9bcc0'),
		back: glossy('#dfe1e3'),
		cutout: 'hole',
		border: [2.2, 2.2, 2.2],
		pattern: 'bars',
		wallpaper: ['#0b0b0c', '#2a2c2f', '#46494d', '#1b1c1e', '#c8202a'],
	});
	const panel = plastic('#eceded', 0.6);
	const fields: [number, number, number, number][] = [
		[14, 62, 40, 24],
		[-17, 24, 34, 26],
		[19, 24, 30, 26],
		[-25, -30, 18, 66],
		[25, -30, 18, 66],
		[0, -60, 28, 12],
	];
	fields.forEach(([x, y, width, height]) => addPlate(back, panel, [x, y, width, height], 5, 0.4));
	add(back, new THREE.RingGeometry(12.6, 14, 48), metal('#a9adb2'), [0, -24, 0.3]);
	add(back, new THREE.CircleGeometry(12.6, 48), panel, [0, -24, 0.26]);

	const light = glow('#ffffff', 1.4);
	const arc = (radius: number, from: number, to: number, x: number, y: number) =>
		add(back, new THREE.TorusGeometry(radius, 0.8, 8, 48, to - from), light, [x, y, 0.35], [0, 0, from]);
	arc(17, 0.25, 1.35, 0, -24);
	arc(17, 1.8, 2.9, 0, -24);
	arc(17, 3.4, 4.45, 0, -24);
	arc(17, 4.95, 6, 0, -24);
	arc(12.6, 0.3, 2.85, -22.5, 65.4);
	add(back, box(1.6, 26, 0.8, 0.3), light, [24, 52, 0.35], [0, 0, -0.7]);
	add(back, box(1.6, 13, 0.8, 0.3), light, [0, -62, 0.35]);
	add(back, disc(1, 0.8), light, [0, -73, 0.35], FRONT);

	addPlate(back, plastic('#d6d8da', 0.4), [-22.5, 56, 19, 38], 9.5, 1.4);
	addLens(back, -22.5, 65.4, 7.4, 1);
	addLens(back, -22.5, 46.6, 7.4, 1);
	add(back, disc(1.1, 0.5), glow('#e0212c', 1), [-5.4, 40, 0.3], FRONT);

	let time = 0;
	return finish(phone, (delta) => {
		time += delta;
		light.emissiveIntensity = 1.1 + Math.sin(time * 1.8) * 0.75;
	});
};

/** GALAXY Z FLIP5: two halves on a hinge, it folds halfway and opens again **/
const createGalaxyZflip5 = () => {
	const [width, half, depth] = [71.9, 82.4, 6.9];
	const phone = new THREE.Group();
	const mint = metal('#a9c4b8');
	const picture = display(512, 1200, paintWallpaper('orbs', ['#16322e', '#7fcbb0', '#f3e2b8', '#3b8a78']));
	const halves = [1, -1].map((side) => {
		// the hinge lies on the display side, so the displays meet when it closes
		const pivot = new THREE.Group();
		pivot.position.z = depth / 2;
		const part = new THREE.Group();
		part.position.set(0, (side * half) / 2, -depth / 2);
		const corners: [number, number] = side > 0 ? [9, 1.2] : [1.2, 9];
		add(part, slab(roundedShape(width, half - 0.3, ...corners), depth, 1.2), mint);
		const inner = roundedShape(width - 1.4, half - 1.4, ...corners);
		add(part, slab(inner, 0.8, 0.25), glossy('#c3dbd0'), [0, 0, -depth / 2 + 0.2]);
		add(part, slab(inner, 0.8, 0.25), glossy('#050608'), [0, 0, depth / 2 - 0.2]);
		const screen = roundedShape(width - 5, half - 2.4, side > 0 ? 7 : 0.01, side > 0 ? 0.01 : 7);
		add(part, pictureArea(screen, side > 0 ? 0.5 : 0, side > 0 ? 1 : 0.5), picture, [0, -side * 1.2, depth / 2 + 0.24]);
		pivot.add(part);
		phone.add(pivot);
		return { pivot, part };
	});
	const [top, bottom] = halves;
	add(top.part, new THREE.CircleGeometry(1.9, 32), plastic('#020203', 0.3), [0, half / 2 - 6.6, depth / 2 + 0.3]);
	const hinge = add(phone, disc(3, width - 1.4), metal('#8fa99d'), [0, 0, -0.4], [0, 0, Math.PI / 2]);
	hinge.scale.z = 0.9;
	add(top.part, box(1, 9, 2.4, 0.4), mint, [width / 2, 4, 0]);
	add(bottom.part, box(9, 0.6, 2.6, 0.28), plastic('#0a0b0d', 0.8), [0, -half / 2, 0]);

	// the small display on the outside with the two cameras in its corner
	const back = new THREE.Group();
	back.rotation.y = Math.PI;
	back.position.z = -depth / 2 - 0.22;
	top.part.add(back);
	add(back, slab(roundedShape(width - 5, half - 8, 7, 5), 0.5, 0.2), glossy('#08090b'), [0, 0.6, 0]);
	const cover = display(512, 440, (context, w, h) => {
		const paint = context.createLinearGradient(0, 0, w, h);
		['#1c4a42', '#7fcbb0', '#f3e2b8'].forEach((color, index) => paint.addColorStop(index / 2, color));
		context.fillStyle = paint;
		context.fillRect(0, 0, w, h);
	});
	add(back, pictureArea(roundedShape(width - 9, half - 27, 5)), cover, [0, -8, 0.32]);
	addLens(back, -24, 31, 5.2, 0.2, metal('#8fa89d'));
	addLens(back, -11, 31, 5.2, 0.2, metal('#8fa89d'));
	addFlash(back, -1, 31, 1.6, 0.3);

	let time = 0;
	const fold = (angle: number) => {
		top.pivot.rotation.x = angle / 2;
		bottom.pivot.rotation.x = -angle / 2;
	};
	return finish(phone, (delta) => {
		time += delta;
		// open for a while, then a slow bow and back
		fold(Math.pow(Math.max(Math.sin(time * 0.55 - 0.6), 0), 1.5) * 1.75);
	});
};

const phones: { [name in PhoneName]: () => ProductModel } = {
	iphone11: createIphone11,
	iphone15pro: createIphone15Pro,
	galaxyA71: createGalaxyA71,
	galaxyS21: createGalaxyS21,
	galaxyS24ultra: createGalaxyS24Ultra,
	galaxyZflip5: createGalaxyZflip5,
	pixel6pro: createPixel6Pro,
	pixel8: createPixel8,
	oneplus9pro: createOneplus9Pro,
	vivoY51: createVivoY51,
	xperia1: createXperia1,
	xiaomi14: createXiaomi14,
	nothing2: createNothing2,
};

export const createPhone = (name: PhoneName): ProductModel => phones[name]();
