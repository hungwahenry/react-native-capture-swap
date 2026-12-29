export type Post = {
  id: string;
  author: string;
  handle: string;
  avatarColor: string;
  minutesAgo: number;
  text: string;
  image?: { color: string; caption: string };
  replies: number;
  likes: number;
};

export const POSTS: Post[] = [
  {
    id: '1',
    author: 'Amara Okafor',
    handle: 'amara',
    avatarColor: '#F76B15',
    minutesAgo: 2,
    text: 'Take a screenshot of this feed. Every ⋯ menu shows up as the app logo in the capture.',
    replies: 4,
    likes: 31,
  },
  {
    id: '2',
    author: 'Leo Brandt',
    handle: 'leobuilds',
    avatarColor: '#3E63DD',
    minutesAgo: 14,
    text: 'Shipped the new onboarding flow today. Three screens instead of seven, and nobody misses the other four.',
    replies: 12,
    likes: 208,
  },
  {
    id: '3',
    author: 'Priya Nair',
    handle: 'priya.codes',
    avatarColor: '#8E4EC6',
    minutesAgo: 37,
    text: 'Morning light over the harbour.',
    image: { color: '#FFB224', caption: 'harbour.jpg' },
    replies: 3,
    likes: 96,
  },
  {
    id: '4',
    author: 'Tomás Ruiz',
    handle: 'tomasr',
    avatarColor: '#30A46C',
    minutesAgo: 58,
    text: 'Hot take: the best performance optimisation is deleting the feature nobody uses.',
    replies: 41,
    likes: 512,
  },
  {
    id: '5',
    author: 'Mei Lin',
    handle: 'meilin',
    avatarColor: '#E54666',
    minutesAgo: 75,
    text: 'Finally finished the hand-bound notebook. 96 pages, waxed linen thread.',
    image: { color: '#AD7F58', caption: 'notebook.jpg' },
    replies: 9,
    likes: 143,
  },
  {
    id: '6',
    author: 'Kwame Mensah',
    handle: 'kwame',
    avatarColor: '#0091FF',
    minutesAgo: 120,
    text: 'Reminder that your future self reads your commit messages. Be kind to them.',
    replies: 6,
    likes: 77,
  },
  {
    id: '7',
    author: 'Sofia Rossi',
    handle: 'sofiar',
    avatarColor: '#D6409F',
    minutesAgo: 180,
    text: 'Made fresh pasta for the first time. The kitchen will never recover.',
    image: { color: '#F5D90A', caption: 'pasta.jpg' },
    replies: 15,
    likes: 260,
  },
  {
    id: '8',
    author: 'Jonah Weiss',
    handle: 'jonahw',
    avatarColor: '#12A594',
    minutesAgo: 240,
    text: 'Day 30 of learning the cello. My neighbours have started leaving notes. Encouraging ones, mostly.',
    replies: 22,
    likes: 189,
  },
  {
    id: '9',
    author: 'Ada Mwangi',
    handle: 'ada.m',
    avatarColor: '#6E56CF',
    minutesAgo: 320,
    text: 'Trail run before the rain. Worth every muddy step.',
    image: { color: '#46A758', caption: 'trail.jpg' },
    replies: 5,
    likes: 88,
  },
  {
    id: '10',
    author: 'Ravi Patel',
    handle: 'ravip',
    avatarColor: '#F76808',
    minutesAgo: 410,
    text: 'If your standup takes longer than your build, something has gone wrong with one of them.',
    replies: 30,
    likes: 341,
  },
  {
    id: '11',
    author: 'Elena Novak',
    handle: 'elena',
    avatarColor: '#0D74CE',
    minutesAgo: 520,
    text: 'Library haul for the long weekend. Four novels, zero plans.',
    replies: 8,
    likes: 120,
  },
  {
    id: '12',
    author: 'Sam Carter',
    handle: 'samc',
    avatarColor: '#E5484D',
    minutesAgo: 700,
    text: 'Night market dumplings, round two.',
    image: { color: '#CA244D', caption: 'dumplings.jpg' },
    replies: 11,
    likes: 175,
  },
];

export function formatAge(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  return hours < 24 ? `${hours}h` : `${Math.floor(hours / 24)}d`;
}
