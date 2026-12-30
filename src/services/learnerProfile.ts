import type { ChildProfile, LearningWorldId, Modality, ResponsePace } from '../types/madarek';

export const CHILD_ID = 'child_001';

function strings(value: unknown, fallback: string[] = []): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : fallback;
}

/** Map the existing Jood profile fields to Shatha's activity contract. */
export function mapLearnerProfile(data: Record<string, unknown>): ChildProfile {
  const sensitivities = strings(data.sensitivities);
  const methods = strings(data.learningMethods, ['audio', 'images']);
  const preferences = strings(data.preferences, ['visual', 'audio', 'break', 'touch']);
  const voiceEnabled = methods.includes('audio') && preferences.includes('audio');
  const responsePace: ResponsePace =
    data.responseSpeed === 'slow' ? 'calm' : data.responseSpeed === 'fast' ? 'fast' : 'medium';
  const modality: Modality[] = [];
  if (voiceEnabled) modality.push('audio');
  if (methods.includes('images') || preferences.includes('visual')) modality.push('visual');
  if (methods.includes('text')) modality.push('text');
  if (preferences.includes('touch')) modality.push('tactile');
  const worldMap: Record<string, LearningWorldId> = { math: 'numbers', arabic: 'letters', science: 'science' };
  const focusWorlds = strings(data.selectedSubjects).flatMap(id => worldMap[id] ? [worldMap[id]] : []);
  const age = typeof data.age === 'number' && Number.isFinite(data.age) ? data.age : 7;
  return {
    name: typeof data.name === 'string' && data.name.trim() ? data.name.trim() : 'بطل مدارك',
    age,
    stage: data.stage === 'تمهيدي' ? 'kg' : data.stage === 'ابتدائي' ? 'primary' : 'unspecified',
    notes: '', // Private profile notes are not needed by this activity or its result.
    mascot: 'shams',
    speechRate: data.learningPace === 'quick' ? 1.05 : data.learningPace === 'balanced' ? 0.85 : 0.65,
    soundEffects: voiceEnabled,
    voiceEnabled,
    adaptiveEnabled: data.adaptiveLearning !== false,
    responsePace,
    displayTheme: data.displayMode === 'contrast' ? 'highContrast' : 'calm',
    reduceMotion: sensitivities.includes('effects'),
    sensoryFlags: {
      loudSounds: sensitivities.includes('sounds'),
      visualClutter: sensitivities.includes('visual'),
      fastEffects: sensitivities.includes('effects'),
    },
    preferredModalities: modality,
    focusWorlds,
    interests: strings(data.interests),
  };
}
