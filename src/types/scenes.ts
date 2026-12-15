export type SceneId =
  | 'intro'
  | 'birthday-room'
  | 'gift'
  | 'memories'
  | 'wishes'
  | 'cake'
  | 'finale';

export interface SceneMeta {
  id: SceneId;
  path: `/${SceneId}`;
  label: string;
  shortLabel: string;
}

export const SCENES: SceneMeta[] = [
  { id: 'intro', path: '/intro', label: 'The Dark Room', shortLabel: 'Intro' },
  { id: 'birthday-room', path: '/birthday-room', label: 'Birthday Room', shortLabel: 'Room' },
  { id: 'gift', path: '/gift', label: 'The Gift', shortLabel: 'Gift' },
  { id: 'memories', path: '/memories', label: 'Memory Gallery', shortLabel: 'Memories' },
  { id: 'wishes', path: '/wishes', label: 'Wishes Universe', shortLabel: 'Wishes' },
  { id: 'cake', path: '/cake', label: 'Birthday Cake', shortLabel: 'Cake' },
  { id: 'finale', path: '/finale', label: 'Final Surprise', shortLabel: 'Finale' },
];

export function pathToSceneId(pathname: string): SceneId {
  const clean = pathname.replace(/\/+$/, '') || '/intro';
  const match = SCENES.find((s) => s.path === clean);
  return match ? match.id : 'intro';
}
