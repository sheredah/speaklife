import { z } from 'zod';
import { CefrLevelSchema, ContentStatusSchema } from './vocabulary.schema';

export const MistakeCategorySchema = z.enum([
  'literal_translation',
  'prepositions',
  'articles',
  'verbs_collocations',
  'tenses_grammar',
  'speaking_naturalness',
]);

export type MistakeCategory = z.infer<typeof MistakeCategorySchema>;

export const MISTAKE_CATEGORY_META: Record<
  MistakeCategory,
  { labelAr: string; descAr: string }
> = {
  literal_translation: {
    labelAr: 'ترجمة حرفية من المصري',
    descAr: 'جمل بنفكر فيها بالمصري ونترجمها كلمة بكلمة فتطلع غلط أو غريبة.',
  },
  prepositions: {
    labelAr: 'حروف الجر (in / on / at / to)',
    descAr: 'أشهر أخطاء حروف الجر اللي بيتخبط فيها المتعلمين العرب.',
  },
  articles: {
    labelAr: 'أدوات النكرة والمعرفة (a / an / the)',
    descAr: 'امتى نسيب الكلمة من غير the وامتى نحط a أو an.',
  },
  verbs_collocations: {
    labelAr: 'أفعال ومتلازمات (make / do / say / tell)',
    descAr: 'فروق الاستخدام اللي بتخلي إنجليزيتك طبيعية 100%.',
  },
  tenses_grammar: {
    labelAr: 'الأزمنة وتكوين الجملة',
    descAr: 'أخطاء الماضي والمضارع والسؤال والأسماء غير المعدودة.',
  },
  speaking_naturalness: {
    labelAr: 'الطبيعية في الكلام والشغل',
    descAr: 'بدائل تخلي كلامك أخف وأذكى من الصياغات المدرسية المتخشبة.',
  },
};

export const MistakeEntrySchema = z.object({
  id: z.string().min(1),
  category: MistakeCategorySchema,
  cefr: CefrLevelSchema,
  wrongEn: z.string().min(3),
  rightEn: z.string().min(3),
  arabicContext: z.string().min(3),
  whyAr: z.string().min(8),
  extraExampleEn: z.string().min(4),
  extraExampleAr: z.string().min(3),
  quizPromptEn: z.string().min(4),
  quizOptions: z.array(z.string().min(2)).min(3),
  quizCorrectIndex: z.number().int().min(0),
  status: ContentStatusSchema,
});

export type MistakeEntry = z.infer<typeof MistakeEntrySchema>;
