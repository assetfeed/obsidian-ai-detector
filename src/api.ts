import { requestUrl } from 'obsidian';
import { Check, parseCheck } from './parse';
import { S } from './strings';

export const ENDPOINT = 'https://api.assetfeed.com/api/v1/ai-detector/checks';

export class DetectorError extends Error {}

const BY_STATUS: Record<number, string> = {
	401: S.err401,
	402: S.err402,
	429: S.err429,
	503: S.err503,
};

export async function requestCheck(text: string, apiKey: string): Promise<Check> {
	let res;
	try {
		res = await requestUrl({
			url: ENDPOINT,
			method: 'POST',
			contentType: 'application/json',
			headers: { Authorization: `Bearer ${apiKey}`, Accept: 'application/json' },
			body: JSON.stringify({ text }),
			throw: false,
		});
	} catch {
		throw new DetectorError(S.unreachable);
	}

	let body: unknown = null;
	try {
		body = res.json;
	} catch {
		body = null;
	}

	if (res.status >= 400) throw new DetectorError(BY_STATUS[res.status] ?? S.errOther);

	const check = parseCheck(body);
	if (!check) throw new DetectorError(S.errOther);
	if (check.status === 'too_short') throw new DetectorError(S.tooShort);
	if (check.status === 'unsupported_language') throw new DetectorError(S.unsupportedLanguage);
	if (check.status !== 'ok') throw new DetectorError(S.cannotScore);
	return check;
}
