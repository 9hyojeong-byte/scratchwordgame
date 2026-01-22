
import { LevelConfig } from './types';

export const COLORS = [
  'bg-pink-300', 'bg-blue-300', 'bg-green-300', 'bg-yellow-300', 
  'bg-purple-300', 'bg-orange-300', 'bg-teal-300', 'bg-indigo-300'
];

export const VOCABULARY: LevelConfig[] = [
  {
    gridSize: 8,
    words: [
      { en: 'ADVICE', ko: '조언', pos: 'noun' }, { en: 'BELIEVE', ko: '믿다', pos: 'verb' },
      { en: 'CHANCE', ko: '기회', pos: 'noun' }, { en: 'DECIDE', ko: '결정하다', pos: 'verb' },
      { en: 'EFFORT', ko: '노력', pos: 'noun' }
    ]
  },
  {
    gridSize: 8,
    words: [
      { en: 'LESSON', ko: '교훈', pos: 'noun' }, { en: 'MEMORY', ko: '기억', pos: 'noun' },
      { en: 'NOTICE', ko: '알아차리다', pos: 'verb' }, { en: 'OBJECT', ko: '물건', pos: 'noun' },
      { en: 'PERMIT', ko: '허가하다', pos: 'verb' }
    ]
  },
  {
    gridSize: 9,
    words: [
      { en: 'ABILITY', ko: '능력', pos: 'noun' }, { en: 'BRAVELY', ko: '용감하게', pos: 'adv' },
      { en: 'CLIMATE', ko: '기후', pos: 'noun' }, { en: 'DISPLAY', ko: '전시하다', pos: 'verb' },
      { en: 'EXPLAIN', ko: '설명하다', pos: 'verb' }
    ]
  },
  {
    gridSize: 9,
    words: [
      { en: 'KITCHEN', ko: '부엌', pos: 'noun' }, { en: 'LIBRARY', ko: '도서관', pos: 'noun' },
      { en: 'MESSAGE', ko: '메시지', pos: 'noun' }, { en: 'NATURAL', ko: '자연의', pos: 'adj' },
      { en: 'OPINION', ko: '의견', pos: 'noun' }
    ]
  },
  {
    gridSize: 10,
    words: [
      { en: 'ANCIENT', ko: '고대의', pos: 'adj' }, { en: 'BALANCE', ko: '균형', pos: 'noun' },
      { en: 'COLLECT', ko: '수집하다', pos: 'verb' }, { en: 'DESERVE', ko: '할 가치가 있다', pos: 'verb' },
      { en: 'EVIDENCE', ko: '증거', pos: 'noun' }
    ]
  },
  {
    gridSize: 10,
    words: [
      { en: 'KNOWLEDGE', ko: '지식', pos: 'noun' }, { en: 'LOCATION', ko: '장소', pos: 'noun' },
      { en: 'MATERIAL', ko: '재료', pos: 'noun' }, { en: 'NEGATIVE', ko: '부정적인', pos: 'adj' },
      { en: 'OFFICIAL', ko: '공식적인', pos: 'adj' }
    ]
  },
  {
    gridSize: 11,
    words: [
      { en: 'ATTITUDE', ko: '태도', pos: 'noun' }, { en: 'BENEFIT', ko: '이익', pos: 'noun' },
      { en: 'COMPLETE', ko: '완성하다', pos: 'verb' }, { en: 'DISTANCE', ko: '거리', pos: 'noun' },
      { en: 'EVERYWHERE', ko: '어디나', pos: 'adv' }
    ]
  },
  {
    gridSize: 11,
    words: [
      { en: 'MOVEMENT', ko: '움직임', pos: 'noun' }, { en: 'NEGATIVE', ko: '부정적인', pos: 'adj' },
      { en: 'OPPOSITE', ko: '반대의', pos: 'adj' }, { en: 'PRACTICE', ko: '연습하다', pos: 'verb' },
      { en: 'QUALITY', ko: '품질', pos: 'noun' }
    ]
  },
  {
    gridSize: 12,
    words: [
      { en: 'ADVENTURE', ko: '모험', pos: 'noun' }, { en: 'BEAUTIFUL', ko: '아름다운', pos: 'adj' },
      { en: 'CHALLENGE', ko: '도전', pos: 'noun' }, { en: 'DIFFERENT', ko: '다른', pos: 'adj' },
      { en: 'EDUCATION', ko: '교육', pos: 'noun' }
    ]
  },
  {
    gridSize: 12,
    words: [
      { en: 'LITERATURE', ko: '문학', pos: 'noun' }, { en: 'MOUNTAIN', ko: '산', pos: 'noun' },
      { en: 'NEIGHBOR', ko: '이웃', pos: 'noun' }, { en: 'OPPORTUNITY', ko: '기회', pos: 'noun' },
      { en: 'PARTICULAR', ko: '특별한', pos: 'adj' }
    ]
  }
];
