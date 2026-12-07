import { NoteWithTags } from '../types';

export const MOCK_NOTES: NoteWithTags[] = [
  {
    id: '1',
    ayahText: 'فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ',
    surahName: 'البقرة',
    ayahNumber: 152,
    text: 'تأمل في معنى الذكر والشكر وأثرهما على طمأنينة القلب.',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    tags: [{ id: 't1', name: 'الشكر' }],
  },
  {
    id: '2',
    text: 'تأمل في معنى الذكر والشكر ، وأثرهما تقص إلى نحر طمأنينة القلب.',
    createdAt: Date.now() - 1000,
    updatedAt: Date.now() - 1000,
    tags: [{ id: 't2', name: 'الخشوع' }],
  },
  {
    id: '3',
    text: 'تأمل في معنى الدل الشكر واشكر من على حسوم على طمأنينة القلب.',
    createdAt: Date.now() - 2000,
    updatedAt: Date.now() - 2000,
    tags: [{ id: 't3', name: 'الابتلاء' }],
  }
];