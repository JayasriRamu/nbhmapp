<script lang="ts">
	import type {
		AttemptResult,
		ProofSubmission,
		ProofUploadResponse,
		PublicLevel4Proof
	} from '#lib/types';
	import Icon from './Icon.svelte';
	import MathMd from './MathMd.svelte';

	let {
		problemId,
		level,
		answered = false,
		onresult
	}: {
		problemId: string;
		level: PublicLevel4Proof;
		answered?: boolean;
		onresult: (result: AttemptResult) => void;
	} = $props();

	let file = $state<File | null>(null);
	let note = $state('');
	let uploading = $state(false);
	let checking = $state(false);
	let error = $state('');
	let proof = $state<ProofSubmission | null>(null);
	let review = $state<ProofUploadResponse['review'] | null>(null);
	let inputEl: HTMLInputElement | undefined = $state();

	function chooseFile(event: Event) {
		const target = event.currentTarget as HTMLInputElement;
		file = target.files?.[0] ?? null;
		error = '';
	}

	function resetUpload() {
		file = null;
		proof = null;
		review = null;
		note = '';
		error = '';
		if (inputEl) inputEl.value = '';
	}

	async function upload() {
		if (!file || uploading) return;
		uploading = true;
		error = '';
		try {
			const form = new FormData();
			form.append('problemId', problemId);
			form.append('level', String(level.level));
			form.append('note', note);
			form.append('file', file);
			const response = await fetch('/api/proofs', { method: 'POST', body: form });
			if (!response.ok) {
				const message = await response.text();
				throw new Error(message || 'That proof could not be kept just now.');
			}
			const payload = (await response.json()) as ProofUploadResponse;
			proof = payload.proof;
			review = payload.review;
		} catch (err) {
			error = (err as Error).message;
		} finally {
			uploading = false;
		}
	}

	async function markChecked() {
		if (!proof || checking || answered) return;
		checking = true;
		error = '';
		try {
			const response = await fetch(`/api/proofs/${proof.id}/check`, {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ selfCheck: true })
			});
			if (!response.ok) throw new Error('That self-check could not be recorded just now.');
			const payload = (await response.json()) as AttemptResult;
			onresult(payload);
		} catch (err) {
			error = (err as Error).message;
		} finally {
			checking = false;
		}
	}

	function sizeLabel(bytes: number): string {
		if (bytes < 1024) return `${bytes} B`;
		if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
		return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
	}
</script>

<section class="rounded-2xl border border-sand bg-paper/70 p-4 sm:p-5" aria-labelledby="proof-heading">
	<div class="flex flex-wrap items-center gap-2">
		<span class="inline-flex items-center justify-center rounded-full bg-amber-soft/60 px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.14em] text-amber-ink">
			Proof workspace
		</span>
		<span class="text-[0.62rem] uppercase tracking-[0.14em] text-ink-faint">
			Self-check · not machine verification
		</span>
	</div>
	<h2 id="proof-heading" class="mt-3 font-serif text-2xl text-ink">Show your work.</h2>
	<p class="mt-2 text-sm leading-relaxed text-ink-soft">
		Upload a PDF or a clear photograph of your written proof. You will see the reference solution
		and a short rubric, then mark whether your argument matches. The Lean core below is a formal
		check of a finite piece, not a check of handwriting.
	</p>

	{#if !proof}
		<form
			class="mt-4 grid gap-4"
			onsubmit={(event) => {
				event.preventDefault();
				upload();
			}}
		>
			<label class="grid gap-2 text-sm text-ink-soft">
				<span>Your proof</span>
				<input
					bind:this={inputEl}
					type="file"
					accept=".pdf,image/png,image/jpeg"
					onchange={chooseFile}
					disabled={uploading}
					class="min-h-11 w-full rounded-xl border border-sand bg-card px-3 py-2 text-sm text-ink file:mr-3 file:rounded-full file:border-0 file:bg-teal file:px-3 file:py-1.5 file:text-sm file:text-paper disabled:opacity-60"
				/>
				<span class="text-xs text-ink-faint">
					PDF, PNG, or JPEG · up to {Math.round(level.proof.max_bytes / (1024 * 1024))} MB
				</span>
			</label>

			<label class="grid gap-2 text-sm text-ink-soft">
				<span>Note for your future self <span class="text-ink-faint">(optional)</span></span>
				<textarea
					bind:value={note}
					rows="3"
					maxlength="4000"
					disabled={uploading}
					class="w-full rounded-xl border border-sand bg-card px-3 py-2 text-sm text-ink outline-none focus:border-teal disabled:opacity-60"
					placeholder="What is the one step you want to remember?"
				></textarea>
			</label>

			<div class="flex flex-wrap items-center gap-3">
				<button
					type="submit"
					disabled={!file || uploading}
					class="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-teal px-5 py-2 text-sm text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90 disabled:opacity-50"
				>
					<Icon name="upload" size={16} />
					{uploading ? 'Sending your proof…' : 'Upload proof'}
				</button>
				{#if file}
					<span class="text-xs text-ink-faint">{file.name} · {sizeLabel(file.size)}</span>
				{/if}
			</div>
		</form>
	{:else}
		<div class="mt-4 rounded-xl border border-teal/30 bg-teal-soft/20 p-3 text-sm text-ink-soft">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<span class="font-medium text-ink">Proof received.</span>
				<span class="text-xs text-ink-faint">{sizeLabel(proof.bytes)} · {proof.originalName}</span>
			</div>
			<p class="mt-1 text-xs text-ink-faint">
				SHA-256 {proof.sha256.slice(0, 12)}… · stored locally for this ladder.
			</p>
		</div>

		{#if review}
			<div class="mt-4 grid gap-4">
				<div class="rounded-xl border border-sand bg-card/70 p-4">
					<p class="text-[0.66rem] uppercase tracking-[0.16em] text-amber-ink">Self-check rubric</p>
					<div class="mt-2 text-sm leading-relaxed text-ink-soft">
						<MathMd source={review.rubric_md} />
					</div>
				</div>

				<details class="rounded-xl border border-sand bg-card/70 p-4">
					<summary class="cursor-pointer select-none text-sm text-ink">
						Open the reference solution
					</summary>
					<div class="mt-3 text-sm leading-relaxed text-ink-soft">
						<MathMd source={review.key_md} />
					</div>
				</details>

				{#if review.lean_theorem}
					<div class="rounded-xl border border-teal/30 bg-teal-soft/20 p-4">
						<p class="text-[0.66rem] uppercase tracking-[0.16em] text-teal">Lean-checked core</p>
						<div class="mt-2 text-sm leading-relaxed text-ink-soft">
							<MathMd source={review.lean_statement_md ?? review.lean_theorem} />
						</div>
						<p class="mt-2 text-xs text-ink-faint">
							The formal theorem is <code>{review.lean_theorem}</code>. The Lean check does not read
							your uploaded handwriting; it verifies a precise, machine-checkable statement.
						</p>
					</div>
				{/if}
			</div>
		{/if}

		<div class="mt-5 flex flex-wrap items-center gap-3">
			<button
				type="button"
				onclick={markChecked}
				disabled={checking || answered}
				class="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-teal px-5 py-2 text-sm text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90 disabled:opacity-60"
			>
				<Icon name="check" size={16} />
				{answered ? 'Self-check recorded' : checking ? 'Recording…' : 'I compared my proof'}
			</button>
			{#if !answered}
				<button
					type="button"
					onclick={resetUpload}
					disabled={checking}
					class="inline-flex min-h-11 items-center gap-2 text-sm text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink disabled:opacity-50"
				>
					Upload a different proof
				</button>
			{/if}
		</div>
		<p class="mt-2 text-xs leading-relaxed text-ink-faint">
			This is an honest self-check. A human review queue and a formal Lean upload check would be
			separate steps; neither is pretended here.
		</p>
	{/if}

	{#if error}
		<p class="mt-3 text-sm text-amber-ink">{error}</p>
	{/if}
</section>
