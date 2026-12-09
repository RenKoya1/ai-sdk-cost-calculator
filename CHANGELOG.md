# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Fixed

- Nano Banana 3 and Nano Banana 2.1 priced a 4K image at $0.113, Google's
  rounded figure. Both bill 3,780 image tokens at $30/1M, so a 4K image now
  costs $0.1134, matching the token-based rate the other sizes already use.

## [7.3.0] - 2026-12-09

Covers every change since 7.1.10; releases 7.1.11 through 7.2.0 shipped
without changelog entries.

### Fixed

- CommonJS support is back. 7.2.0 shipped ESM-only, so `require()` failed
  with `ERR_PACKAGE_PATH_NOT_EXPORTED`, and CommonJS TypeScript projects
  (`module: node16`) failed with TS1541 / TS1479. Every entry point
  (`.`, `/detect`, `/pricing`, `/pricing/*`) again ships an ESM build
  (`.js` + `.d.ts`) and a CommonJS build (`.cjs` + `.d.cts`), selected by
  the `import` / `require` export conditions.
- `detectRequestsFromResult` counted Google Search grounding once per prompt
  for Gemini 4 and Nano Banana models because only `gemini-3*` IDs were
  treated as per-query. Every Gemini 3-and-newer ID (`gemini-4-*`,
  `gemini-nano-banana-*`) now counts each search query, as the pricing page
  states. Gemini 2.5 / 2.0 / 1.5 stay per grounded prompt.

### Changed

- The package no longer depends on the Vercel AI SDK, not even as a peer.
  Its types are now its own and structural: `ModelLike` (a model id or any
  object with `modelId`), `TokenUsage` (every field optional) for usage
  inputs, `CompleteTokenUsage` for tracker totals, and a hand-written
  `ResultWithToolCalls`. AI SDK models, usage and results still assign
  without casts, and a type-level test checks this against `ai`, now only a
  devDependency. Without the AI SDK, `{ inputTokens, outputTokens }` mapped
  from any SDK or API response type-checks in `calculateCost`, `getCost` and
  `createTracker().add`, and the published declarations no longer import
  `ai`. The README documents usage with the OpenAI, Anthropic and Google SDKs.
- Gemini 4 Argon and Carbon intro pricing ended 2026-11-30; both now bill
  $4 / $20 with $0.20 cache read. Argon is deprecated and routes to Carbon at
  the same rates from 2026-12-15.
- `gemini-2.5-pro` and `gemini-2.5-flash` have routed to `gemini-3.8-flash`
  and `gemini-3.5-flash-lite` on the Developer API since 2026-12-01 and now
  carry those token rates: 2.5 Pro loses its >200K tier and drops to $0.75 /
  $3.75 (3.8 Flash intro rates, doubling 2027-01-01), and 2.5 Flash audio
  input drops from $1 to $0.30. Google has not published how grounding bills
  after the reroute, so both keep the 2.5 per-prompt $35 / $25 per 1k Search
  / Maps fees. Vertex AI still serves the real 2.5 models; use
  `customPricing` there.
- `gemini-omni-1.1-flash` has billed at Omni 1.2 rates since 2026-12-03:
  video output falls from $17.50 to $12 per 1M.
  Verified 2026-12-09 against the AI Studio pricing and deprecations pages.
- `grok-imagine-image-quality` and `grok-imagine-image-pro` retired on
  2026-11-02 and are served by `grok-imagine-image-2.0` at quality low: both
  now bill $0.04 (1K) / $0.05 (1.5K) / $0.06 (2K) plus $0.01 per input image,
  down from $0.05-$0.07 and $0.07. `grok-build-0.1` reached end of life on
  2026-11-19; it and the `grok-code-fast` aliases keep their rates for
  historical usage. Verified 2026-12-09 against the xAI release notes.
- GPT-5.6 Sol's promotional pricing ended 2026-11-30: `gpt-5.6-sol`,
  `gpt-5.6` and the Daybreak Blue aliases now bill $5 / $30, $0.50 cache
  read, $6.25 cache write, and >272K $10 / $45 / $1 / $12.50 (was $4 / $20).
- GPT-6 Rosalind (`gpt-6-rosalind`) has promotional pricing through at least
  2026-12-31: $10 / $50, $1 cache read, $12.50 cache write; >272K $20 / $75 /
  $2 / $25 (was $15 / $75). GPT-6 Cyber gains its published >272K cache
  write ($50) and the $10/1k web search fee now that its model page lists
  the tool.
- Notes only: `gpt-image-1.5`, `gpt-image-1-mini` and `chatgpt-image-latest`
  shut down 2026-12-01, and `gpt-5`, `gpt-5-mini`, `gpt-5-nano`,
  `gpt-5-pro`, `o3` and `o3-pro` shut down 2026-12-11, all with no reroute;
  `gpt-live-1` is deprecated (shutdown 2027-06-01). Entries are kept for
  historical usage. Verified 2026-12-09 against the OpenAI pricing, model
  and deprecations pages.
- Groq repriced GPT-OSS around 2026-12-01: `openai/gpt-oss-120b` now bills
  $0.33 / $0.71 with $0.17 cache read (was $0.15 / $0.60 / $0.075), and
  `openai/gpt-oss-20b` and `openai/gpt-oss-safeguard-20b` bill $0.17 / $0.36
  / $0.09 (was $0.075 / $0.30 / $0.0375). OpenRouter's
  `openai/gpt-oss-safeguard-20b` follows. Verified 2026-12-09 on the Groq
  model pages. These IDs are also OpenRouter slugs, and `calculateCost`
  resolves bare IDs to the OpenRouter entry, so read Groq rates with
  `getModelPricing("groq", id)` and pass them as `customPricing`.
- OpenRouter `google/gemini-4-carbon` and `-argon` doubled to $4 / $20, $0.20
  cache read, $0.375 cache write; `tencent/hy4-flash` moved to $0.07 /
  $0.281 / $0.003 (the launch listing was half that). `nex-agi/nex-n2.6` has
  left the API and is kept for historical usage.

### Added

- Time-of-use pricing. `ModelPricing` accepts an optional `schedule`
  (`windowsUtc` weekday/hour windows in UTC and an `outside.multiplier`), and
  `pricingAt(model, date, { excludedDates })` / `applyPricingSchedule()`
  resolve it to flat rates for `customPricing`. `calculateCost` still bills
  the listed (in-window) rates, so existing call sites are unchanged.
  DeepSeek's `deepseek-flash`, `deepseek-v4-pro`, `deepseek-v4-flash` and
  `deepseek-v4-flash-vision-exp` carry the peak schedule: 01:00-04:00 and
  06:00-10:00 UTC Monday to Friday at the listed rates, every other hour at
  half price. Chinese public holidays are off-peak in full; pass them as
  `excludedDates` because no holiday calendar is bundled. Rates and windows
  verified 2026-12-09 against the DeepSeek pricing page (issue #1).
- Meta Model API as a native provider (`meta`), verified 2026-12-09 against
  dev.meta.ai: Muse Wonder (`muse-wonder-1.0`, preview) at $4 / $20, $0.20
  cache read per 1M; Muse Spark `muse-spark-1.3` / `-1.2` / `-1.1` at $1.25 /
  $4.25, $0.15; Contributor mode (`muse-spark-1.3-contributor`,
  `muse-spark-1.2-contributor`) at $0.10 / $0.20, $0.002; Muse Ember 1.1
  (`muse-ember-1.1`, 2026-12-08) at $0.07 / $0.35, $0.002 with no length
  tier; Muse Ember 1.0 (`muse-ember-1.0`) at $0.10 / $0.50, $0.004, with
  requests over 200K input tokens (cached included) billed entirely at $0.30 /
  $1.50 / $0.012. Web search grounding is $2.50/1k for all three families.
  Muse Image (`muse-image-1.0`) is $0.01 per image and Muse Voice Transcribe
  (`muse-voice-transcribe-1.0`) $0.18 per hour. Ember 1.1 is free until
  2026-12-15 23:59 PT; its list price is encoded rather than $0, so pass
  zero `customPricing` for free-period requests. Only versioned IDs are
  registered because the API has no aliases. SAM 3.1 ($2.50/1k images,
  $0.20/1k video frames) is not priced.
- GLM-5.4 (`glm-5.4`, API ~2026-12-02) at GLM-5.3's $1.40 / $4.40 with
  $0.26 cache read, and Mistral-hosted `zai-glm-5-4` at $1.40 / $4.40 with
  $0.14 cache read. Qwen4 35B-A3B (`qwen4-35b-a3b`, 2026-12-04): $0.06 /
  $0.36, $0.003 cache hit and $0.075 5-minute cache creation, one tier across
  1M. Qwen `decision-model` (GA 2026-11-25, $0.042/1M input; the free
  preview goes offline 2026-12-14) and Qwen Audio 3.1 Live
  (`qwen-audio-3.1-live`, $0.000710 per session second; the 3-second minimum
  is not modeled). Perplexity contextual embeddings v2
  (`pplx-embed-v2-context-9b` $0.12 text / $0.42 image,
  `pplx-embed-v2-context-0.6b` $0.02 / $0.40) and Decisions API v1.3
  (`pplx-decider-v1.3` $0.02, `pplx-decider-flash-v1.3` $0.01 per 1M input,
  $0.001 per grounding search). Kimi K2.7 Code Highspeed
  (`kimi-k2.7-code-highspeed`, $1.90 / $8 / $0.38). Verified 2026-12-09.
- Notes only: Codestral 25.08 (`codestral-2508`, `codestral-latest`) is
  deprecated and retires 2026-12-31.
- OpenAI healthcare configurations (2026-11-24, Responses API only) at
  promotional base-model rates through at least 2026-12-31:
  `gpt-6.2-astra-healthcare` ($8 / $40, $0.40 / $10 cache),
  `gpt-6.2-sol-healthcare` ($2 / $10, $0.10 / $2.50), `gpt-6-astra-healthcare`
  ($10 / $50, $1 cache read) and `gpt-6.1-sol-healthcare` ($2 / $10, $0.10),
  all with the >272K whole-request tier. Their medical-index search has no
  published fee and is not priced. GPT-Live 1.1 (`gpt-live-1.1`) at $0.05 per
  active minute; the new $0.02/min WebRTC standby rate is not modeled.
  `gpt-5.5-cyber-preview`, the ID the pricing page uses, aliases
  `gpt-5.5-cyber`.
- Genie 4 (`genie-4`, GA 2026-11-19, Interactions API): $1.50 input, $9 text
  output and $17.50 video output (audio included) per 1M tokens, at 240
  tokens per frame (5,760 tokens/second, about $0.1008/s). Gemini 4 Live
  (`gemini-4-live`) and Gemini 4 Live Translate (`gemini-4-live-translate`),
  released 2026-12-02, at the Gemini 3.8 Live and 3.5 Live Translate rates.
  Nano Banana 3 (`gemini-nano-banana-3`, GA 2026-12-08): $1.50 / $7.50, $30
  per 1M image output, $0.0336 / $0.0504 / $0.113 / $0.3402 per 1K / 2K /
  4K / 8K image. Verified 2026-12-09.
- OpenRouter: `meta/muse-wonder`, `meta/muse-spark-1.3` / `-1.2` / `-1.1`,
  the `-contributor` slugs, `meta/muse-spark-open` and
  `meta/muse-glimmer-30b` (the Meta-hosted slugs keep the $2.50/1k web
  search fee); `google/gemini-nano-banana-3`, `z-ai/glm-5.4`,
  `qwen/qwen4-35b-a3b`, `minimax/minimax-m4`, `amazon/ergo-1.0`,
  `stepfun/step-5`, `xiaomi/mimo-v2.6-flash-mopd`, `inclusionai/ling-3.2-air`,
  `inclusionai/lingsante-3.1-air-vl`, `thinkingmachines/inkling-2-mini` and
  `mistralai/pixtral-large-2502`, from the OpenRouter models API on
  2026-12-09. `:free` / `:tee` / `:batch` variants, `~*-latest` aliases and
  slugs listed with an endpoint discount (Upstage Solar, Radixark Daisyrose)
  are not registered.
- Together: `elorian-labs/glimpse-1.0`, `thinkingmachines/Inkling-2-Small`,
  `Qwen/Qwen4-Max` ($1.50 / $4.50 / $0.075), `tencent/Hy4`,
  `deepseek-ai/DeepSeek-V4.1-Flash-1017-fast` and `stepfun-ai/Step-5`, plus
  a $0.02 cache read for Ripple 65B Preview. Fireworks: `qwen4-max`,
  `hy4-flash`, `inkling-2-mini`, `inkling-2-small`, `ultramarine-1-flash-us`
  and the input-only `rune` decision model. Verified 2026-12-09.
- Gemini 4 Neon (`gemini-4-neon`, GA 2026-11-18): $3 input / $15 output
  (incl. thinking), $0.15 cache read per 1M tokens across the 1M window, plus
  $14/1k Search and Maps grounding. Implicit caching only, so no storage
  rate; no scheduled price change. Verified 2026-11-19.
- GPT-6.2 Astra (`gpt-6.2-astra`): $8 / $40, $0.40 cache read / $10 cache
  write per 1M tokens; >272K input bills $16 / $60 / $0.80 / $20 on the full
  request. GPT-6.2 Sol (`gpt-6.2-sol`) keeps GPT-6.1 Sol's $2 / $10, $0.10 /
  $2.50 (>272K: $4 / $15 / $0.20 / $5). Both support the $10/1k Responses API
  web search. GPT-6.2 Astra for Law (`gpt-6.2-astra-law`) bills Astra's rates
  as promotional pricing through at least 2026-12-31; web search is not
  priced. Cache writes use the 30-minute TTL rate. Verified 2026-11-19.
- Qwen4 Max (`qwen4-max`): $1.50 input / $4.50 output per 1M tokens at the
  International (Singapore) list price, one tier across the 1M context for
  thinking and non-thinking modes; $0.075 cache hit and $1.875 cache creation
  (5-minute). Global endpoints bill $1.413 / $4.24. Verified 2026-11-19.
- OpenRouter: `google/gemini-4-neon`, `openai/gpt-6.2-astra` / `-astra-pro`
  and `openai/gpt-6.2-sol` / `-sol-pro` (including the >=272K long-context
  tier), `qwen/qwen4-max` ($1.425 / $4.275), `tencent/hy4-flash`,
  `baidu/ernie-light-dt-1.0-intl` and `nex-agi/nex-n2.6`, plus the
  previously missing `google/gemini-4-argon`, `-carbon` and `-hydrogen`
  slugs, using rates from the OpenRouter models API on 2026-11-19.
- Gemini 4 Carbon (`gemini-4-carbon`, GA 2026-11-10): $2 input / $10 output
  (incl. thinking), $0.10 cache read per 1M tokens, plus $14/1k Search and
  Maps grounding. Intro pricing ends 2026-11-30; every rate doubles on
  2026-12-01, as with Argon. Gemini 4 Hydrogen (`gemini-4-hydrogen`, GA
  2026-11-12): $1.50 / $7.50, $0.075 cache read, same grounding; no
  scheduled change. Both use implicit caching only, so no storage rate.
- Gemini Decision 1 (`gemini-decision-1`, Decisions API): $0.10/1M input for
  every modality, zero output tokens, no caching or batch.
- `gemini-2.5-flash-preview-tts` and `gemini-2.5-pro-preview-tts` (plus
  `-batch` keys), the API IDs on the pricing page, at the existing 2.5 TTS
  rates. Previously these IDs had no pricing.
- Notes only: `gemini-2.5-pro` and `gemini-2.5-flash` route to
  `gemini-3.8-flash` and `gemini-3.5-flash-lite` on 2026-12-01 and keep their
  rates until then; `gemini-2.5-flash-image` shuts down 2027-03-15. Lyria 3.5
  ($0.08/song) is still outside the per-token model and is not priced.
- OpenRouter: `anthropic/claude-fable-5.2`, `openai/gpt-6.1-terra` and
  `openai/gpt-6.1-terra-pro` (including the >=272K long-context tier),
  `moonshotai/kimi-k3.1-pro`, `google/gemini-omni-1.1-flash` /
  `-1.2-flash`, `meta/muse-ember` and `z-ai/glm-5.3-flashx-legal`, using
  rates from the OpenRouter models API on 2026-11-10.
- Serverless host rates verified 2026-11-10: Kimi K3.1 Pro ($2 / $10, $0.20
  cache read) and Meta Muse Spark Open ($1.25 / $4.25, $0.15) on Together and
  Fireworks; on Together, GLM-5.2, Muse Glimmer 30B, MiniMax M3.1 Flash,
  Qwen3.7 Max / Plus, Qwen3.6 Plus, Qwen3.8 Flash, Qwen3.5 9B, Nemotron 3.5
  Super VL, Ripple 65B Preview and Beam 1.0 501B-A23B; on Fireworks, Ember-1
  and Nemotron 3.5 Lightning 30B-A3B; Groq Llama Prompt Guard 2 22M / 86M.
- GLM-5.3-FlashX-Legal (`glm-5.3-flashx-legal`) at the FlashX rates: $0.37 /
  $1.25, $0.075 cache read. Qwen3.6 Plus (`qwen3.6-plus`, $0.50 / $3; >256K
  input $2 / $6) and Qwen3.6 Flash (`qwen3.6-flash`, $0.25 / $1.50; >256K
  input $1 / $4) at International list prices; cache rates are unpublished.
  DeepSeek, GLM and Qwen re-verified 2026-11-10; `deepseek-flash` now serves
  V4.1-Flash-1017 at unchanged rates.
- Mistral Voxtral 3 (Public Preview): `voxtral-mini-tts-3-0` at $13/1M
  characters, `voxtral-mini-transcribe-3-0` at $0.0035/minute,
  `voxtral-small-transcribe-3-0` at $0.004/minute and
  `voxtral-mini-transcribe-realtime-3-0` at $0.008/minute. Mistral-hosted
  DeepSeek V4.1 Flash 1017 (`deepseek-v4-flash-1017`,
  `deepseek-v4-1-flash-1017`) at $0.30 / $1.20 ($0.007 cache read).
- Gemini Omni 1.2 Flash (`gemini-omni-1.2-flash`, GA 2026-11-05): $1.50
  input, $9 text output (incl. thinking) and $12 video output per 1M tokens,
  about $0.0695 per generated 720p second (5,792 tokens/second). Omni 1.1
  Flash keeps its rates until requests auto-route to 1.2 on 2026-12-03.
- Gated OpenAI specialist models: GPT-6 Cyber (`gpt-6-cyber`, $20 / $100,
  $2 cache read / $25 cache write; >272K input bills $40 / $150 / $4) and
  GPT-6 Rosalind (`gpt-6-rosalind`, $15 / $75, $1.50 / $18.75; >272K input
  bills $30 / $112.50 / $3 / $37.50). Cache writes use the 30-minute TTL rate.
  GPT-6 Astra for Law (`gpt-6-astra-law`) bills its promotional $10 / $50
  ($1 cache read) through at least 2026-12-31. Verified 2026-11-10.
- GPT Image 2.6 Sunburst / Flare (`gpt-image-2.6-sunburst`,
  `gpt-image-2.6-flare`) at the GPT Image 2.5 token rates: $5 text input
  ($1.25 cached), $8 image input ($2 cached), $30 image output per 1M tokens.
- Claude Fable 5.2 (`claude-fable-5-2`) and Claude Mythos 5.2
  (`claude-mythos-5-2`): $8 input / $40 output, $0.20 cache read / $10 cache
  write (5m TTL) per 1M tokens, standard pricing across the 1M window, plus
  $10/1k web searches. Fast mode ($16 / $80) is a request parameter and is not
  modeled. Previously the IDs fell back to Claude Fable 5 / Mythos 5 rates.
- Gemini 4 Argon (`gemini-4-argon`): $2 input / $10 output (incl. thinking),
  $0.10 cache read per 1M tokens across the full 1M window, plus $14/1k Search
  and Maps grounding. Intro pricing ends 2026-11-30; every rate doubles on
  2026-12-01. Implicit caching only, so there is no storage rate.
- Nano Banana 2.1 (`gemini-nano-banana-2.1`): $1.50 input, $7.50 text output,
  $30/1M image tokens ($0.0336 / $0.0504 / $0.113 per 1K / 2K / 4K image),
  plus $14/1k search grounding.
- Grok Voice 3.0 (`grok-voice-3.0`) and the deprecated `grok-voice-2.0` at
  the unchanged $0.08/minute audio and $0.004/text-message rates;
  `grok-voice-latest` now routes to 3.0. Grok TTS (`grok-tts`) at $15/1M
  characters, and Grok Imagine Video 1.5 Lite at its $0.02/second 480p rate.
- Kimi K3.1 Pro (`kimi-k3.1-pro`): $2 input / $10 output, $0.20 cache read,
  $2 cache write (5m TTL); Pro Highspeed (`kimi-k3.1-pro-highspeed`) is $4 /
  $20 / $0.20 / $4. Kimi K3 now bills cache writes separately at $3 (5m TTL);
  the 1h TTL (2x input) needs `customPricing`.
- Mistral Large 4 (`mistral-large-4`, `mistral-large-4-0`): $1.36 input /
  $4.18 output, $0.14 cache read; `mistral-large-latest` still points to
  Large 3. Mistral-hosted GLM 5.3 Flash (`zai-glm-5-3-flash`) at $0.15 / $0.50
  ($0.03 cache read), and the official `mistral-medium-3-5` name.
- Serverless host rates verified 2026-10-28: Kimi K3 ($3 / $15, $0.30 cache
  read) on Fireworks and Together; DeepSeek V4.1 Flash (+ `-1017`), GLM-5.3 and
  GLM-5.3 Flash on both; DeepSeek V4 Pro 0813 on Together; Qwen3.8 Max and
  MiniMax M3 on Fireworks; Qwen3.8 27B on Groq ($0.80 / $4) and Cerebras
  ($0.99 / $1.49); Groq GPT-OSS Safeguard 20B. Fireworks GPT-OSS 120B gains
  its $0.015 cached-input rate.
- GPT-6.1 Terra (`gpt-6.1-terra`): $1 input / $5 output, $0.05 cache read /
  $1.25 cache write per 1M tokens; >272K input bills $2 / $7.50 ($0.10 / $2.50
  cache), plus $10/1k web searches. Verified 2026-10-28.
- Trusted-access OpenAI models: GPT-5.5 Cyber (`gpt-5.5-cyber`, $12.50 / $75,
  $1.25 cache read) and GPT-Rosalind Research / Discovery
  (`gpt-rosalind-research`, `gpt-rosalind-discovery`, $5 / $25, $0.50 cache
  read). OpenAI publishes no cache-write or long-context rates for them.
- Claude Haiku 5.5 (`claude-haiku-5-5`): $0.10 input / $0.50 output, $0.01
  cache read / $0.125 cache write per 1M tokens; prompts over 100K tokens bill
  $0.50 / $2.50 ($0.05 / $0.625 cache), plus $10/1k web searches. Verified
  2026-10-08.
- GPT-6.1 Sol (`gpt-6.1-sol`): $2 input / $10 output, $0.10 cache read /
  $2.50 cache write per 1M tokens; >272K input bills $4 / $15 ($0.20 / $5
  cache), plus $10/1k web searches. Verified 2026-10-01.
- Claude Sonnet 5.5 (`claude-sonnet-5-5`): $2 input / $10 output, $0.20 cache
  read / $2.50 cache write, with standard pricing across the 1M context window
  and $10/1k web searches. Claude Opus 5.5 rates reverified alongside it.
- Gemini 3.8 Flash TTS / Flash-Lite TTS, including batch entries and audio
  output rates usable by `calculateSpeechCost`. Introductory pricing through
  2026-12-31 includes cache reads and storage; published rates double in 2027.
- Qwen3.8 2.4T-A95B / 27B, Omni Flash / Realtime, Qwen Audio 3.1 Realtime Plus
  and token-billed ASR Flash / Filetrans / Message / Streaming, plus the free
  `decision-model-preview`. Rates use the International/Singapore endpoint.
  27B defaults to explicit caching; 2.4T cache reads need `customPricing` for
  exact billing because those rates are only published in the console.
- Claude Opus 5.5 (`claude-opus-5-5`): $4 input / $20 output, $5 cache write
  and the 0.05x cache-hit rate ($0.20/1M). Previously the ID fell back to
  Claude Opus 5 rates through suffix normalization.
- GPT-6 Sol (`gpt-6-sol`): $2 input / $10 output, $0.20 cache read / $2.50
  cache write per 1M tokens; >272K input bills $4 / $15 ($0.40 / $5 cache).
- GPT-6 Luna (`gpt-6-luna`): $0.10 input / $0.50 output, $0.01 cache read /
  $0.125 cache write per 1M tokens; >272K input bills $0.20 / $0.75
  ($0.02 / $0.25 cache). Both include the $10/1k web-search fee.
- GPT-Live 1 session billing through `sessionDurationSeconds` / `sessionCost`,
  with per-second proration and tracker support. Delegated backend costs remain
  separate. Grok Voice Think Fast 2.0 uses audio duration and billable text events.
- Gemini 3.5 Transcribe / Transcribe Live and Gemini Omni 1.1 Flash; actual
  mixed video/text output billing via `videoOutputTokens`.
- Grok Imagine Image 2.0 with quality/resolution rates and `imageInputs`
  reference-image billing. Grok Voice Transcribe 1.0 / 2.0 supports REST and
  streaming rates through the transcription helper's `mode` option.
- GLM-5.3-FlashX, Mistral-hosted `zai-glm-5-3`, Leanstral 1.5, and the official
  `qwen3.8-max-0902` snapshot.
- Grok 4.7 with $2/$6 input/output, $0.50 cached input per 1M tokens,
  inclusive 200K long-context pricing, reasoning, and server-side tool fees.
- `xSearchPosts` / `xSearchUserProfiles` billing at $5/$10 per 1,000 fetched
  items, following xAI's 2026-09-21 pricing change. These override legacy
  per-call estimates; Grok 4.7 requires fetched counts for reported X searches.
- DeepSeek V4.1 Flash on the `deepseek-flash` route (`deepseek-flash`,
  `deepseek-v4.1-flash`, plus the still-accepted legacy `deepseek-v4-flash` and
  `deepseek-v4-flash-vision-exp` names).
- Claude Fable 5.1 and Mythos 5.1 (`claude-fable-5-1` / `claude-mythos-5-1`):
  $10 input / $50 output, $12.50 cache write, and the 0.025x cache-hit rate
  ($0.25/1M) that these two models use instead of the usual 0.1x.
- Gemini 3.8 Live and 3.8 Live Extended Thinking (`gemini-3.8-live`,
  `gemini-3.8-live-extended-thinking`) at Live API rates: $0.75 text / $3 audio
  / $1 image-video input, $4.50 text / $12 audio output, per-minute
  equivalents, and $14/1k grounding.
- Qwen3.8 Max ($2/$6, $0.20 cache read, $2.50 cache write) and Qwen3.8 Flash
  ($0.15/$0.47, $0.015 cache read).
- GLM-5.3 ($1.4/$4.4), GLM-5.3-Flash ($0.15/$0.50) and GLM-OCR ($0.03/$0.03).
- GPT Image 2.5 Sunburst and Flare (`gpt-image-2.5-sunburst` /
  `gpt-image-2.5-flare`), priced from actual output usage at $30/1M image tokens.
  Text input is $5/1M ($1.25 cached); image input is $8/1M ($2 cached).
- `imageOutputTokens` to replace image-count estimates with actual consumption,
  and `imageCacheReadTokens` to price cached image input separately from cached
  text. Earlier GPT Image models retain their existing per-image estimates.
- GPT-6 Astra (`gpt-6-astra`) standard pricing: $10 input / $50 output,
  $1 cache read / $12.50 cache write per 1M tokens, with the published
  >272K input long-context rates and $10/1k web-search fee.
- Official `gpt-daybreak-blue-latest` and `gpt-daybreak-red-latest` aliases;
  existing unprefixed aliases remain supported.

### Changed

- Mistral Large 4 (`mistral-large-4`, `mistral-large-4-0`) drops from $1.36 /
  $4.18 ($0.14 cache read) to $0.70 / $2.10 ($0.07) per 1M tokens, per the
  pricing page on 2026-11-10. `mistral-large-latest` stays on Large 3, which
  is deprecated as of 2026-10-31 and retires 2027-04-30.
- `mistral-medium-3` is now an official alias of Medium 3.5 and bills $1.50 /
  $7.50 ($0.15 cache read) instead of the retired Medium 3 rates.
- `deepseek-v4-pro` bills DeepSeek-V4-Pro-0813 rates again ($1.32 input /
  $3.96 output, $0.044 cache hit at peak). The pricing page and changelog keep
  V4 Pro on this route, superseding the Flash redirect described below.
- Claude Sonnet 5.5 cache reads drop from $0.20 to $0.10 per 1M tokens (0.05x
  base input), following Anthropic's 2026-10-07 price cut. Cache writes and
  other rates are unchanged.
- `deepseek-v4-pro` now uses V4.1 Flash rates, matching its API redirect since
  2026-09-14. Gemini Omni duration estimates use the documented 5,792 video
  tokens/second ($0.10136/second) rather than rounding the rate to $0.10.
- DeepSeek V4 rates updated for the price increase the docs had warned about.
  Flash goes $0.14/$0.28 to $0.30/$1.20 (cache hit $0.006) and V4 Pro
  $0.435/$0.87 to $1.32/$3.96 (cache hit $0.044). Stored rates are peak-hour
  prices (01:00-04:00 and 06:00-10:00 UTC Mon-Fri); off-peak traffic bills at
  half these numbers.

### Fixed

- `gpt-6-astra-law` bills its newly published long-context rates ($20 / $75,
  $2 cache read) for >272K input instead of short-context rates. The row
  gives no threshold, so GPT-6 Astra's 272K rule is used.
- `qwen-max` bills the International list price of $1.60 / $6.40 ($0.32
  implicit cache read) instead of an old discounted $1.04 / $4.16.
- Sonar Deep Research reasoning tokens bill at $3/1M instead of the $8 output
  rate.
- Gemini 3.6 Flash and Robotics ER 2 (incl. streaming) now use Google's
  introductory rates through 2026-12-31: 3.6 Flash $0.75 / $3.75 ($0.075 cache
  read, $0.50 storage) and Robotics ER 2 $1 / $5 ($0.10 cache read, $0.50
  storage). They previously billed the 2027 standard rates.
- Replaced Grok Voice placeholder token rates with official audio-minute and
  text-message rates, including the `grok-voice-latest` alias.
- xAI's published 200K long-context tiers now apply at exactly 200,000 tokens;
  other providers retain their existing exclusive threshold behavior.
- Forward all billing modifiers through `getCost`, `withCost`,
  `createCostAwareAI`, and `createTracker`, including previously dropped image
  input tokens. Image output is charged once when counts and tokens coexist.
- Clamp negative modality token counts before splitting input/output pools.

## [7.1.10] - 2026-09-03

### Added

- Gemini 3.8 Flash (`gemini-3.8-flash`) rates. Introductory pricing through
  2026-12-31 ($0.75 input / $3.75 output incl. thinking, $0.075 cache read,
  $0.50 cache storage per 1M tokens/hour); standard rates double on 2027-01-01.
  Google Search and Maps grounding at $14/1k after the shared Gemini 3.x free
  tier.

## [7.1.9] - 2026-08-27

### Added

- Native web-search request pricing for supported OpenAI GPT/o-series and
  Anthropic Claude models. Detected GPT-5.6 Luna and Claude Haiku 4.5 searches
  now cost $0.010 each instead of $0.
- Current OpenAI aliases `gpt-5.6`, `daybreak-blue-latest`, and
  `daybreak-red-latest`.
- Google Search pricing for all Gemini Robotics ER entries, and an explicit
  zero-cost Browser Search rate for Groq GPT-OSS 20B/120B during beta.

### Fixed

- Prevented AI SDK v7 results from double-counting native tool calls. Top-level
  `toolCalls` already aggregates `steps[*].toolCalls`, so detection now reads
  the per-step representation once and only falls back to top-level calls when
  steps are unavailable.
- Updated GPT-5.6 Sol to the current $4/$20 standard token rates and added the
  published $10/1k native web-search fee across the GPT-5.6 family.
- Preserved the $25/1k rate for legacy non-reasoning OpenAI search-preview
  models, and limited fixed 8,000 search-content-token billing to
  GPT-4o-mini/GPT-4.1-mini as documented.
- Corrected xAI `file_search` billing from $5 to the Collections Search rate of
  $2.50 per 1,000 calls across all 26 server-side-search model entries.

## [7.1.0] - 2026-07-04

### Added

- Embedding cost support for AI SDK 7 `embed()` / `embedMany()`:
  `calculateEmbeddingCost()`, `getEmbeddingCost()`, and
  `createEmbeddingCostTracker()`. These map `EmbeddingModelUsage` (`{ tokens }`)
  onto the calculator and bill input-only.
- Embedding model pricing: OpenAI `text-embedding-3-small` / `-3-large` /
  `-ada-002`, Cohere `embed-v4.0` / `embed-english-v3.0` /
  `embed-multilingual-v3.0`, Mistral `mistral-embed` / `codestral-embed`.
- Anthropic `claude-mythos-5` (Project Glasswing; same pricing as Fable 5).
  Verified OpenAI / Anthropic / Google flagship pricing against current
  official docs — no discrepancies found.
- Speech (`generateSpeech` / TTS) and transcription (`transcribe` / STT) cost
  support: `calculateSpeechCost()`, `calculateTranscriptionCost()`, and their
  trackers. These result types carry no `usage`, so cost is derived from input
  characters/tokens (speech) or `durationInSeconds`/tokens (transcription).
- New pricing fields `speechPer1MCharacters` and `transcriptionPerMinute`, plus
  models: OpenAI `tts-1` / `tts-1-hd` / `gpt-4o-mini-tts` / `whisper-1` /
  `gpt-4o-transcribe` / `gpt-4o-mini-transcribe`, Groq `whisper-large-v3` /
  `whisper-large-v3-turbo`. New `CostBreakdown` fields `speechCost` /
  `transcriptionCost`.
- Video generation (`experimental_generateVideo`) cost support:
  `calculateVideoCost()` + `createVideoCostTracker()`, billed per second or per
  video (the result carries no `usage`). New pricing fields
  `videoGenerationPerSecond` / `videoGenerationPerVideo`, `CostBreakdown` field
  `videoGenerationCost`, and Google Veo 2/3/3.1 models.

### Fixed

- Embedding pricing entries (e.g. `gemini-embedding-2`, `pplx-embed-*`) were
  unreachable: passing an embedding `usage` (`{ tokens }`, no `inputTokens`) to
  `calculateCost` silently produced `$0`. `calculateEmbeddingCost` now prices
  them correctly.

## [7.0.0] - 2026-06-29

### Changed

- Align the package major version with the targeted AI SDK generation: `7.x`
  tracks AI SDK 7. The version number now signals which AI SDK major this
  package is developed and tested against.
- Develop and test against `ai@^7.0.0`.

### Fixed

- AI SDK 7 removed the deprecated top-level `cachedInputTokens` and
  `reasoningTokens` fields from `LanguageModelUsage`. Token detail extraction
  now reads those legacy fields defensively, preserving runtime compatibility
  with both AI SDK 6 and 7 usage objects.

### Compatibility

- `peerDependencies.ai` remains `>=6.0.0`; this package works with AI SDK 6
  and 7 usage objects. ESM and CommonJS builds are unchanged.

## [0.1.0] - 2026-01-17

### Added

- Initial release
- Support for 5 providers: OpenAI, Anthropic, Google, xAI (Grok), DeepSeek
- 85+ model pricing configurations
- `calculateCost()` function for single request cost calculation
- `createCostTracker()` for tracking cumulative costs across multiple requests
- `calculateStreamCost()` for streaming response cost calculation
- `formatCost()` and `formatCostBreakdown()` formatting utilities
- Long context pricing support with automatic tier detection
- Prompt caching support (cache read/write pricing)
- Reasoning token pricing for o1/o3/R1 models
- Full TypeScript type definitions
- ESM and CommonJS builds

### Providers & Models

#### OpenAI (23 models)
- GPT-4o, GPT-4o-mini (with dated variants)
- GPT-4.1, GPT-4.1-mini, GPT-4.1-nano
- GPT-4 Turbo, GPT-4, GPT-4-32k
- GPT-3.5 Turbo
- o1, o1-mini, o1-pro, o1-preview
- o3, o3-mini, o3-pro
- o4-mini

#### Anthropic (23 models)
- Claude Opus 4.5, Sonnet 4.5, Haiku 4.5
- Claude Opus 4.1, Sonnet 4, Opus 4
- Claude 3.5 Sonnet, 3.5 Haiku
- Claude 3 Opus, 3 Sonnet, 3 Haiku
- All models include dated and date-less variants

#### Google Gemini (17 models)
- Gemini 3 Pro, 3 Flash (preview and stable)
- Gemini 2.5 Pro, 2.5 Flash, 2.5 Flash-Lite
- Gemini 2.0 Flash, 2.0 Flash-Lite, 2.0 Flash-Exp
- Gemini 1.5 Pro, 1.5 Flash, 1.5 Flash-8B

#### xAI Grok (12 models)
- Grok 4, Grok 4-0709
- Grok 4 Fast (reasoning/non-reasoning)
- Grok 4.1 Fast (reasoning/non-reasoning)
- Grok Code Fast
- Grok 3, Grok 3-mini
- Grok 2, Grok 2 Vision
- Grok Beta (legacy)

#### DeepSeek (10 models)
- DeepSeek Chat (deepseek-chat, deepseek-v3, deepseek-v3.2, deepseek-v3.2-exp)
- DeepSeek Reasoner (deepseek-reasoner, deepseek-r1, deepseek-r1-0528)
- DeepSeek R1 Distill (llama-70b, qwen-32b)
- DeepSeek Coder
