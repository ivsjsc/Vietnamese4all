import type { PilotLevelCode, VietnameseAccent } from '@v4a/shared-types';
import type { ServerQuestionAnswerKey } from '@v4a/schemas';

export interface MobileVocabItem {
  id: string;
  level: PilotLevelCode;
  topic: string;
  termNorth: string;
  termSouth?: string;
  meaningEn: string;
  exampleVi: string;
  exampleEn: string;
  tip: string;
}

export interface MobileLesson {
  slug: string;
  level: PilotLevelCode;
  topicNumber: number;
  titleEn: string;
  titleVi: string;
  descriptionEn: string;
  estimatedMinutes: number;
  xpReward: number;
  activities: Record<string, unknown>[];
  answerKeys: Record<string, ServerQuestionAnswerKey>;
}

export const PILOT_VOCABULARY: MobileVocabItem[] = [
  {
    id: 'v-001',
    level: 'A0',
    topic: 'Greetings',
    termNorth: 'Xin chào',
    meaningEn: 'Hello (polite, universal)',
    exampleVi: 'Xin chào, tôi tên là Minh.',
    exampleEn: 'Hello, my name is Minh.',
    tip: 'Universal polite greeting across Vietnam',
  },
  {
    id: 'v-002',
    level: 'A0',
    topic: 'Greetings',
    termNorth: 'Chào bạn nhé',
    termSouth: 'Chào bạn nha',
    meaningEn: 'Hi friend! (warm, friendly)',
    exampleVi: 'Chào bạn nhé, hôm nay bạn khỏe không?',
    exampleEn: 'Hi friend, how are you today?',
    tip: 'North uses "nhé", South uses "nha"',
  },
  {
    id: 'v-003',
    level: 'A0',
    topic: 'Politeness',
    termNorth: 'Cảm ơn ạ',
    termSouth: 'Cám ơn nha',
    meaningEn: 'Thank you (respectful)',
    exampleVi: 'Em cảm ơn chị nhiều ạ!',
    exampleEn: 'Thank you very much!',
    tip: 'Adding "ạ" at the end shows warmth and respect',
  },
  {
    id: 'v-004',
    level: 'A1',
    topic: 'Food & Drinks',
    termNorth: 'Một cốc cà phê sữa đá',
    termSouth: 'Một ly cà phê sữa đá',
    meaningEn: 'One glass of iced milk coffee',
    exampleVi: 'Cho mình một ly cà phê sữa đá.',
    exampleEn: 'Please give me an iced milk coffee.',
    tip: 'North says "cốc" (glass), South says "ly"',
  },
  {
    id: 'v-005',
    level: 'A1',
    topic: 'Food & Drinks',
    termNorth: 'Ít đường thôi ạ',
    termSouth: 'Ít ngọt thôi nha',
    meaningEn: 'Less sugar / less sweet please',
    exampleVi: 'Chị ơi, cho em ít đường thôi ạ.',
    exampleEn: 'Excuse me, less sugar please.',
    tip: 'Essential phrase at every Vietnamese café',
  },
  {
    id: 'v-006',
    level: 'A2',
    topic: 'Directions',
    termNorth: 'Rẽ trái / Rẽ phải',
    termSouth: 'Quẹo trái / Quẹo phải',
    meaningEn: 'Turn left / Turn right',
    exampleVi: 'Đi thẳng rồi rẽ phải ở ngã tư.',
    exampleEn: 'Go straight then turn right at the intersection.',
    tip: 'North uses "rẽ", South uses "quẹo"',
  },
];

export const PILOT_LESSONS: MobileLesson[] = [
  {
    slug: 'a0-greetings-hello-and-politeness',
    level: 'A0',
    topicNumber: 2,
    titleEn: 'Hello & Polite Greetings (Xin chào & ạ)',
    titleVi: 'Xin chào và lời chào lịch sự',
    descriptionEn:
      'Master universal Vietnamese greetings, the polite particle ạ, and Northern vs. Southern friendly expressions.',
    estimatedMinutes: 8,
    xpReward: 25,
    activities: [
      {
        id: '22222222-2222-4222-8222-222222222201',
        schema_version: 1,
        activity_type: 'flashcard',
        title_en: 'Core Greeting Flashcards',
        instructions_en: 'Tap North or South to listen, and reveal the English meaning.',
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
        instructions_en: 'Play the model voice and repeat aloud during the pause.',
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
        instructions_en: 'Record your greeting, then replay and compare with the reference voice.',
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
          'Choose or type the friendly particle (both Northern "nhé" and Southern "nha" pass!).',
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
            'In Vietnamese, adding "ạ" at the end of a greeting (Chào anh ạ, Chào chị ạ) signals warmth and respect toward someone older than you. In Southern Vietnam, starting with "Dạ" (Dạ, chào chị) carries the same polite warmth.',
          dos_and_donts: [
            { kind: 'do', text_en: 'Add "ạ" at the end when greeting someone older than you.' },
            { kind: 'do', text_en: 'Use "nhé" (North) or "nha" (South) warmly with friends.' },
            { kind: 'dont', text_en: 'Avoid casual slang pronouns with elders or strangers.' },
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
    titleEn: 'Ordering Coffee in Hanoi & Saigon',
    titleVi: 'Gọi cà phê ở Hà Nội và Sài Gòn',
    descriptionEn:
      'Order cà phê sữa đá, customize sugar level, and practice real street café conversations.',
    estimatedMinutes: 10,
    xpReward: 35,
    activities: [
      {
        id: '44444444-4444-4444-8444-444444444401',
        schema_version: 1,
        activity_type: 'flashcard',
        title_en: 'Café Essentials',
        instructions_en: 'Compare North & South café phrases.',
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
        instructions_en: 'Listen to the barista and record your order!',
        is_required: true,
        estimated_seconds: 120,
        payload: {
          scenario_en: 'Order an iced milk coffee with less sugar at a local café.',
          ai_enabled_flag: false,
          turns: [
            {
              partner_line_vi: 'Chào bạn! Hôm nay bạn uống gì ạ?',
              prompt_hint_en: 'Order one iced milk coffee with less sugar.',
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
        instructions_en: 'Select "cốc" (North) or "ly" (South) for a glass of coffee.',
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
    titleEn: 'Navigating Streets & Asking Directions',
    titleVi: 'Hỏi đường và chỉ đường',
    descriptionEn:
      'Give and follow street directions confidently across Hanoi and Ho Chi Minh City.',
    estimatedMinutes: 10,
    xpReward: 40,
    activities: [
      {
        id: '55555555-5555-4555-8555-555555555501',
        schema_version: 1,
        activity_type: 'flashcard',
        title_en: 'Direction Verbs',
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
        instructions_en: 'Choose the verb for "turn" ("rẽ" in North or "quẹo" in South).',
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

export function formatAccentLabel(accent: VietnameseAccent): string {
  if (accent === 'south') return 'Southern (HCMC)';
  if (accent === 'north') return 'Northern (Hanoi)';
  return 'Neutral';
}
