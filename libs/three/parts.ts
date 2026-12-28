import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/** the small pieces every 3D product is made of **/

export interface ProductModel {
	group: THREE.Group;
	/** moving parts, called on every frame with the seconds since the last one **/
	animate?: (delta: number) => void;
}

export type Point = [number, number, number];

export const plastic = (color: string, roughness = 0.42) => new THREE.MeshStandardMaterial({ color, roughness });
export const glossy = (color: string) =>
	new THREE.MeshPhysicalMaterial({ color, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12 });
export const metal = (color: string) => new THREE.MeshStandardMaterial({ color, roughness: 0.3, metalness: 0.85 });
export const glow = (color: string, intensity = 1.6) =>
	new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.5 });

export const add = (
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
export const box = (x: number, y: number, z: number, radius = 0.04) => new RoundedBoxGeometry(x, y, z, 4, radius);
export const disc = (radius: number, height: number, top = radius) =>
	new THREE.CylinderGeometry(top, radius, height, 40);
/** a cylinder that points at the viewer instead of up **/
export const FRONT: Point = [Math.PI / 2, 0, 0];

/** a rounded rectangle, the top and the bottom corners can differ **/
export const roundedShape = (width: number, height: number, top: number, bottom = top) => {
	const [x, y] = [width / 2, height / 2];
	const shape = new THREE.Shape();
	shape.moveTo(-x + bottom, -y);
	shape.lineTo(x - bottom, -y);
	shape.quadraticCurveTo(x, -y, x, -y + bottom);
	shape.lineTo(x, y - top);
	shape.quadraticCurveTo(x, y, x - top, y);
	shape.lineTo(-x + top, y);
	shape.quadraticCurveTo(-x, y, -x, y - top);
	shape.lineTo(-x, -y + bottom);
	shape.quadraticCurveTo(-x, -y, -x + bottom, -y);
	return shape;
};

/** a flat piece with round corners and soft edges, centered around 0,0,0 **/
export const slab = (shape: THREE.Shape, depth: number, bevel: number) =>
	new THREE.ExtrudeGeometry(shape, {
		depth: depth - bevel * 2,
		bevelThickness: bevel,
		bevelSize: bevel,
		bevelOffset: -bevel,
		bevelSegments: 5,
		curveSegments: 14,
	}).translate(0, 0, bevel - depth / 2);

/** a flat picture area; from and to say which part of the picture it shows, bottom to top **/
export const pictureArea = (shape: THREE.Shape, from = 0, to = 1) => {
	const geometry = new THREE.ShapeGeometry(shape, 14);
	geometry.computeBoundingBox();
	const { min, max } = geometry.boundingBox!;
	const position = geometry.attributes.position;
	const uv = geometry.attributes.uv as THREE.BufferAttribute;
	for (let i = 0; i < position.count; i++) {
		const v = (position.getY(i) - min.y) / (max.y - min.y);
		uv.setXY(i, (position.getX(i) - min.x) / (max.x - min.x), from + v * (to - from));
	}
	return geometry;
};

/** a lit display behind glass, the picture is drawn on a canvas **/
export const display = (
	width: number,
	height: number,
	paint: (context: CanvasRenderingContext2D, width: number, height: number) => void,
) => {
	const canvas = document.createElement('canvas');
	canvas.width = width;
	canvas.height = height;
	paint(canvas.getContext('2d')!, width, height);
	const picture = new THREE.CanvasTexture(canvas);
	picture.colorSpace = THREE.SRGBColorSpace;
	picture.anisotropy = 8;
	return new THREE.MeshStandardMaterial({
		color: '#000000',
		emissive: '#ffffff',
		emissiveMap: picture,
		emissiveIntensity: 0.95,
		roughness: 0.16,
	});
};
