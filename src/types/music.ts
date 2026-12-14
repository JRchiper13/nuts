export type LyricSceneId =
  | 'intro'
  | 'eyes'
  | 'sound'
  | 'smoke'
  | 'heart'
  | 'bus'
  | 'orbit'
  | 'outro';

export interface LyricLine {
  time: number;
  text: string;
  scene: LyricSceneId;
  sceneLabel: string;
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  audioUrl: string;
  lyrics: LyricLine[];
}
