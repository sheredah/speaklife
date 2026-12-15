import type { SavedLibraryItem } from '@/storage/db';

function escapeCsvField(value: string): string {
  const safe = value.replace(/\r?\n/g, ' ').replace(/"/g, '""');
  return `"${safe}"`;
}

export function exportLibraryToJson(items: SavedLibraryItem[]): string {
  return JSON.stringify(
    items.map((item) => ({
      textEn: item.textEn,
      textAr: item.textAr,
      cefr: item.cefr ?? '',
      ipa: item.ipa ?? '',
      contextSentenceEn: item.contextSentenceEn,
      contextSentenceAr: item.contextSentenceAr ?? '',
      userSentenceEn: item.userSentenceEn ?? '',
      notes: item.notes ?? '',
      sourceTitle: item.sourceTitle,
      sourceType: item.sourceType,
      mastery: item.mastery,
      createdAt: item.createdAt,
    })),
    null,
    2
  );
}

export function exportLibraryToCsv(items: SavedLibraryItem[]): string {
  const header = [
    'textEn',
    'textAr',
    'cefr',
    'ipa',
    'contextSentenceEn',
    'contextSentenceAr',
    'userSentenceEn',
    'notes',
    'sourceTitle',
    'mastery',
  ].join(',');

  const rows = items.map((item) =>
    [
      escapeCsvField(item.textEn),
      escapeCsvField(item.textAr),
      escapeCsvField(item.cefr ?? ''),
      escapeCsvField(item.ipa ?? ''),
      escapeCsvField(item.contextSentenceEn),
      escapeCsvField(item.contextSentenceAr ?? ''),
      escapeCsvField(item.userSentenceEn ?? ''),
      escapeCsvField(item.notes ?? ''),
      escapeCsvField(item.sourceTitle),
      escapeCsvField(item.mastery),
    ].join(',')
  );

  return [header, ...rows].join('\n');
}

export function exportLibraryToAnkiTxt(items: SavedLibraryItem[]): string {
  // Tab-separated Front\tBack\tTags compatible with Anki import
  return items
    .map((item) => {
      const front = `${item.textEn}${item.ipa ? ` [${item.ipa}]` : ''}`;
      const backParts = [
        item.textAr,
        item.contextSentenceEn ? `Context: ${item.contextSentenceEn}` : '',
        item.userSentenceEn ? `My Sentence: ${item.userSentenceEn}` : '',
        item.notes ? `Note: ${item.notes}` : '',
      ].filter(Boolean);
      const back = backParts.join(' | ').replace(/\t|\r?\n/g, ' ');
      const tags = ['speaklife', item.cefr ?? 'general', item.sourceType].join(' ');
      return `${front.replace(/\t|\r?\n/g, ' ')}\t${back}\t${tags}`;
    })
    .join('\n');
}
