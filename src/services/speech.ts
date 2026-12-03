import type { SpeechAccent } from '../types/curriculum';

export interface SpeakOptions {
  rate?: number;
  accent?: SpeechAccent;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (reason: string) => void;
}

export interface RecognitionResult {
  transcript: string;
  confidence: number;
  accuracy: number;
  matchedWords: Array<{ word: string; matched: boolean }>;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
  length: number;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

export function isTtsSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.speechSynthesis !== 'undefined' &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

function selectEnglishVoice(accent: SpeechAccent): SpeechSynthesisVoice | null {
  if (!isTtsSupported()) return null;
  const all = window.speechSynthesis.getVoices() || [];
  if (all.length === 0) return null;

  const langRegex = accent === 'en-GB' ? /^en[-_]GB/i : /^en[-_]US/i;
  const qualityRegex = /Google|Natural|Neural|Aria|Guy|Jenny|Libby|Sonia|Samantha|Daniel|Microsoft/i;

  const exactPreferred = all.find((v) => langRegex.test(v.lang) && qualityRegex.test(v.name));
  if (exactPreferred) return exactPreferred;

  const exactMatch = all.find((v) => langRegex.test(v.lang));
  if (exactMatch) return exactMatch;

  const anyEnglish = all.find((v) => /^en([-_]|$)/i.test(v.lang));
  return anyEnglish ?? all[0] ?? null;
}

// Pre-warm voices in Chromium browsers
if (isTtsSupported()) {
  window.speechSynthesis.getVoices();
  if (typeof window.speechSynthesis.addEventListener === 'function') {
    window.speechSynthesis.addEventListener('voiceschanged', () => {
      window.speechSynthesis.getVoices();
    });
  }
}

export function stopSpeaking(): void {
  if (isTtsSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore synthesis cancel errors
    }
  }
}

export function speakText(text: string, options: SpeakOptions = {}): boolean {
  const clean = text.trim();
  if (!clean) return false;

  if (!isTtsSupported()) {
    options.onError?.('Speech synthesis is unavailable in this browser.');
    options.onEnd?.();
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new window.SpeechSynthesisUtterance(clean);
    const accent = options.accent ?? 'en-US';
    utterance.rate = options.rate ?? 1.0;
    utterance.pitch = 1.0;
    utterance.lang = accent;

    const voice = selectEnglishVoice(accent);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    }

    let ended = false;
    const finish = () => {
      if (ended) return;
      ended = true;
      options.onEnd?.();
    };

    utterance.onstart = () => {
      options.onStart?.();
    };
    utterance.onend = finish;
    utterance.onerror = () => {
      finish();
    };

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    options.onError?.('Unable to start speech playback.');
    options.onEnd?.();
    return false;
  }
}

export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[’'`]/g, "'")
    .replace(/[^a-z0-9'\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const prev = new Array<number>(n + 1);
  const curr = new Array<number>(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;

  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= n; j++) prev[j] = curr[j];
  }
  return prev[n];
}

function wordSimilarity(a: string, b: string): number {
  if (a === b) return 1;
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 1;
  return 1 - levenshtein(a, b) / maxLen;
}

export function evaluatePronunciation(target: string, spoken: string): RecognitionResult {
  const normTarget = normalizeText(target);
  const normSpoken = normalizeText(spoken);
  const targetTokens = normTarget.split(' ').filter(Boolean);
  const spokenTokens = normSpoken.split(' ').filter(Boolean);

  if (targetTokens.length === 0) {
    return { transcript: spoken, confidence: 1, accuracy: 100, matchedWords: [] };
  }

  const remainingSpoken = [...spokenTokens];
  const matchedWords = targetTokens.map((tWord) => {
    let bestIdx = -1;
    let bestScore = 0;
    for (let i = 0; i < remainingSpoken.length; i++) {
      const score = wordSimilarity(tWord, remainingSpoken[i]);
      if (score > bestScore) {
        bestScore = score;
        bestIdx = i;
      }
    }
    const isMatched = bestScore >= 0.72;
    if (isMatched && bestIdx !== -1) {
      remainingSpoken.splice(bestIdx, 1);
    }
    return { word: tWord, matched: isMatched };
  });

  const tokenScore =
    matchedWords.filter((w) => w.matched).length / Math.max(1, targetTokens.length);
  const fullStringScore = wordSimilarity(normTarget, normSpoken);
  const combined = Math.round((tokenScore * 0.65 + fullStringScore * 0.35) * 100);

  return {
    transcript: spoken.trim(),
    confidence: 0.9,
    accuracy: Math.max(0, Math.min(100, combined)),
    matchedWords,
  };
}

export interface RecognitionSessionCallbacks {
  accent: SpeechAccent;
  targetSentence: string;
  onStart?: () => void;
  onInterim?: (text: string) => void;
  onResult: (result: RecognitionResult) => void;
  onError: (message: string) => void;
  onEnd?: () => void;
}

export function startSpeechRecognition(
  callbacks: RecognitionSessionCallbacks
): { stop: () => void } | null {
  const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Ctor) {
    callbacks.onError(
      'Speech recognition is not supported in this browser. Use Chrome/Edge or click Skip / No Mic.'
    );
    return null;
  }

  try {
    stopSpeaking();
    const recognition = new Ctor();
    recognition.lang = callbacks.accent;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 3;

    let gotResult = false;

    recognition.onstart = () => {
      callbacks.onStart?.();
    };

    recognition.onresult = (event) => {
      let interim = '';
      let finalTranscript = '';

      for (let i = 0; i < event.results.length; i++) {
        const res = event.results[i];
        const alt = res[0];
        if (!alt) continue;
        if (res.isFinal) {
          finalTranscript += `${alt.transcript} `;
        } else {
          interim += `${alt.transcript} `;
        }
      }

      if (interim.trim()) {
        callbacks.onInterim?.(interim.trim());
      }

      if (finalTranscript.trim()) {
        gotResult = true;
        const evaluation = evaluatePronunciation(callbacks.targetSentence, finalTranscript.trim());
        callbacks.onResult(evaluation);
      }
    };

    recognition.onerror = (event) => {
      const code = event.error;
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        callbacks.onError(
          'Microphone permission was denied. Allow mic access in your browser or use Skip / No Mic.'
        );
      } else if (code === 'no-speech') {
        callbacks.onError('No speech was detected. Try speaking closer to the microphone.');
      } else if (code === 'audio-capture') {
        callbacks.onError('No microphone detected on this device. You can continue with Skip / No Mic.');
      } else if (code !== 'aborted') {
        callbacks.onError(`Speech recognition paused (${code}). Try again or skip this step.`);
      }
    };

    recognition.onend = () => {
      if (!gotResult) {
        // Ended cleanly without a final result
      }
      callbacks.onEnd?.();
    };

    recognition.start();

    return {
      stop: () => {
        try {
          recognition.stop();
        } catch {
          // Ignore stop errors
        }
      },
    };
  } catch {
    callbacks.onError('Could not initialize the microphone. Use Skip / No Mic to continue.');
    return null;
  }
}
