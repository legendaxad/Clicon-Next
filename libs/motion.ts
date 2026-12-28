import type React from 'react';
import type { NextRouter } from 'next/router';
import type { Product } from './types/product/product';

/** small motion helpers for the store: fly to cart, 3D tilt, page change and the checks around them **/

export const prefersReducedMotion = (): boolean => {
	if (typeof window === 'undefined') return true;
	return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

/** clones the product image and flies it into the header cart icon, returns false when it could not fly **/
export const flyToCart = (source?: Element | null): boolean => {
	if (typeof window === 'undefined' || !source || prefersReducedMotion()) return false;
	const image: HTMLImageElement | null =
		source.tagName === 'IMG' ? (source as HTMLImageElement) : source.querySelector('img');
	// phones have a cart in the header and one in the bottom bar: take the one on the screen
	const target = Array.from(document.querySelectorAll<HTMLElement>('.cart-target')).find((ele) => {
		const area = ele.getBoundingClientRect();
		return area.width > 0 && area.top >= 0 && area.bottom <= window.innerHeight;
	});
	if (!image || !target || !image.animate) return false;

	const from = image.getBoundingClientRect();
	const to = target.getBoundingClientRect();
	if (!from.width || !to.width) return false;

	const size = Math.min(from.width, from.height, 160);
	const clone = image.cloneNode(true) as HTMLImageElement;
	clone.className = 'fly-to-cart';
	Object.assign(clone.style, {
		left: `${from.left + from.width / 2 - size / 2}px`,
		top: `${from.top + from.height / 2 - size / 2}px`,
		width: `${size}px`,
		height: `${size}px`,
	});
	document.body.appendChild(clone);

	const dx = to.left + to.width / 2 - (from.left + from.width / 2);
	const dy = to.top + to.height / 2 - (from.top + from.height / 2);
	const animation = clone.animate(
		[
			{ transform: 'translate(0, 0) scale(1)', opacity: 1 },
			{ transform: `translate(${dx * 0.55}px, ${dy * 0.35 - 80}px) scale(0.6)`, opacity: 0.9, offset: 0.55 },
			{ transform: `translate(${dx}px, ${dy}px) scale(0.12)`, opacity: 0.3 },
		],
		{ duration: 750, easing: 'cubic-bezier(0.45, 0, 0.25, 1)' },
	);
	animation.onfinish = () => {
		clone.remove();
		target.classList.remove('bump');
		void target.offsetWidth; // restart the bump animation
		target.classList.add('bump');
	};
	return true;
};

/** 3D is skipped for people who asked for less motion or for less data **/
export const can3d = (): boolean => {
	if (prefersReducedMotion()) return false;
	return !(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
};

/** phones: runs with the first touch or scroll, so a page that is only read costs no graphics work and no battery **/
export const whenTouched = (callback: () => void): (() => void) => {
	const events = ['pointerdown', 'scroll', 'keydown'];
	const stop = () => events.forEach((name) => window.removeEventListener(name, start));
	const start = () => {
		stop();
		callback();
	};
	events.forEach((name) => window.addEventListener(name, start, { passive: true }));
	return stop;
};

/** runs once the page is loaded and the browser has nothing else to do, returns a cancel function **/
export const whenIdle = (callback: () => void): (() => void) => {
	let timer: ReturnType<typeof setTimeout>;
	let idle = 0;
	const wait = () => {
		// Safari has no requestIdleCallback
		if (window.requestIdleCallback) idle = window.requestIdleCallback(callback, { timeout: 3000 });
		else timer = setTimeout(callback, 600);
	};
	if (document.readyState === 'complete') wait();
	else window.addEventListener('load', wait, { once: true });
	return () => {
		window.removeEventListener('load', wait);
		clearTimeout(timer);
		if (idle) window.cancelIdleCallback(idle);
	};
};

const TILT = 7; // degrees at the edge of a card

/** leans a card toward the mouse and moves its light, the styles are in motion.scss (.tilt) **/
export const tiltCard = (e: React.PointerEvent<HTMLElement>) => {
	if (e.pointerType !== 'mouse' || prefersReducedMotion()) return;
	const card = e.currentTarget;
	const area = card.getBoundingClientRect();
	const x = (e.clientX - area.left) / area.width;
	const y = (e.clientY - area.top) / area.height;
	// wide cards lean less, or their edges would move too far
	const angle = TILT * Math.min(1, 240 / area.width);
	card.style.setProperty('--tilt-x', `${(0.5 - y) * 2 * angle}deg`);
	card.style.setProperty('--tilt-y', `${(x - 0.5) * 2 * angle}deg`);
	card.style.setProperty('--light-x', `${x * 100}%`);
	card.style.setProperty('--light-y', `${y * 100}%`);
};

export const resetTilt = (e: React.PointerEvent<HTMLElement>) => {
	['--tilt-x', '--tilt-y'].forEach((name) => e.currentTarget.style.removeProperty(name));
};

/** the product a card just opened: the product page shows it at once while the full one loads **/
let openedProduct: { product: Product; photo: string } | null = null;
export const getOpenedProduct = (productId?: string) =>
	openedProduct && openedProduct.product._id === productId ? openedProduct : null;

const PHOTO = 'product-photo'; // view-transition-name, styled in motion.scss
const PREFETCH_WAIT = 400;

/** opens the product page, the card's photo grows into the big one where the browser can do it **/
export const openProduct = async (router: NextRouter, product: Product, card?: Element | null): Promise<void> => {
	const link = `/shop/detail?id=${product._id}`;
	const image = card?.querySelector('img');
	openedProduct = { product, photo: image?.currentSrc ?? '' };

	if (!image || !document.startViewTransition || prefersReducedMotion()) {
		await router.push(link);
		return;
	}
	// the screen stands still during the change, so the next page has to be here before it starts
	const ready = await Promise.race([
		router.prefetch(link).then(
			() => true,
			() => false,
		),
		new Promise<boolean>((resolve) => setTimeout(() => resolve(false), PREFETCH_WAIT)),
	]);
	if (!ready) {
		await router.push(link);
		return;
	}

	image.style.setProperty('view-transition-name', PHOTO);
	let photo: HTMLElement | null = null;
	const transition = document.startViewTransition(async () => {
		image.style.removeProperty('view-transition-name');
		await router.push(link);
		photo = document.querySelector('.detail-page .product-gallery .main-image');
		photo?.style.setProperty('view-transition-name', PHOTO);
	});
	// the browser may skip the animation (tab in the background, address bar moved), the page still changes
	transition.ready.catch(() => undefined);
	await transition.finished.catch(() => undefined);
	photo = photo as HTMLElement | null;
	photo?.style.removeProperty('view-transition-name');
};
