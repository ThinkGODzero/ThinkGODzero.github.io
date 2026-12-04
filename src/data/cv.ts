import type { BiText } from '@/i18n/locale';

export interface CvEntry {
  title: BiText;
  org: BiText;
  period: BiText;
  detail?: BiText;
}

export const CV_PROFILE = {
  name: { en: 'Duhyeon Kim', ko: '김두현' },
  summary: {
    en: 'Researching RF and antenna architectures at the intersection of Antenna-in-Package (heterogeneous materials & vertical integration), radar systems, and AI-assisted co-design.',
    ko: 'RF 및 안테나 전공을 중심으로 패키지 집적 안테나(신소재·플랫폼 이종결합), 레이더 시스템, AI 기반 공동 설계를 융합한 차세대 시스템 아키텍처를 연구합니다.',
  },
  interests: [
    { en: 'Antenna-in-Package (AiP) & Heterogeneous Integration', ko: '패키지 집적 안테나(AiP) 및 이종결합' },
    { en: 'Phased-Array & Radar System Architecture', ko: '위상배열 및 레이더 시스템 아키텍처' },
    { en: 'AI-Driven EM Surrogate Modeling & Inverse Design', ko: 'AI 기반 전자기 대리 모델 및 역설계' },
    { en: 'Electromagnetism, Microwave Theory & Quantum Optics', ko: '전자기학 · 마이크로파 이론 · 양자광학' },
    { en: 'mmWave & Sub-THz Antennas', ko: '밀리미터파 및 서브테라헤르츠 안테나' },
    { en: 'ISAC', ko: 'ISAC (통신·센싱 통합 시스템)' },
  ] as BiText[],
  education: [] as CvEntry[],
  experience: [] as CvEntry[],
  skills: [
    {
      group: { en: 'Electromagnetics & RF', ko: '전자기 · RF 설계' },
      items: 'Antenna-in-Package, Phased Array, Transmission Lines, S-Parameters, Matching Networks',
    },
    {
      group: { en: 'AI & Scientific Computing', ko: 'AI · 수치 해석' },
      items: 'Python, Surrogate Modeling, Optimization Loops, Numerical Electromagnetics',
    },
  ],
};
