// Cold-witness addition to the fork: the verdict screen the NFC tap opens.
// It reads the signed statement from the link, checks the signature on the
// phone with WebCrypto, and shows the logger's verdict. Nothing is sent
// anywhere: the data is after '#', so it never reaches the web server.
// The checking code is the MIT verifier in cold-witness/verifier/ts.

import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { IonicModule } from '@ionic/angular';
import {
	FLAG_ARRIVED,
	FLAG_DROP,
	FLAG_FULL,
	FLAG_NO_VALUE,
	FLAG_TIME_BREAK,
	KIND_READOUT,
	LinkReport,
	fromHex,
	hex,
	verifyLink,
} from '@cold-witness/verify';
import { KNOWN_KEYS_STORAGE, TEST_KEY_ID } from './cw-link';

type Look = 'checking' | 'invalid' | 'error' | 'fail' | 'pass' | 'waiting' | 'idle';

interface Fact {
	label: string;
	value: string;
}

@Component({
	selector: 'app-cw-verdict',
	templateUrl: './verdict.page.html',
	styleUrls: ['./verdict.page.scss'],
	standalone: true,
	imports: [CommonModule, IonicModule],
})
export class VerdictPage implements OnInit, OnDestroy {
	look: Look = 'checking';
	headline = 'Checking…';
	explain = '';
	keyLine = '';
	keyNote = '';
	facts: Fact[] = [];
	flags: string[] = [];
	reasons: string[] = [];

	private onHash = (): void => {
		void this.check();
	};

	constructor(
		private cd: ChangeDetectorRef,
		private title: Title,
	) {}

	ngOnInit(): void {
		this.title.setTitle('Cold-witness verdict');
		window.addEventListener('hashchange', this.onHash);
		void this.check();
	}

	ngOnDestroy(): void {
		window.removeEventListener('hashchange', this.onHash);
	}

	openTerminal(): void {
		// Drop the fragment and reload, so the app starts as the terminal.
		location.href = document.baseURI.split('#')[0];
	}

	private knownKeys(): Uint8Array[] {
		try {
			const raw = localStorage.getItem(KNOWN_KEYS_STORAGE);
			const list = raw ? (JSON.parse(raw) as string[]) : [];
			return list.map((k) => fromHex(k));
		} catch {
			return [];
		}
	}

	async check(): Promise<void> {
		this.look = 'checking';
		this.headline = 'Checking…';
		this.explain = '';
		this.facts = [];
		this.flags = [];
		this.reasons = [];
		this.keyLine = '';
		this.keyNote = '';
		this.cd.detectChanges();

		let rep: LinkReport;
		try {
			rep = await verifyLink(location.hash, this.knownKeys());
		} catch (e) {
			this.look = 'error';
			this.headline = 'Cannot check';
			this.explain =
				'This browser cannot check signatures here. Open the link in Chrome or Safari over https.';
			this.reasons = [String((e as Error).message ?? e)];
			this.cd.detectChanges();
			return;
		}
		this.show(rep);
		this.cd.detectChanges();
	}

	private show(rep: LinkReport): void {
		const m = rep.statement;
		if (!rep.valid || m === null) {
			this.look = 'invalid';
			this.headline = 'Signature invalid';
			this.explain =
				'This link was changed, or was not made by a Cold-witness logger. Do not trust anything it says.';
			this.reasons = rep.reasons;
			return;
		}

		switch (m.verdict) {
			case 3:
				this.look = 'fail';
				this.headline = 'Fail';
				this.explain = 'A rule of this trip was broken, by the logger’s own count.';
				break;
			case 2:
				this.look = 'pass';
				this.headline = 'Pass so far';
				this.explain = 'No rule of this trip is broken, by the logger’s own count.';
				break;
			case 1:
				this.look = 'waiting';
				this.headline = 'Not armed yet';
				this.explain =
					'The trip is sealed, but the logger has not reached the temperature band yet, so nothing is judged.';
				break;
			default:
				this.look = 'idle';
				this.headline = 'Not sealed';
				this.explain = 'This logger has no trip running.';
				break;
		}

		const kid = hex(rep.key_id as Uint8Array);
		this.keyLine =
			'Signature checked on this phone. Key ID ' + kid.replace(/(.{4})(?!$)/g, '$1 ');
		if (kid === TEST_KEY_ID) {
			this.keyNote =
				'This is the public test key: anyone can sign with it. This is a test link, not a real logger.';
		} else if (rep.key_known) {
			this.keyNote = 'This phone knows this logger’s key.';
		} else {
			this.keyNote =
				'This phone has not seen this key before. Check that the key ID matches the label on the logger.';
		}

		if (m.verdict === 0) return;

		this.facts = [
			{ label: 'Shipment', value: m.shipment_id || '(none)' },
			{ label: 'Since sealing', value: duration(m.elapsed_s) },
			{ label: 'Time out of band', value: duration(m.out_s) },
			{ label: 'Longest excursion', value: duration(m.longest_s) },
			{ label: 'Lowest reading', value: m.t_min === 0x7fff ? 'none' : celsius(m.t_min) },
			{ label: 'Highest reading', value: m.t_max === -0x8000 ? 'none' : celsius(m.t_max) },
			{ label: 'Readings', value: String(m.readings) },
			{ label: 'Drops', value: String(m.drops) },
			{ label: 'Restarts', value: String(m.boots) },
			{ label: 'Taps', value: String(m.taps) },
			{ label: 'Records in the log', value: String(m.n) },
			{
				label: 'Statement made at',
				value: m.kind === KIND_READOUT ? 'a Bluetooth read-out' : 'this tap',
			},
		];
		if (m.flags & FLAG_ARRIVED) this.flags.push('The arrival time has been recorded.');
		if (m.flags & FLAG_DROP) this.flags.push('A drop was logged.');
		if (m.flags & FLAG_TIME_BREAK)
			this.flags.push('Power was lost on the way: part of the time is unknown.');
		if (m.flags & FLAG_NO_VALUE) this.flags.push('A reading had no value.');
		if (m.flags & FLAG_FULL) this.flags.push('The log is full.');
	}
}

function duration(s: number): string {
	if (s < 60) return `${s} s`;
	const min = Math.floor(s / 60);
	if (min < 60) return s % 60 ? `${min} min ${s % 60} s` : `${min} min`;
	const h = Math.floor(min / 60);
	if (h < 48) return `${h} h ${min % 60} min`;
	return `${Math.floor(h / 24)} days ${h % 24} h`;
}

function celsius(centi: number): string {
	return `${(centi / 100).toFixed(2)} °C`;
}
