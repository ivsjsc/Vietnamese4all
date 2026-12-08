import type { PilotLevelCode, VietnameseAccent } from '@v4a/shared-types';
import type { ServerQuestionAnswerKey } from '@v4a/schemas';

export interface PilotVocabularyItem {
  id: string;
  level: PilotLevelCode;
  topicSlug: string;
  termNorth: string;
  termSouth?: string;
  meaningEn: string;
  exampleViNorth: string;
  exampleViSouth?: string;
  exampleEn: string;
  pronunciationHint: string;
}

export interface PilotLesson {
  slug: string;
  level: PilotLevelCode;
  topicNumber: number;
  topicSlug: string;
  titleEn: string;
  titleVi: string;
  descriptionEn: string;
  estimatedMinutes: number;
  xpReward: number;
  objectives: string[];
  activities: Record<string, unknown>[];
  answerKeys: Record<string, ServerQuestionAnswerKey>;
}

export const PILOT_VOCABULARY: PilotVocabularyItem[] = [
  {
    id: 'v-001',
    level: 'A0',
    topicSlug: 'greetings-introductions',
    termNorth: 'Xin chào',
    meaningEn: 'Hello (polite, universal)',
    exampleViNorth: 'Xin chào, tôi tên là Minh.',
    exampleEn: 'Hello, my name is Minh.',
    pronunciationHint: 'sin chow (falling tone on chào)',
  },
  {
    id: 'v-002',
    level: 'A0',
    topicSlug: 'greetings-introductions',
    termNorth: 'Chào bạn nhé',
    termSouth: 'Chào bạn nha',
    meaningEn: 'Hi friend! (warm, friendly)',
    exampleViNorth: 'Chào bạn nhé, hôm nay bạn khỏe không?',
    exampleViSouth: 'Chào bạn nha, hôm nay bạn khỏe không?',
    exampleEn: 'Hi friend, how are you today?',
    pronunciationHint: 'North uses "nhé", South uses "nha"',
  },
  {
    id: 'v-003',
    level: 'A0',
    topicSlug: 'greetings-introductions',
    termNorth: 'Cảm ơn ạ',
    termSouth: 'Cảm ơn nha / Cám ơn ạ',
    meaningEn: 'Thank you (polite)',
    exampleViNorth: 'Em cảm ơn anh nhiều ạ!',
    exampleViSouth: 'Em cám ơn anh nhiều nha!',
    exampleEn: 'Thank you very much!',
    pronunciationHint: 'Adding "ạ" at the end shows respect',
  },
  {
    id: 'v-004',
    level: 'A1',
    topicSlug: 'food-drinks',
    termNorth: 'Cà phê sữa đá',
    termSouth: 'Cà phê sữa đá (Bạc xỉu)',
    meaningEn: 'Vietnamese iced milk coffee',
    exampleViNorth: 'Cho tôi một cốc cà phê sữa đá.',
    exampleViSouth: 'Cho mình một ly cà phê sữa đá nha.',
    exampleEn: 'Please give me a glass of iced milk coffee.',
    pronunciationHint: 'North says "cốc" (glass), South says "ly"',
  },
  {
    id: 'v-005',
    level: 'A1',
    topicSlug: 'food-drinks',
    termNorth: 'Ít đường thôi ạ',
    termSouth: 'Ít ngọt thôi nha',
    meaningEn: 'Less sugar / less sweet please',
    exampleViNorth: 'Chị ơi, cho em ít đường thôi ạ.',
    exampleViSouth: 'Chị ơi, cho em ít ngọt thôi nha.',
    exampleEn: 'Excuse me, less sugar please.',
    pronunciationHint: 'Useful at every street café in Vietnam',
  },
  {
    id: 'v-006',
    level: 'A1',
    topicSlug: 'shopping-money',
    termNorth: 'Bao nhiêu tiền ạ?',
    termSouth: 'Nhiêu tiền vậy chị?',
    meaningEn: 'How much is it?',
    exampleViNorth: 'Cốc này bao nhiêu tiền ạ?',
    exampleViSouth: 'Ly này nhiêu tiền vậy chị?',
    exampleEn: 'How much is this cup?',
    pronunciationHint: 'South often shortens "bao nhiêu" to "nhiêu"',
  },
  {
    id: 'v-007',
    level: 'A2',
    topicSlug: 'transportation-directions',
    termNorth: 'Rẽ trái / Rẽ phải',
    termSouth: 'Quẹo trái / Quẹo phải',
    meaningEn: 'Turn left / Turn right',
    exampleViNorth: 'Đi thẳng rồi rẽ phải ở ngã tư.',
    exampleViSouth: 'Đi thẳng rồi quẹo phải ở ngã tư.',
    exampleEn: 'Go straight then turn right at the intersection.',
    pronunciationHint: 'North: "rẽ" | South: "quẹo"',
  },
  {
    id: 'v-008',
    level: 'A2',
    topicSlug: 'culture-social-etiquette',
    termNorth: 'Mời cả nhà ăn cơm ạ',
    termSouth: 'Mời cả nhà dùng cơm nha',
    meaningEn: 'Please enjoy the meal (inviting family to eat)',
    exampleViNorth: 'Con mời bố mẹ ăn cơm ạ!',
    exampleViSouth: 'Con mời ba má ăn cơm ạ!',
    exampleEn: 'Mom and Dad, please enjoy the meal!',
    pronunciationHint: 'North: "bố mẹ" | South: "ba má"',
  },
];

export const PILOT_LESSONS: PilotLesson[] = [
  {
    slug: 'a0-greetings-hello-and-politeness',
    level: 'A0',
    topicNumber: 2,
    topicSlug: 'greetings-introductions',
    titleEn: 'Hello & Polite Greetings (Xin chào & ạ)',
    titleVi: 'Xin chào và lời chào lịch sự',
    descriptionEn:
      'Learn universal Vietnamese greetings, the polite particle ạ, and hear Northern (Hanoi) vs. Southern (HCMC) friendly expressions.',
    estimatedMinutes: 8,
    xpReward: 25,
    objectives: [
      'Greet someone politely using Xin chào and Chào anh/chị/bạn.',
      'Recognize the polite particle ạ at the end of sentences.',
      'Compare Northern (nhé) and Southern (nha) friendly closing particles.',
    ],
    activities: [
      {
        id: '22222222-2222-4222-8222-222222222201',
        schema_version: 1,
        activity_type: 'flashcard',
        title_en: 'Core Greeting Flashcards',
        instructions_en: 'Listen to both Northern and Southern voices, then flip each card.',
        is_required: true,
        estimated_seconds: 90,
        payload: {
          cards: [
            {
              term_vi: 'Xin chào',
              meaning_en: 'Hello (polite, universal)',
              audio_north_id: '11111111-1111-4111-8111-111111111101',
              audio_south_id: '11111111-1111-4111-8111-111111111102',
            },
            {
              term_vi: 'Chào bạn nhé',
              term_south_vi: 'Chào bạn nha',
              meaning_en: 'Hi friend! (warm & friendly)',
              audio_north_id: '11111111-1111-4111-8111-111111111101',
              audio_south_id: '11111111-1111-4111-8111-111111111102',
            },
            {
              term_vi: 'Cảm ơn ạ',
              term_south_vi: 'Cám ơn ạ',
              meaning_en: 'Thank you (respectful)',
              audio_north_id: '11111111-1111-4111-8111-111111111101',
              audio_south_id: '11111111-1111-4111-8111-111111111102',
            },
          ],
        },
      },
      {
        id: '22222222-2222-4222-8222-222222222202',
        schema_version: 1,
        activity_type: 'shadowing',
        title_en: 'Shadow the Greeting',
        instructions_en: 'Listen to the phrase and repeat aloud during the pause countdown.',
        is_required: true,
        estimated_seconds: 60,
        payload: {
          segments: [
            {
              text_vi_north: 'Xin chào! Chào bạn nhé.',
              text_vi_south: 'Xin chào! Chào bạn nha.',
              audio_north_id: '11111111-1111-4111-8111-111111111101',
              audio_south_id: '11111111-1111-4111-8111-111111111102',
              pause_ms: 2500,
            },
            {
              text_vi_north: 'Em cảm ơn chị nhiều ạ!',
              text_vi_south: 'Em cám ơn chị nhiều nha!',
              audio_north_id: '11111111-1111-4111-8111-111111111101',
              audio_south_id: '11111111-1111-4111-8111-111111111102',
              pause_ms: 2500,
            },
          ],
        },
      },
      {
        id: '22222222-2222-4222-8222-222222222203',
        schema_version: 1,
        activity_type: 'voice_recording',
        title_en: 'Speak from Day One: Say Hello',
        instructions_en:
          'Record yourself greeting a friend, then replay and compare with the native reference.',
        is_required: true,
        estimated_seconds: 60,
        payload: {
          prompt_en: 'Greet someone politely in Vietnamese.',
          model_text_vi: 'Xin chào! Chào bạn.',
          model_audio_north_id: '11111111-1111-4111-8111-111111111101',
          model_audio_south_id: '11111111-1111-4111-8111-111111111102',
          max_duration_ms: 30000,
        },
      },
      {
        id: '22222222-2222-4222-8222-222222222204',
        schema_version: 1,
        activity_type: 'fill_blank',
        title_en: 'Complete the Friendly Greeting',
        instructions_en:
          'Fill in the warm closing particle (both Northern "nhé" and Southern "nha" are accepted!).',
        is_required: true,
        estimated_seconds: 45,
        payload: {
          sentence_template_vi: 'Chào bạn ___!',
          blank_count: 1,
          question_id: '33333333-3333-4333-8333-333333333301',
          word_bank: ['nhé', 'nha', 'không', 'rồi'],
        },
      },
      {
        id: '22222222-2222-4222-8222-222222222205',
        schema_version: 1,
        activity_type: 'culture',
        title_en: 'Cultural Note: Why "ạ" Matters',
        instructions_en: 'Read this quick cultural tip about showing respect in Vietnamese.',
        is_required: false,
        estimated_seconds: 45,
        payload: {
          title_en: 'Politeness & Age-Based Pronouns',
          body_markdown_en:
            'In Vietnamese, adding "ạ" at the end of a greeting (Chào anh ạ, Chào chị ạ) immediately signals warmth and respect toward someone older than you. In Southern Vietnam, starting with "Dạ" (Dạ, chào chị) carries the same polite warmth.',
          dos_and_donts: [
            { kind: 'do', text_en: 'Add "ạ" at the end when greeting someone older than you.' },
            { kind: 'do', text_en: 'Use "Chào bạn nhé" (North) or "Chào bạn nha" (South) with peers.' },
            { kind: 'dont', text_en: 'Avoid using "mày/tao" with strangers or acquaintances.' },
          ],
          takeaway_en: 'Northern: "Chào chị ạ" · Southern: "Dạ, chào chị"',
        },
      },
    ],
    answerKeys: {
      '33333333-3333-4333-8333-333333333301': {
        kind: 'fill_blank',
        blanks: [
          {
            index: 0,
            accepted_variants: [
              { text_vi: 'nhé', accent: 'north' },
              { text_vi: 'nha', accent: 'south' },
            ],
          },
        ],
      },
    },
  },
  {
    slug: 'a1-ordering-coffee-saigon-hanoi',
    level: 'A1',
    topicNumber: 5,
    topicSlug: 'food-drinks',
    titleEn: 'Ordering Coffee in Hanoi & Saigon',
    titleVi: 'Gọi cà phê ở Hà Nội và Sài Gòn',
    descriptionEn:
      'Flagship Dialogue & Voice Acting lesson: order cà phê sữa đá, adjust sweetness, and practice real café exchanges.',
    estimatedMinutes: 10,
    xpReward: 35,
    objectives: [
      'Order drinks politely using "Cho em một..."',
      'Recognize North ("cốc", "ít đường") vs. South ("ly", "ít ngọt") café vocabulary.',
      'Perform a guided café dialogue with Voice Acting playback.',
    ],
    activities: [
      {
        id: '44444444-4444-4444-8444-444444444401',
        schema_version: 1,
        activity_type: 'flashcard',
        title_en: 'Café Essentials',
        instructions_en: 'Toggle North / South accent and listen to each essential café phrase.',
        is_required: true,
        estimated_seconds: 90,
        payload: {
          cards: [
            {
              term_vi: 'Một cốc cà phê sữa đá',
              term_south_vi: 'Một ly cà phê sữa đá',
              meaning_en: 'One glass of iced milk coffee',
              audio_north_id: '11111111-1111-4111-8111-111111111101',
              audio_south_id: '11111111-1111-4111-8111-111111111102',
            },
            {
              term_vi: 'Ít đường thôi ạ',
              term_south_vi: 'Ít ngọt thôi nha',
              meaning_en: 'Less sugar / less sweet please',
              audio_north_id: '11111111-1111-4111-8111-111111111101',
              audio_south_id: '11111111-1111-4111-8111-111111111102',
            },
          ],
        },
      },
      {
        id: '44444444-4444-4444-8444-444444444402',
        schema_version: 1,
        activity_type: 'role_play',
        title_en: 'Role-Play: Ordering at a Street Café',
        instructions_en:
          'Play the barista line, read the hint, and record your Vietnamese response!',
        is_required: true,
        estimated_seconds: 120,
        payload: {
          scenario_en: 'You are ordering an iced milk coffee with less sugar at a local Vietnamese café.',
          ai_enabled_flag: false,
          turns: [
            {
              partner_line_vi: 'Chào bạn! Hôm nay bạn uống gì ạ?',
              prompt_hint_en: 'Order one iced milk coffee (cà phê sữa đá) with less sugar.',
              sample_response_vi: 'Cho mình một ly cà phê sữa đá, ít đường nha!',
              audio_north_id: '11111111-1111-4111-8111-111111111101',
              audio_south_id: '11111111-1111-4111-8111-111111111102',
            },
            {
              partner_line_vi: 'Dạ, của bạn hai mươi lăm nghìn ạ.',
              prompt_hint_en: 'Thank the barista politely.',
              sample_response_vi: 'Cảm ơn chị nhiều ạ!',
              audio_north_id: '11111111-1111-4111-8111-111111111101',
              audio_south_id: '11111111-1111-4111-8111-111111111102',
            },
          ],
        },
      },
      {
        id: '44444444-4444-4444-8444-444444444403',
        schema_version: 1,
        activity_type: 'fill_blank',
        title_en: 'Ask for a Cup of Coffee',
        instructions_en:
          'Complete the classifier for a glass/cup ("cốc" in North or "ly" in South).',
        is_required: true,
        estimated_seconds: 45,
        payload: {
          sentence_template_vi: 'Cho tôi một ___ cà phê sữa đá.',
          blank_count: 1,
          question_id: '33333333-3333-4333-8333-333333333302',
          word_bank: ['cốc', 'ly', 'bát', 'đĩa'],
        },
      },
    ],
    answerKeys: {
      '33333333-3333-4333-8333-333333333302': {
        kind: 'fill_blank',
        blanks: [
          {
            index: 0,
            accepted_variants: [
              { text_vi: 'cốc', accent: 'north' },
              { text_vi: 'ly', accent: 'south' },
            ],
          },
        ],
      },
    },
  },
  {
    slug: 'a2-getting-around-directions',
    level: 'A2',
    topicNumber: 7,
    topicSlug: 'transportation-directions',
    titleEn: 'Navigating Streets & Asking Directions',
    titleVi: 'Hỏi đường và chỉ đường',
    descriptionEn:
      'Give and follow street directions confidently across Hanoi and Ho Chi Minh City using rẽ vs. quẹo.',
    estimatedMinutes: 10,
    xpReward: 40,
    objectives: [
      'Ask where a landmark is located politely.',
      'Understand "đi thẳng", "rẽ trái/phải" (North) and "quẹo trái/phải" (South).',
    ],
    activities: [
      {
        id: '55555555-5555-4555-8555-555555555501',
        schema_version: 1,
        activity_type: 'flashcard',
        title_en: 'Direction Vocabulary',
        instructions_en: 'Listen and compare Northern and Southern direction verbs.',
        is_required: true,
        estimated_seconds: 75,
        payload: {
          cards: [
            {
              term_vi: 'Đi thẳng',
              meaning_en: 'Go straight',
              audio_north_id: '11111111-1111-4111-8111-111111111101',
            },
            {
              term_vi: 'Rẽ phải',
              term_south_vi: 'Quẹo phải',
              meaning_en: 'Turn right',
              audio_north_id: '11111111-1111-4111-8111-111111111101',
              audio_south_id: '11111111-1111-4111-8111-111111111102',
            },
          ],
        },
      },
      {
        id: '55555555-5555-4555-8555-555555555502',
        schema_version: 1,
        activity_type: 'fill_blank',
        title_en: 'Turn Right at the Intersection',
        instructions_en: 'Fill in the verb for "turn" (Northern "rẽ" or Southern "quẹo").',
        is_required: true,
        estimated_seconds: 45,
        payload: {
          sentence_template_vi: 'Đi thẳng rồi ___ phải ở ngã tư.',
          blank_count: 1,
          question_id: '33333333-3333-4333-8333-333333333303',
          word_bank: ['rẽ', 'quẹo', 'đi', 'dừng'],
        },
      },
    ],
    answerKeys: {
      '33333333-3333-4333-8333-333333333303': {
        kind: 'fill_blank',
        blanks: [
          {
            index: 0,
            accepted_variants: [
              { text_vi: 'rẽ', accent: 'north' },
              { text_vi: 'quẹo', accent: 'south' },
            ],
          },
        ],
      },
    },
  },
];

export function getLessonBySlug(slug: string): PilotLesson | undefined {
  return PILOT_LESSONS.find((l) => l.slug === slug);
}

export function getAccentLabel(accent: VietnameseAccent): string {
  if (accent === 'north') return 'Northern (Hanoi)';
  if (accent === 'south') return 'Southern (HCMC)';
  return 'Neutral';
}
