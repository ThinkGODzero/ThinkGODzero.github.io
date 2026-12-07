export type Locale = 'en' | 'ko';

export interface BiText {
  en: string;
  ko: string;
}

export type TopicSlug = 'antenna-in-package' | 'radar-system' | 'ai-co-design';
export type StudySubjectSlug =
  | 'electromagnetism'
  | 'antenna-theory'
  | 'microwave-theory'
  | 'quantum-optics'
  | 'ai';

export interface TopicMeta {
  slug: TopicSlug;
  index: string;
  image: string;
  title: BiText;
  summary: BiText;
  scope: BiText;
}

export interface StudySubjectMeta {
  slug: StudySubjectSlug;
  accent: 'cyan' | 'blue' | 'gold' | 'violet' | 'teal';
  formula: string;
  title: BiText;
  summary: BiText;
  lead: BiText;
}

export const SITE = {
  brand: { en: 'Duhyeon Kim', ko: '김두현' },
  footerBrand: { en: 'Duhyeon Kim · Pioneer', ko: '김두현 · Pioneer' },
  githubUrl: 'https://github.com/ThinkGODzero',
  linkedinUrl: 'https://www.linkedin.com/in/alex-pioneer',
};

export const TOPICS: TopicMeta[] = [
  {
    slug: 'antenna-in-package',
    index: '01',
    image: '/images/topics/antenna-in-package.jpg',
    title: { en: 'Antenna-in-Package', ko: '패키지 집적 안테나 (AiP)' },
    summary: {
      en: 'Integrating radiators, heterogeneous substrates, and vertical vias in a single package.',
      ko: '방사 소자, 이종 기판, 수직 비아 급전 구조를 하나의 패키지에 집적합니다.',
    },
    scope: {
      en: 'Heterogeneous substrate stacking, vertical via transitions, broadband matching, and co-packaged radiating arrays for mmWave and next-generation RF platforms.',
      ko: '이종 기판 적층, 수직 비아(Via) 천이 구조, 광대역 임피던스 정합 및 밀리미터파·차세대 RF 플랫폼을 위한 패키지 집적 방사 구조를 다룹니다.',
    },
  },
  {
    slug: 'radar-system',
    index: '02',
    image: '/images/topics/radar-system.jpg',
    title: { en: 'Radar System', ko: '레이더 시스템' },
    summary: {
      en: 'Shaping array beams and interpreting the echoes they return.',
      ko: '배열 안테나의 빔을 형성하고 반사 신호를 시스템 관점에서 해석합니다.',
    },
    scope: {
      en: 'Phased-array beamforming, RF front-end co-design, waveform modeling, and sensing system architectures bridging electromagnetics and signal interpretation.',
      ko: '위상배열 빔포밍, RF 프론트엔드 공동 설계, 파형 모델링 및 전자기학과 신호 해석을 연결하는 센싱 시스템 아키텍처를 연구합니다.',
    },
  },
  {
    slug: 'ai-co-design',
    index: '03',
    image: '/images/topics/ai-co-design.jpg',
    title: { en: 'AI Co-design', ko: 'AI 공동 설계' },
    summary: {
      en: 'Linking electromagnetic response to learning-based design optimization.',
      ko: '전자기 응답과 학습 기반 모델 최적화를 하나의 설계 루프로 연결합니다.',
    },
    scope: {
      en: 'Fast electromagnetic surrogate models, inverse geometry synthesis, and physics-aware co-design loops that accelerate RF and antenna architecture discovery.',
      ko: '고속 전자기 대리 모델(Surrogate model), 역설계 형상 합성, 물리 기반 공동 설계 루프를 통해 새로운 RF·안테나 아키텍처 탐색을 가속합니다.',
    },
  },
];

export const STUDY_SUBJECTS: StudySubjectMeta[] = [
  {
    slug: 'electromagnetism',
    accent: 'cyan',
    formula: '∇ × E = −∂B/∂t',
    title: { en: 'Electromagnetism', ko: '전자기학' },
    summary: {
      en: 'How electric and magnetic fields evolve and couple.',
      ko: '전기장과 자기장이 변화하고 서로 결합하는 원리를 정리합니다.',
    },
    lead: {
      en: 'Foundational notes on Maxwell’s equations, boundary conditions, wave propagation, and guided media.',
      ko: '맥스웰 방정식, 경계 조건, 파동 전파 및 도파 매질에 관한 기초 이론 노트 아카이브입니다.',
    },
  },
  {
    slug: 'antenna-theory',
    accent: 'blue',
    formula: 'AF(θ) · D(θ, φ)',
    title: { en: 'Antenna Theory', ko: '안테나 이론' },
    summary: {
      en: 'Radiation patterns, polarization, and directivity.',
      ko: '방사 패턴, 편파, 지향성 및 배열 인자의 원리를 정리합니다.',
    },
    lead: {
      en: 'Study notes covering radiating apertures, phased arrays, mutual coupling, and radiation efficiency.',
      ko: '방사 개구면, 위상 배열, 상호 결합 및 방사 효율에 관한 안테나 이론 노트 아카이브입니다.',
    },
  },
  {
    slug: 'microwave-theory',
    accent: 'gold',
    formula: 'Γ = (z − 1) / (z + 1)',
    title: { en: 'Microwave Theory', ko: '마이크로파 이론' },
    summary: {
      en: 'Impedance, reflection, and matching on a Smith chart.',
      ko: '전송선로, 산란 행렬(S-parameter), 스미스 차트 정합을 정리합니다.',
    },
    lead: {
      en: 'Notes on transmission lines, scattering parameters, resonators, transitions, and passive RF networks.',
      ko: '전송선로, 산란 파라미터, 공진기, 수직 천이 및 수동 RF 회로망에 관한 정리 노트입니다.',
    },
  },
  {
    slug: 'quantum-optics',
    accent: 'violet',
    formula: 'Ĥ = ħω(a†a + ½)',
    title: { en: 'Quantum Optics', ko: '양자광학' },
    summary: {
      en: 'Light confined in a cavity and its interaction with matter.',
      ko: '공진기에 갇힌 빛의 모드와 빛-물질 상호작용을 정리합니다.',
    },
    lead: {
      en: 'Notes on quantized electromagnetic modes, optical cavities, coherence, and light–matter coupling.',
      ko: '양자화된 전자기 모드, 광 공진기, 결맞음 및 빛-물질 상호작용에 관한 공부 노트 아카이브입니다.',
    },
  },
  {
    slug: 'ai',
    accent: 'teal',
    formula: 'θ ← θ − η∇L',
    title: { en: 'AI', ko: 'AI' },
    summary: {
      en: 'Neural architectures, surrogate modeling, and optimization.',
      ko: '신경망 구조, 대리 모델링 및 최적화 기초 이론을 정리합니다.',
    },
    lead: {
      en: 'Study notes on deep learning architectures, backpropagation, surrogate modeling, and physics-informed AI.',
      ko: '딥러닝 구조, 역전파, 대리 모델 및 물리 기반 AI에 관한 공부 노트 아카이브입니다.',
    },
  },
];

export function formatDate(date: Date): BiText {
  const en = new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);

  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return { en, ko: `${y}.${m}.${d}` };
}
