/** the four tables. Places are the middle of a product in % of the table, first on a computer, then on a phone **/
export interface KitItem {
	sku: string;
	desk: [number, number];
	phone: [number, number];
}

export interface Kit {
	name: string;
	color: string;
	ink: string;
	items: KitItem[];
}

export const kits: Kit[] = [
	{
		name: 'Morning',
		color: '#ff6b47',
		ink: '#2b0a02',
		items: [
			{ sku: 'AC-ESPRESSO-58', desk: [14, 24], phone: [20, 14] },
			{ sku: 'AB-BLENDER-12', desk: [40, 24], phone: [51, 15] },
			{ sku: 'AB-SPK-RETRO', desk: [74, 21], phone: [23, 47] },
			{ sku: 'AB-TOASTER-2', desk: [12, 74], phone: [81, 14] },
			{ sku: 'AC-KETTLE-GOOSE', desk: [38, 73], phone: [70, 47] },
			{ sku: 'SYM-CLASSIC-BR', desk: [63, 72], phone: [28, 80] },
			{ sku: 'AB-FIT-RED', desk: [86, 71], phone: [70, 80] },
		],
	},
	{
		name: 'Trip',
		color: '#8fd0ff',
		ink: '#04263f',
		items: [
			{ sku: 'AB-BAG-NAVY', desk: [13, 27], phone: [18, 15] },
			{ sku: 'DRN-4K-W', desk: [48, 17], phone: [68, 11] },
			{ sku: 'AB-TRI-CARBON', desk: [85, 23], phone: [83, 44] },
			{ sku: 'AB-PB-10K', desk: [50, 49], phone: [52, 42] },
			{ sku: 'AB-TWS-BLK', desk: [12, 78], phone: [18, 52] },
			{ sku: 'AE-FIELD-BLK', desk: [34, 75], phone: [52, 74] },
			{ sku: 'AB-GAN-98', desk: [58, 81], phone: [18, 82] },
			{ sku: 'AB-SPK-BLUE', desk: [83, 77], phone: [83, 81] },
		],
	},
	{
		name: 'Play',
		color: '#ffb3d1',
		ink: '#3d0420',
		items: [
			{ sku: 'PS5-DISC', desk: [13, 23], phone: [20, 14] },
			{ sku: 'AB-KB-GAME', desk: [47, 20], phone: [68, 13] },
			{ sku: 'AB-MIC-GAME', desk: [84, 22], phone: [18, 48] },
			{ sku: 'AB-HS-GAME', desk: [13, 73], phone: [82, 46] },
			{ sku: 'AB-MOUSE-GAME', desk: [37, 72], phone: [50, 45] },
			{ sku: 'XBX-ELITE2', desk: [61, 71], phone: [28, 82] },
			{ sku: 'AB-SPK-PARTY', desk: [87, 73], phone: [76, 80] },
		],
	},
	{
		name: 'Desk',
		color: '#0f6d5c',
		ink: '#fff6e0',
		items: [
			{ sku: 'MBA-M2-256', desk: [18, 22], phone: [27, 13] },
			{ sku: 'AB-MIC-OLED', desk: [45, 23], phone: [65, 15] },
			{ sku: 'AB-HP-STUDIO', desk: [67, 22], phone: [20, 47] },
			{ sku: 'AB-GAN-98', desk: [89, 24], phone: [85, 14] },
			{ sku: 'AB-KBM-SET', desk: [17, 75], phone: [70, 46] },
			{ sku: 'AB-MOUSE-ERGO', desk: [43, 74], phone: [18, 81] },
			{ sku: 'AB-DOCK-USBC', desk: [65, 74], phone: [51, 80] },
			{ sku: 'AB-QI-STAND', desk: [89, 73], phone: [85, 80] },
		],
	},
];

/** how wide every product lies on the table, in % of it. Close to their real sizes, but a watch has to stay visible **/
export const kitWidths: { [sku: string]: number } = {
	'AC-ESPRESSO-58': 24,
	'AB-BLENDER-12': 11,
	'AB-SPK-RETRO': 28,
	'AB-TOASTER-2': 17,
	'AC-KETTLE-GOOSE': 22,
	'SYM-CLASSIC-BR': 10,
	'AB-FIT-RED': 9,
	'AB-BAG-NAVY': 21,
	'DRN-4K-W': 32,
	'AB-TRI-CARBON': 14,
	'AB-PB-10K': 15,
	'AB-TWS-BLK': 13,
	'AE-FIELD-BLK': 9.5,
	'AB-GAN-98': 9.5,
	'AB-SPK-BLUE': 22,
	'PS5-DISC': 18,
	'AB-KB-GAME': 30,
	'AB-MIC-GAME': 14,
	'AB-HS-GAME': 17,
	'AB-MOUSE-GAME': 13,
	'XBX-ELITE2': 20,
	'AB-SPK-PARTY': 19,
	'MBA-M2-256': 30,
	'AB-MIC-OLED': 9,
	'AB-HP-STUDIO': 15,
	'AB-KBM-SET': 27,
	'AB-MOUSE-ERGO': 13,
	'AB-DOCK-USBC': 21,
	'AB-QI-STAND': 12,
};
