/**
 * Spiritual Foundations — EDITORIAL STRUCTURE ONLY.
 *
 * Per the product specification, all spiritual explanations, context,
 * convictions, practical applications and reflection questions are written
 * personally by the spiritual author. This file contains ONLY topics,
 * scripture REFERENCES (no quoted scripture text) and explicit placeholders.
 * Nothing here is generated theological commentary.
 */

export interface StudyTopic { id: string; title: string }

export const STUDY_TOPICS: StudyTopic[] = [
  { id: 'power-of-music', title: 'The power of music' },
  { id: 'praise-worship', title: 'Praise and worship' },
  { id: 'singing-encouragement', title: 'Singing and encouragement' },
  { id: 'excellence', title: 'Musical excellence' },
  { id: 'humility', title: 'Humility' },
  { id: 'attitude', title: 'Attitude' },
  { id: 'conduct', title: 'Conduct' },
  { id: 'preparation', title: 'Preparation' },
  { id: 'diligence', title: 'Diligence' },
  { id: 'unity', title: 'Unity' },
  { id: 'teamwork', title: 'Teamwork' },
  { id: 'service', title: 'Service' },
  { id: 'responsibilities', title: 'Responsibilities of musicians' },
  { id: 'heart', title: 'The heart behind musicianship' },
  { id: 'biblical-musicians', title: 'Biblical examples of music and musicians' },
];

export type FieldState = 'awaiting-author' | 'awaiting-review' | 'published';

export interface StudyField { state: FieldState; text?: string }

export interface ScriptureStudy {
  id: string;
  title: string;
  topicId: string;
  /** Translation-independent references. */
  references: string[];
  relatedReferences: string[];
  status: 'outline' | 'draft' | 'in-review' | 'published';
  author: string;
  /** Translation the author studied from (author-declared). */
  studyTranslation?: string;
  publishedAt?: string;
  revisedAt?: string;
  fields: {
    biblicalContext: StudyField;
    historicalContext: StudyField;
    principle: StudyField;
    conviction: StudyField;
    application: StudyField;
    reflection: StudyField;
  };
}

const awaiting = (): ScriptureStudy['fields'] => ({
  biblicalContext: { state: 'awaiting-author' },
  historicalContext: { state: 'awaiting-author' },
  principle: { state: 'awaiting-author' },
  conviction: { state: 'awaiting-author' },
  application: { state: 'awaiting-author' },
  reflection: { state: 'awaiting-author' },
});

/** Study references supplied in the specification as illustrative study topics. */
export const STUDIES: ScriptureStudy[] = [
  { id: 'col-3-16', title: 'Study outline: Colossians 3:16–17', topicId: 'singing-encouragement', references: ['Colossians 3:16–17'], relatedReferences: ['Ephesians 5:19'], status: 'outline', author: 'Spiritual author (to be confirmed)', fields: awaiting() },
  { id: 'eph-5-19', title: 'Study outline: Ephesians 5:19', topicId: 'singing-encouragement', references: ['Ephesians 5:19'], relatedReferences: ['Colossians 3:16–17'], status: 'outline', author: 'Spiritual author (to be confirmed)', fields: awaiting() },
  { id: 'ps-33-3', title: 'Study outline: Psalm 33:3', topicId: 'excellence', references: ['Psalm 33:3'], relatedReferences: [], status: 'outline', author: 'Spiritual author (to be confirmed)', fields: awaiting() },
  { id: 'ps-150', title: 'Study outline: Psalm 150', topicId: 'praise-worship', references: ['Psalm 150'], relatedReferences: [], status: 'outline', author: 'Spiritual author (to be confirmed)', fields: awaiting() },
  { id: '1chr-25', title: 'Study outline: 1 Chronicles 25', topicId: 'biblical-musicians', references: ['1 Chronicles 25'], relatedReferences: [], status: 'outline', author: 'Spiritual author (to be confirmed)', fields: awaiting() },
  { id: '2chr-5-13', title: 'Study outline: 2 Chronicles 5:13–14', topicId: 'unity', references: ['2 Chronicles 5:13–14'], relatedReferences: [], status: 'outline', author: 'Spiritual author (to be confirmed)', fields: awaiting() },
  { id: '1sam-16-23', title: 'Study outline: 1 Samuel 16:23', topicId: 'power-of-music', references: ['1 Samuel 16:23'], relatedReferences: [], status: 'outline', author: 'Spiritual author (to be confirmed)', fields: awaiting() },
];

export interface BibleTranslation {
  id: string;
  name: string;
  language: string;
  languageCode: string;
  licence: 'requires-licence' | 'public-domain' | 'unknown';
  availableInPrototype: false;
}

/** Selection data only. No scripture text is stored or fetched in Phase 1. */
export const BIBLE_TRANSLATIONS: BibleTranslation[] = [
  { id: 'NIV', name: 'New International Version (NIV)', language: 'English', languageCode: 'en', licence: 'requires-licence', availableInPrototype: false },
  { id: 'ESV', name: 'English Standard Version (ESV)', language: 'English', languageCode: 'en', licence: 'requires-licence', availableInPrototype: false },
  { id: 'NKJV', name: 'New King James Version (NKJV)', language: 'English', languageCode: 'en', licence: 'requires-licence', availableInPrototype: false },
  { id: 'KJV', name: 'King James Version (KJV)', language: 'English', languageCode: 'en', licence: 'public-domain', availableInPrototype: false },
  { id: 'NVI', name: 'Nueva Versión Internacional (NVI)', language: 'Español', languageCode: 'es', licence: 'requires-licence', availableInPrototype: false },
  { id: 'RVR1960', name: 'Reina-Valera 1960 (RVR1960)', language: 'Español', languageCode: 'es', licence: 'requires-licence', availableInPrototype: false },
];
