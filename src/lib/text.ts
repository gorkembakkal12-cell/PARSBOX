/** Küçük harfe çevirir ve Türkçe harfleri sadeleştirir: "Yüzük Işığı" → "yuzuk isigi". */
export const toAscii = (text: string) =>
	text.toLocaleLowerCase('tr-TR').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
