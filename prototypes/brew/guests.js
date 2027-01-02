// src/art/pixel.ts
const ellipse = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
const poly = (...p) => (x, y) => {
	let hit = false;
	for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
		const [xi, yi, xj, yj] = [
			p[i],
			p[i + 1],
			p[j],
			p[j + 1]
		];
		if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
	}
	return hit;
};
const union = (...shapes) => (x, y) => shapes.some((s) => s(x, y));
var Pixels = class {
	width;
	height;
	data;
	constructor(width, height) {
		this.width = width;
		this.height = height;
		this.data = new Array(width * height).fill(null);
	}
	get(x, y) {
		return x >= 0 && y >= 0 && x < this.width && y < this.height ? this.data[y * this.width + x] : null;
	}
	dot(x, y, color) {
		if (x >= 0 && y >= 0 && x < this.width && y < this.height) this.data[y * this.width + x] = color;
	}
	/** 左上から光が当たる想定で塗る。edge は下の絵との境目の線。 */
	shape(inside, [shadow, base, light], edge = shadow) {
		const at = (x, y) => inside(x + .5, y + .5);
		for (let y = 0; y < this.height; y++) for (let x = 0; x < this.width; x++) if (at(x, y)) {
			let color = base;
			if (!at(x + 3, y + 1)) color = shadow;
			else if (!at(x + 5, y + 2) && (x + y) % 2 === 0) color = shadow;
			else if (!at(x - 2, y - 2)) color = light;
			this.dot(x, y, color);
		} else if (edge && this.get(x, y) && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) this.dot(x, y, edge);
	}
	line(x0, y0, x1, y1, color) {
		const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
		for (let i = 0; i <= n; i++) this.dot(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), color);
	}
	toCanvas(outline = "#1d1210") {
		const canvas = document.createElement("canvas");
		canvas.width = this.width;
		canvas.height = this.height;
		const g = canvas.getContext("2d");
		for (let y = 0; y < this.height; y++) for (let x = 0; x < this.width; x++) {
			const color = this.get(x, y) ?? (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1) ? outline : null);
			if (color) {
				g.fillStyle = color;
				g.fillRect(x, y, 1, 1);
			}
		}
		return canvas;
	}
};
// src/art/figures.ts
const SKIN = [
	"#a86a58",
	"#dba184",
	"#f2c3a2"
];
const SKIN_OLD = [
	"#8f5a4c",
	"#c98f74",
	"#e2ad8e"
];
const GOLD = [
	"#8a5f24",
	"#c8963f",
	"#f0cd76"
];
const INK = "#2a1a1c";
function face(p, expr, skin, brow, lip, browThick = 1) {
	const up = expr === "surprise" ? -2 : expr === "smile" ? -1 : 0;
	for (let t = 0; t < browThick; t++) {
		p.line(40, 29 + up - t, 45, 28 + up - t, brow);
		p.line(51, 28 + up - t, 56, 29 + up - t, brow);
	}
	for (const x of [41, 52]) if (expr === "smile") {
		p.line(x, 34, x + 1, 33, INK);
		p.line(x + 2, 33, x + 3, 34, INK);
	} else {
		p.line(x, 32, x + 3, 32, INK);
		p.dot(x, 33, "#f4e9df");
		p.dot(x + 1, 33, INK);
		p.dot(x + 2, 33, INK);
		p.dot(x + 3, 33, "#f4e9df");
		p.dot(x + 1, 34, INK);
		p.dot(x + 2, 34, "#6b4a48");
		if (expr === "surprise") {
			p.dot(x + 1, 35, INK);
			p.dot(x + 2, 35, INK);
		}
	}
	p.line(49, 35, 49, 38, skin[0]);
	p.line(47, 39, 49, 39, skin[0]);
	p.dot(48, 35, skin[2]);
	p.dot(48, 36, skin[2]);
	p.dot(40, 38, "#d98a78");
	p.dot(41, 38, "#d98a78");
	p.dot(55, 38, "#d98a78");
	p.dot(56, 38, "#d98a78");
	if (expr === "surprise") p.shape(ellipse(48.5, 43.5, 2.2, 2.6), [
		"#4a1c20",
		"#5e252a",
		"#5e252a"
	], lip);
	else if (expr === "smile") {
		p.line(44, 42, 46, 44, lip);
		p.line(46, 44, 50, 44, lip);
		p.line(50, 44, 52, 42, lip);
		p.line(46, 43, 50, 43, "#f4e9df");
	} else {
		p.line(45, 43, 51, 43, lip);
		p.line(46, 44, 50, 44, skin[0]);
	}
}
const head = (p, skin) => {
	p.shape(poly(43, 40, 54, 40, 55, 55, 42, 55), [
		skin[0],
		skin[0],
		skin[1]
	]);
	p.shape(union(ellipse(48, 31, 12, 14), poly(37, 32, 60, 32, 55, 43, 50, 47, 46, 47, 41, 43)), skin);
};
const hands = (p, skin) => {
	for (const x of [39, 58]) {
		p.shape(ellipse(x, 101, 5, 4.5), skin);
		p.line(x - 2, 102, x - 2, 104, skin[0]);
		p.line(x + 1, 102, x + 1, 104, skin[0]);
	}
};
function yuno(p, e) {
	const HAIR = [
		"#17101c",
		"#2b2033",
		"#55415f"
	];
	const CLOAK = [
		"#2f1630",
		"#54294c",
		"#7c4670"
	];
	const COLLAR = [
		"#4a2546",
		"#78426a",
		"#a46691"
	];
	p.shape(poly(34, 22, 62, 22, 68, 50, 72, 82, 60, 78, 36, 78, 24, 82, 28, 50), HAIR);
	p.shape(poly(38, 52, 58, 52, 74, 62, 80, 86, 88, 128, 8, 128, 16, 86, 22, 62), CLOAK);
	p.line(48, 72, 44, 127, CLOAK[0]);
	p.line(30, 90, 24, 127, CLOAK[0]);
	p.line(66, 90, 74, 127, CLOAK[0]);
	p.line(31, 90, 25, 127, CLOAK[2]);
	head(p, SKIN);
	p.shape(poly(36, 46, 43, 55, 48, 62, 53, 55, 60, 46, 62, 60, 48, 72, 34, 60), COLLAR);
	p.shape(ellipse(48, 63, 3, 3), GOLD);
	p.shape(poly(35, 36, 35, 22, 40, 16, 50, 15, 47, 21, 42, 25, 39, 31, 38, 45, 35, 46), HAIR);
	p.shape(poly(49, 15, 57, 17, 61, 23, 61, 45, 58, 44, 57, 30, 53, 23), HAIR);
	p.shape(ellipse(48, 12, 8, 7), HAIR);
	p.line(38, 5, 60, 19, GOLD[1]);
	p.line(38, 6, 60, 20, GOLD[0]);
	p.shape(ellipse(38, 5, 2, 2), GOLD);
	face(p, e, SKIN, "#2b2033", "#9a3c4a");
	p.dot(36, 41, GOLD[2]);
	p.dot(36, 42, GOLD[1]);
	p.dot(60, 41, GOLD[2]);
	p.dot(60, 42, GOLD[1]);
	p.shape(poly(22, 64, 30, 70, 32, 88, 42, 96, 36, 106, 20, 96, 16, 80), COLLAR);
	p.shape(poly(74, 64, 66, 70, 64, 88, 54, 96, 60, 106, 76, 96, 80, 80), COLLAR);
	p.shape(union(ellipse(48, 99, 9, 8), poly(43, 88, 53, 88, 52, 96, 44, 96)), [
		"#8a7450",
		"#bda572",
		"#dcc795"
	]);
	p.line(43, 91, 53, 91, "#5e3a24");
	hands(p, SKIN);
}
function theo(p, e) {
	const HAIR = [
		"#4a2716",
		"#74431f",
		"#a4682f"
	];
	const COAT = [
		"#354425",
		"#566b37",
		"#7d934f"
	];
	const LEATHER = [
		"#4a2c18",
		"#744728",
		"#a06c40"
	];
	p.shape(ellipse(71, 84, 16, 22), LEATHER);
	p.shape(poly(38, 52, 58, 52, 72, 60, 76, 90, 78, 128, 18, 128, 20, 90, 24, 60), COAT);
	p.line(48, 68, 48, 127, COAT[0]);
	p.line(49, 68, 49, 127, COAT[2]);
	for (const y of [78, 90]) p.shape(ellipse(52, y, 1.8, 1.8), LEATHER);
	head(p, SKIN);
	p.shape(poly(40, 50, 48, 62, 56, 50, 62, 56, 52, 70, 48, 64, 44, 70, 34, 56), [
		"#b9a98a",
		"#e4d8bc",
		"#f7efdb"
	]);
	face(p, e, SKIN, "#5a3018", "#9a4844");
	for (const [x, y, r] of [
		[
			37,
			22,
			6
		],
		[
			41,
			16,
			7
		],
		[
			49,
			13,
			8
		],
		[
			57,
			17,
			7
		],
		[
			61,
			24,
			6
		],
		[
			35,
			29,
			4
		],
		[
			62,
			31,
			4
		],
		[
			45,
			20,
			5
		],
		[
			54,
			21,
			5
		]
	]) p.shape(ellipse(x, y, r, r), HAIR);
	p.shape(poly(56, 8, 63, 2, 72, 2, 69, 8, 61, 11), [
		"#4d6b2a",
		"#769b3e",
		"#a7c766"
	]);
	p.line(57, 9, 68, 4, "#4d6b2a");
	for (const cx of [43, 54]) {
		for (let a = 0; a < 48; a++) {
			const t = a / 48 * Math.PI * 2;
			p.dot(Math.round(cx - .5 + Math.cos(t) * 5), Math.round(33 + Math.sin(t) * 4.6), "#3a343c");
		}
		p.dot(cx - 3, 31, "#eaf6f8");
	}
	p.line(48, 32, 49, 32, "#3a343c");
	p.line(68, 60, 32, 108, LEATHER[0]);
	p.line(69, 60, 33, 108, LEATHER[1]);
	p.line(70, 60, 34, 108, LEATHER[2]);
	p.shape(poly(24, 61, 33, 66, 32, 88, 42, 98, 36, 107, 21, 96, 18, 78), COAT);
	p.shape(poly(72, 61, 63, 66, 64, 88, 55, 98, 61, 107, 75, 96, 78, 78), COAT);
	p.shape(poly(40, 84, 57, 84, 58, 106, 39, 106), [
		"#6f9a9a",
		"#a7cbc6",
		"#dcf0e8"
	]);
	p.shape(poly(42, 80, 55, 80, 55, 84, 42, 84), LEATHER);
	p.line(48, 104, 48, 91, "#3f6a2c");
	p.shape(ellipse(45, 93, 3.4, 2), [
		"#4d6b2a",
		"#769b3e",
		"#a7c766"
	]);
	p.shape(ellipse(52, 90, 3.4, 2), [
		"#4d6b2a",
		"#769b3e",
		"#a7c766"
	]);
	hands(p, SKIN);
}
function bald(p, e) {
	const GREY = [
		"#8d8a88",
		"#c3c0ba",
		"#ebe8df"
	];
	const COAT = [
		"#1b2a40",
		"#30486a",
		"#4e6d92"
	];
	const CAP = [
		"#27211f",
		"#453b36",
		"#675a50"
	];
	p.shape(poly(36, 52, 60, 52, 78, 60, 82, 90, 82, 128, 14, 128, 14, 90, 18, 60), COAT);
	head(p, SKIN_OLD);
	p.shape(poly(39, 52, 57, 52, 48, 88), [
		"#b9ac90",
		"#ddd2b8",
		"#f2ead6"
	]);
	p.shape(poly(40, 66, 48, 88, 56, 66, 58, 108, 38, 108), [
		"#4c2a22",
		"#754237",
		"#9c604f"
	]);
	p.line(39, 53, 47, 88, COAT[2]);
	p.line(57, 53, 49, 88, COAT[0]);
	for (let x = 40; x <= 66; x++) p.dot(x, Math.round(82 + 9 * Math.sin((x - 40) / 26 * Math.PI)), x % 2 ? GOLD[1] : GOLD[2]);
	p.shape(ellipse(68, 82, 4.5, 4.5), GOLD);
	p.shape(ellipse(68, 82, 2.5, 2.5), [
		"#d9ceb0",
		"#f3ecd8",
		"#fff"
	], GOLD[0]);
	p.line(68, 82, 68, 80, INK);
	p.shape(poly(34, 24, 39, 24, 39, 40, 36, 38), GREY);
	p.shape(poly(57, 24, 62, 24, 60, 38, 57, 40), GREY);
	face(p, e, SKIN_OLD, GREY[2], "#7a3b3b", 2);
	p.line(38, 36, 40, 38, SKIN_OLD[0]);
	p.line(58, 36, 56, 38, SKIN_OLD[0]);
	p.shape(poly(48, 39, 43, 39, 39, 43, 38, 47, 44, 44, 48, 42, 52, 44, 58, 47, 57, 43, 53, 39), GREY);
	p.shape(poly(34, 24, 36, 13, 44, 9, 56, 10, 62, 16, 62, 24), CAP);
	p.shape(poly(31, 22, 62, 22, 66, 26, 31, 26), CAP);
	for (let a = 0; a < 40; a++) {
		const t = a / 40 * Math.PI * 2;
		p.dot(Math.round(53.5 + Math.cos(t) * 4.6), Math.round(33 + Math.sin(t) * 4.4), GOLD[1]);
	}
	p.line(58, 35, 61, 48, GOLD[0]);
	p.line(61, 48, 58, 58, GOLD[0]);
	p.shape(poly(18, 60, 29, 66, 29, 88, 41, 97, 35, 107, 17, 97, 12, 80), COAT);
	p.shape(poly(78, 60, 67, 66, 67, 88, 56, 97, 62, 107, 79, 97, 84, 80), COAT);
	hands(p, SKIN_OLD);
}
const painters = {
	yuno,
	theo,
	bald
};
function drawGuest(id, expr) {
	const p = new Pixels(96, 128);
	painters[id](p, expr);
	return p.toCanvas();
}
function drawCat() {
	const p = new Pixels(48, 32);
	const FUR = [
		"#150e12",
		"#2b2026",
		"#58444a"
	];
	p.shape(union(ellipse(28, 24, 14, 8), poly(38, 22, 46, 24, 46, 30, 32, 31)), FUR);
	p.shape(union(ellipse(13, 18, 9, 8), poly(5, 16, 6, 5, 12, 11), poly(14, 11, 21, 5, 22, 17)), FUR);
	p.line(8, 18, 11, 18, "#e5b259");
	p.line(16, 18, 19, 18, "#e5b259");
	p.dot(13, 21, "#b0706a");
	return p.toCanvas();
}
export { drawCat, drawGuest };
