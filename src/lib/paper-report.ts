export type PaperReportItem = {
	number: number;
	topic: string;
	/** The question is finished: all ladder steps cleared, or fully correct in a test. */
	solved: boolean;
	/** At least one answer has been recorded for this question. */
	attempted: boolean;
};

export type PaperTopicStatus = 'complete' | 'in-progress' | 'not-attempted';

export type PaperTopicSummary = {
	/** The broad subject key, such as `linear-algebra` or `real-analysis`. */
	topic: string;
	total: number;
	solved: number;
	attempted: number;
	notAttempted: number;
	questionNumbers: number[];
	unattemptedNumbers: number[];
	questions: PaperReportItem[];
	status: PaperTopicStatus;
};

export type PaperReport = {
	total: number;
	solved: number;
	attempted: number;
	notAttempted: number;
	topics: PaperTopicSummary[];
};

/**
 * Group paper questions by their broad subject and count what is finished,
 * started, and untouched. A report of 40 full subtopics becomes 13 readable
 * subject rows; subtopics remain available on each row for detail.
 */
export function buildPaperReport(items: PaperReportItem[]): PaperReport {
	const grouped = new Map<string, PaperReportItem[]>();

	for (const item of items) {
		const subject = item.topic.split('/')[0] || item.topic;
		const entries = grouped.get(subject) ?? [];
		entries.push(item);
		grouped.set(subject, entries);
	}

	const topics: PaperTopicSummary[] = [...grouped.entries()].map(([topic, entries]) => {
		const solved = entries.filter((entry) => entry.solved).length;
		// A solved question was necessarily attempted, even if older progress
		// rows exist without a matching attempt record.
		const attempted = Math.max(solved, entries.filter((entry) => entry.attempted).length);
		const status: PaperTopicStatus =
			solved === entries.length ? 'complete' : attempted === 0 ? 'not-attempted' : 'in-progress';

		return {
			topic,
			total: entries.length,
			solved,
			attempted,
			notAttempted: entries.length - attempted,
			questionNumbers: entries.map((entry) => entry.number),
			unattemptedNumbers: entries
				.filter((entry) => !entry.solved && !entry.attempted)
				.map((entry) => entry.number),
			questions: entries,
			status
		};
	});

	return {
		total: items.length,
		solved: items.filter((item) => item.solved).length,
		attempted: items.filter((item) => item.solved || item.attempted).length,
		notAttempted: items.filter((item) => !item.solved && !item.attempted).length,
		topics
	};
}
