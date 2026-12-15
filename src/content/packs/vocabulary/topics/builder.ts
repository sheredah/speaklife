import { VOCAB_TOPIC_MAP, type VocabTopicId } from '@/content/schema/topics';
import type { CefrLevel, LearningGoal, RegisterKind } from '@/content/schema/types';
import type { VocabularyEntry } from '@/content/schema/vocabulary.schema';

export interface WordSeed {
  lemma: string;
  headword?: string;
  inflections?: string[];
  pos: VocabularyEntry['pos'];
  cefr: CefrLevel;
  ipa: string;
  ar: string;
  def: string;
  exEn: string;
  exAr: string;
  collocations: string[];
  topics: VocabTopicId[];
  tracks?: LearningGoal[];
  register?: RegisterKind;
  sceneAr?: string;
  kind?: VocabularyEntry['visual']['kind'];
  synonyms?: { word: string; diffAr: string }[];
  antonyms?: string[];
  wordFamily?: { word: string; pos: string; ar: string }[];
  confusableWords?: { word: string; diffAr: string }[];
  commonMistakes?: { wrong: string; right: string; whyAr: string }[];
  relatedSituationSlugs?: string[];
}

function inferVisualKind(pos: VocabularyEntry['pos']): VocabularyEntry['visual']['kind'] {
  if (pos === 'verb') return 'action';
  if (pos === 'adjective' || pos === 'adverb') return 'concept';
  return 'concrete';
}

export function buildTopicVocabulary(seeds: WordSeed[]): VocabularyEntry[] {
  return seeds.map((s) => {
    const primaryTopic = s.topics[0];
    const meta = VOCAB_TOPIC_MAP.get(primaryTopic);
    const derivedTracks: LearningGoal[] =
      s.tracks && s.tracks.length > 0
        ? s.tracks
        : Array.from(
            new Set<LearningGoal>(
              s.topics.flatMap((t) => VOCAB_TOPIC_MAP.get(t)?.defaultTracks ?? (['everyday'] as LearningGoal[]))
            )
          ).slice(0, 3);

    const headword = s.headword ?? s.lemma;
    const topicTitleAr = meta?.titleAr ?? 'الحياة اليومية';
    const sceneAr = s.sceneAr ?? `في سياق ${topicTitleAr}: ${s.exAr}`;

    return {
      id: `voc_${s.cefr.toLowerCase()}_${s.lemma.replace(/[^a-z0-9]/g, '_')}`,
      lemma: s.lemma,
      headword,
      inflections: s.inflections ?? [],
      pos: s.pos,
      cefr: s.cefr,
      ipa: s.ipa,
      arabicEgyptian: s.ar,
      simpleEnglishDef: s.def,
      visual: {
        kind: s.kind ?? inferVisualKind(s.pos),
        palette: meta?.palette ?? 'indigo',
        icon: meta?.icon ?? 'book',
        sceneAr,
      },
      example: {
        en: s.exEn,
        ar: s.exAr,
      },
      extraSenses: [],
      collocations: s.collocations,
      synonyms: s.synonyms ?? [],
      antonyms: s.antonyms ?? [],
      wordFamily: s.wordFamily ?? [],
      relatedPhrasalVerbs: [],
      confusableWords: s.confusableWords ?? [],
      commonMistakes: s.commonMistakes ?? [],
      register: s.register ?? 'neutral',
      topics: s.topics,
      tracks: derivedTracks,
      relatedSituationSlugs: s.relatedSituationSlugs ?? [],
      audio: {},
      status: 'approved',
    };
  });
}
