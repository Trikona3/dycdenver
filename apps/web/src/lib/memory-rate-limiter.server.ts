/** Fixed windows without background timers, which cannot outlive a Workers request. */
export class RateLimiterRes {
	constructor(public remainingPoints: number, public msBeforeNext: number) {}
}

export class RateLimiterMemory {
	private readonly records = new Map<string, { count: number; expiresAt: number }>();
	private nextSweep = 0;

	constructor(private readonly options: { points: number; duration: number }) {}

	async consume(identifier: string): Promise<RateLimiterRes> {
		const now = Date.now();
		if (now >= this.nextSweep) {
			for (const [key, record] of this.records) {
				if (record.expiresAt <= now) this.records.delete(key);
			}
			this.nextSweep = now + 60_000;
		}
		let record = this.records.get(identifier);
		if (!record || record.expiresAt <= now) {
			record = { count: 0, expiresAt: now + this.options.duration * 1000 };
			this.records.set(identifier, record);
		}
		record.count += 1;
		const result = new RateLimiterRes(
			Math.max(0, this.options.points - record.count),
			record.expiresAt - now,
		);
		if (record.count > this.options.points) throw result;
		return result;
	}
}
