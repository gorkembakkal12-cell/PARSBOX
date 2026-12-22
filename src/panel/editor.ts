import type { Photo } from '../data/site-content';
import type { Field, Section } from './schema';

type Dict = Record<string, any>;
interface State { section: Section; version: number; data: Dict }

const state: State = JSON.parse(document.querySelector('#editor-state')!.textContent!);
const form = document.querySelector<HTMLFormElement>('[data-editor]')!;
const root = document.querySelector<HTMLElement>('[data-fields]')!;
const status = document.querySelector<HTMLElement>('[data-status]')!;
const saveButton = form.querySelector<HTMLButtonElement>('[type=submit]')!;
let dirty = false;
let uploads = 0;
let nextId = 0;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Dict = {}, ...children: (Node | string)[]) {
	const node = document.createElement(tag);
	for (const [key, value] of Object.entries(props)) key in node ? ((node as Dict)[key] = value) : node.setAttribute(key, value);
	node.append(...children);
	return node;
}

const button = (label: string, onclick: () => void, title = label, className = '') => el('button', { type: 'button', className, onclick, title, 'aria-label': title }, label);

function say(message: string, kind = '') {
	status.textContent = message;
	status.dataset.kind = kind;
}

function changed() {
	dirty = true;
	say('Kaydedilmemiş değişiklik var.');
}

function emptyValue(field: Field): unknown {
	switch (field.type) {
		case 'toggle': return true;
		case 'choice': return Object.keys(field.options)[0];
		case 'choices': case 'photos': case 'list': return [];
		case 'photo': return null;
		case 'group': return emptyRow(field.fields);
		default: return '';
	}
}
const emptyRow = (fields: Field[]): Dict => Object.fromEntries(fields.map((field) => [field.name, emptyValue(field)]));

/** Fotoğrafı tarayıcıda küçültür; telefonla çekilmiş büyük dosyalar da böylece yüklenebilir. */
async function resize(bitmap: ImageBitmap, maxSide: number) {
	const scale = Math.min(1, maxSide / bitmap.width, maxSide / bitmap.height);
	const canvas = el('canvas', { width: Math.round(bitmap.width * scale), height: Math.round(bitmap.height * scale) });
	const context = canvas.getContext('2d')!;
	context.imageSmoothingQuality = 'high';
	const encode = (type: string) => new Promise<Blob | null>((done) => canvas.toBlob(done, type, 0.86));
	context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
	let blob = await encode('image/webp');
	if (blob?.type !== 'image/webp') {
		// WebP üretemeyen tarayıcılar için JPEG; saydam alanlar siyah olmasın diye zemin beyaz.
		context.globalCompositeOperation = 'destination-over';
		context.fillStyle = '#fff';
		context.fillRect(0, 0, canvas.width, canvas.height);
		blob = await encode('image/jpeg');
	}
	if (!blob) throw new Error('Fotoğraf işlenemedi.');
	return { blob, width: canvas.width };
}

async function upload(file: File): Promise<Photo> {
	const bitmap = await createImageBitmap(file).catch(() => {
		throw new Error(`“${file.name}” açılamadı. JPG, PNG veya WebP dosyası seçin.`);
	});
	const [large, small] = [await resize(bitmap, 2000), await resize(bitmap, 800)];
	bitmap.close();
	const body = new FormData();
	body.set('buyuk', large.blob, 'buyuk');
	body.set('kucuk', small.blob, 'kucuk');
	const response = await fetch('/panel/api/foto/', { method: 'POST', body });
	const result = await response.json().catch(() => ({}));
	if (!response.ok) throw new Error(result.error ?? 'Fotoğraf yüklenemedi. Tekrar deneyin.');
	return { src: result.src, alt: '', width: large.width };
}

/** Dosya seçtirir ve yükler; yükleme bitene kadar kaydetme kapalıdır. */
function pickPhotos(multiple: boolean, onDone: (photos: Photo[]) => void) {
	const input = el('input', { type: 'file', accept: 'image/*', multiple });
	input.onchange = async () => {
		const files = [...(input.files ?? [])];
		if (files.length === 0) return;
		uploads++;
		saveButton.disabled = true;
		say(files.length > 1 ? `${files.length} fotoğraf yükleniyor…` : 'Fotoğraf yükleniyor…');
		const photos: Photo[] = [];
		let failure = '';
		for (const file of files) {
			try {
				photos.push(await upload(file));
			} catch (error) {
				failure = error instanceof TypeError ? 'Bağlantı kurulamadı. Tekrar deneyin.' : (error as Error).message;
			}
		}
		saveButton.disabled = --uploads > 0;
		if (photos.length > 0) {
			onDone(photos);
			changed();
		}
		if (failure) say(failure, 'error');
	};
	input.click();
}

function photoBox(photo: Photo, actions: HTMLElement[]) {
	const point = el('span', { className: 'focus-point' });
	const image = el('img', { src: photo.src.startsWith('/medya/') ? `${photo.src}?kucuk` : photo.src, alt: '' });
	const placePoint = () => {
		point.hidden = !photo.focus;
		if (photo.focus) {
			point.style.left = `${photo.focus.x * 100}%`;
			point.style.top = `${photo.focus.y * 100}%`;
		}
	};
	placePoint();
	const frame = el('button', { type: 'button', className: 'photo-frame', title: 'Kırpılınca görünür kalması gereken noktaya tıklayın' }, image, point);
	frame.onclick = (event) => {
		const box = image.getBoundingClientRect();
		// Klavyeyle basıldığında tıklama konumu yoktur; odak ortaya alınır.
		photo.focus = event.detail === 0
			? { x: 0.5, y: 0.5 }
			: { x: Math.round(((event.clientX - box.left) / box.width) * 100) / 100, y: Math.round(((event.clientY - box.top) / box.height) * 100) / 100 };
		placePoint();
		changed();
	};
	const alt = el('input', { value: photo.alt, placeholder: 'Örn. Kırmızı kutuda altın kolye' });
	alt.oninput = () => { photo.alt = alt.value; changed(); };
	return el('div', { className: 'photo' }, frame, el('div', { className: 'photo-side' },
		el('label', {}, 'Fotoğraf açıklaması', alt),
		el('p', { className: 'help' }, 'Google ve görme engelli ziyaretçiler için. Kırpmada öne çıkacak yeri seçmek için fotoğrafa tıklayın.'),
		el('div', { className: 'actions' }, ...actions),
	));
}

function move<T>(list: T[], from: number, to: number) {
	list.splice(to, 0, ...list.splice(from, 1));
}

function orderButtons(list: unknown[], index: number, redraw: () => void) {
	const swap = (to: number) => () => { move(list, index, to); changed(); redraw(); };
	const up = button('↑', swap(index - 1), 'Yukarı taşı');
	const down = button('↓', swap(index + 1), 'Aşağı taşı');
	up.disabled = index === 0;
	down.disabled = index === list.length - 1;
	return [up, down];
}

function renderField(field: Field, data: Dict, prefix: string): HTMLElement | undefined {
	if (field.type === 'slug') return undefined;
	const path = `${prefix}${field.name}`;
	const id = `f${nextId++}`;
	const help = field.help ? [el('p', { className: 'help' }, field.help)] : [];
	const wrap = (...children: (Node | string)[]) => el('div', { className: 'field', 'data-path': path }, ...children);
	const label = () => el('label', { htmlFor: id }, field.label);
	const heading = () => el('p', { className: 'label' }, field.label);

	switch (field.type) {
		case 'text':
		case 'link': {
			const input = field.type === 'text' && (field.rows ?? 1) > 1
				? el('textarea', { id, value: data[field.name] ?? '', rows: field.rows })
				: el('input', { id, value: data[field.name] ?? '' });
			input.oninput = () => { data[field.name] = input.value; changed(); };
			return wrap(label(), input, ...help);
		}
		case 'toggle': {
			const input = el('input', { id, type: 'checkbox', checked: data[field.name] !== false });
			input.onchange = () => { data[field.name] = input.checked; changed(); };
			return wrap(el('label', { className: 'check' }, input, field.label));
		}
		case 'choice': {
			const select = el('select', { id }, ...Object.entries(field.options).map(([value, text]) => el('option', { value }, text)));
			select.value = data[field.name];
			select.onchange = () => { data[field.name] = select.value; changed(); };
			return wrap(label(), select);
		}
		case 'choices': {
			const boxes = Object.entries(field.options).map(([value, text]) => {
				const input = el('input', { type: 'checkbox', checked: data[field.name].includes(value) });
				input.onchange = () => {
					data[field.name] = input.checked ? [...data[field.name], value] : data[field.name].filter((item: string) => item !== value);
					changed();
				};
				return el('label', { className: 'check' }, input, text);
			});
			return wrap(heading(), el('div', { className: 'checks' }, ...boxes));
		}
		case 'photo': {
			const holder = el('div');
			const choose = () => pickPhotos(false, ([photo]) => {
				data[field.name] = { ...photo, alt: data[field.name]?.alt ?? '' };
				draw();
			});
			const draw = () => {
				const photo: Photo | null = data[field.name];
				if (!photo) return holder.replaceChildren(button('Fotoğraf seç', choose));
				const actions = [button('Fotoğrafı değiştir', choose)];
				if (!field.required) actions.push(button('Kaldır', () => { data[field.name] = null; changed(); draw(); }));
				holder.replaceChildren(photoBox(photo, actions));
			};
			draw();
			return wrap(heading(), holder, ...help);
		}
		case 'photos': {
			const holder = el('div', { className: 'rows' });
			const draw = () => {
				const list: Photo[] = data[field.name];
				holder.replaceChildren(
					...list.map((photo, index) => photoBox(photo, [
						...orderButtons(list, index, draw),
						button('Kaldır', () => { list.splice(index, 1); changed(); draw(); }),
					])),
					button('+ Fotoğraf ekle', () => pickPhotos(true, (photos) => { list.push(...photos); draw(); })),
				);
			};
			draw();
			return wrap(heading(), ...help, holder);
		}
		case 'group': {
			data[field.name] ??= emptyRow(field.fields);
			return el('details', { className: 'card group', 'data-path': path }, el('summary', {}, field.label), ...renderFields(field.fields, data[field.name], `${path}.`));
		}
		case 'list': {
			const holder = el('div', { className: 'rows' });
			const fixed = field.min === field.max;
			const draw = (open = -1) => {
				const list: Dict[] = data[field.name];
				const rows = list.map((row, index) => {
					const name = el('span', {}, row.title || `${field.itemLabel} ${index + 1}`);
					const body = el('div', {}, ...renderFields(field.fields, row, `${path}.${index}.`));
					body.addEventListener('input', () => { name.textContent = row.title || `${field.itemLabel} ${index + 1}`; });
					const remove = button('Sil', () => {
						if (!confirm(`“${name.textContent}” silinsin mi? Silme, Kaydet’e basınca siteye yansır.`)) return;
						list.splice(index, 1);
						changed();
						draw();
					}, `${name.textContent} kaydını sil`, 'danger');
					remove.disabled = list.length <= (field.min ?? 0);
					return el('details', { className: 'row', open: index === open, 'data-path': `${path}.${index}` },
						el('summary', {}, name),
						body,
						el('div', { className: 'actions' }, ...orderButtons(list, index, () => draw()), ...(fixed ? [] : [remove])));
				});
				const add = button(`+ ${field.itemLabel} ekle`, () => {
					list.push(emptyRow(field.fields));
					changed();
					draw(list.length - 1);
				});
				add.disabled = list.length >= field.max;
				holder.replaceChildren(...rows, ...(fixed ? [] : [add]));
			};
			draw();
			return wrap(heading(), ...help, holder);
		}
	}
}

const renderFields = (fields: Field[], data: Dict, prefix = '') => fields.map((field) => renderField(field, data, prefix)).filter((node) => node !== undefined);

function showProblems(problems: { path: string; message: string }[]) {
	root.querySelectorAll('.problem').forEach((node) => node.remove());
	let first: Element | undefined;
	for (const { path, message } of problems) {
		const field = root.querySelector(`[data-path="${CSS.escape(path)}"]`);
		if (!field) continue;
		field.append(el('p', { className: 'problem' }, message));
		for (let parent = field.closest('details'); parent; parent = parent.parentElement?.closest('details') ?? null) parent.open = true;
		first ??= field;
	}
	first?.scrollIntoView({ block: 'center' });
}

form.addEventListener('submit', async (event) => {
	event.preventDefault();
	if (saveButton.disabled) return;
	saveButton.disabled = true;
	say('Kaydediliyor…');
	const sent = JSON.stringify(state.data);
	try {
		const response = await fetch('/panel/api/icerik/', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ type: state.section.type, version: state.version, data: state.data }),
		});
		const result = await response.json().catch(() => ({}));
		showProblems(result.problems ?? []);
		if (!response.ok) return say(result.error ?? 'Kaydedilemedi. Tekrar deneyin.', 'error');
		state.version = result.version;
		// Kayıt sürerken yazılanlar kaybolmasın: yalnızca başka değişiklik yoksa sunucudaki hali alınır.
		if (JSON.stringify(state.data) === sent) {
			dirty = false;
			copyProductSlugs(result.data);
			say('Kaydedildi. Değişiklikler sitede.', 'success');
		} else changed();
	} catch {
		say('Bağlantı kurulamadı. Yazdıklarınız burada duruyor, tekrar deneyin.', 'error');
	} finally {
		saveButton.disabled = uploads > 0;
	}
});

/** Yeni ürünün adresi sunucuda üretilir; sonraki kayıtta değişmemesi için geri alınır. */
function copyProductSlugs(saved: Dict) {
	if (state.section.type !== 'products') return;
	saved.items.forEach((item: Dict, index: number) => { state.data.items[index].slug = item.slug; });
}

window.addEventListener('beforeunload', (event) => {
	if (dirty || uploads > 0) event.preventDefault();
});

root.append(...renderFields(state.section.fields, state.data));
