import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/** the part every 3D view shares: a see-through canvas, the lights, a soft floor shadow and the draw loop **/

export interface Stage {
	scene: THREE.Scene;
	camera: THREE.PerspectiveCamera;
	shadow: THREE.Mesh;
	start: () => void;
	stop: () => void;
	dispose: () => void;
}

/** a dark spot that fades out, much cheaper than real shadows **/
const createShadow = () => {
	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = 128;
	const context = canvas.getContext('2d')!;
	const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
	gradient.addColorStop(0, 'rgba(10, 16, 22, 0.42)');
	gradient.addColorStop(0.5, 'rgba(10, 16, 22, 0.16)');
	gradient.addColorStop(1, 'rgba(10, 16, 22, 0)');
	context.fillStyle = gradient;
	context.fillRect(0, 0, 128, 128);
	const material = new THREE.MeshBasicMaterial({
		map: new THREE.CanvasTexture(canvas),
		transparent: true,
		depthWrite: false,
	});
	const shadow = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.6).rotateX(-Math.PI / 2), material);
	shadow.position.y = -1.7;
	return shadow;
};

/** throws when the browser has no real graphics support, the caller then keeps the photo **/
export const createStage = (
	canvas: HTMLCanvasElement,
	onFrame: (delta: number) => void,
	// room: the box the model has to fit in, when the canvas is wider than that
	{ night = false, room: box = canvas }: { night?: boolean; room?: HTMLElement } = {},
): Stage => {
	const renderer = new THREE.WebGLRenderer({
		canvas,
		alpha: true,
		antialias: true,
		failIfMajorPerformanceCaveat: true,
	});
	let sharpness = Math.min(window.devicePixelRatio, 2);
	renderer.setPixelRatio(sharpness);
	renderer.toneMapping = THREE.NeutralToneMapping;

	const scene = new THREE.Scene();
	const generator = new THREE.PMREMGenerator(renderer);
	const room = new RoomEnvironment();
	const environment = generator.fromScene(room, 0.04);
	room.dispose();
	generator.dispose();
	scene.environment = environment.texture;
	scene.environmentIntensity = night ? 0.58 : 0.5;

	const key = new THREE.DirectionalLight('#ffffff', 1.25);
	key.position.set(-3, 5, 6);
	const rim = new THREE.DirectionalLight('#9ed4ff', 2);
	rim.position.set(5, 3, -5);
	const shadow = createShadow();
	scene.add(key, rim, shadow);
	if (night) {
		// on a dark page the light comes from behind, so black products keep a bright edge
		key.intensity = 0.85;
		rim.color.set('#4d7dff');
		rim.intensity = 7;
		const edge = new THREE.DirectionalLight('#dfe9ff', 4.5);
		edge.position.set(-6, 4, -4);
		scene.add(edge);
		shadow.visible = false;
	}

	const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
	camera.position.set(0, 2.2, 10.4);
	camera.lookAt(0, 0, 0);

	const resize = () => {
		const { clientWidth: width, clientHeight: height } = canvas;
		if (!width || !height) return;
		renderer.setSize(width, height, false);
		camera.aspect = width / height;
		// a narrow canvas steps back, so the model always fits its width
		camera.zoom = Math.min(1, (box.clientWidth || width) / height);
		camera.updateProjectionMatrix();
	};
	const observer = new ResizeObserver(resize);
	observer.observe(canvas);
	resize();

	// a device that can't keep up draws fewer pixels instead of fewer frames
	let slowFrames = 0;
	const keepSmooth = (delta: number) => {
		if (sharpness <= 1) return;
		slowFrames = delta > 0.026 ? slowFrames + 1 : Math.max(slowFrames - 1, 0);
		if (slowFrames < 12) return;
		slowFrames = 0;
		sharpness = Math.max(sharpness - 0.5, 1);
		renderer.setPixelRatio(sharpness);
	};

	let last = 0;
	const draw = (time: number) => {
		// a tab that slept does not jump ahead
		const delta = Math.min((time - last) / 1000, 0.05);
		last = time;
		keepSmooth(delta);
		onFrame(delta);
		renderer.render(scene, camera);
	};

	return {
		scene,
		camera,
		shadow,
		start: () => renderer.setAnimationLoop(draw),
		stop: () => renderer.setAnimationLoop(null),
		dispose: () => {
			renderer.setAnimationLoop(null);
			observer.disconnect();
			scene.traverse((object) => {
				if (!(object instanceof THREE.Mesh)) return;
				object.geometry.dispose();
				(Array.isArray(object.material) ? object.material : [object.material]).forEach((material) => {
					material.map?.dispose();
					material.emissiveMap?.dispose();
					material.dispose();
				});
			});
			environment.dispose();
			renderer.dispose();
		},
	};
};
