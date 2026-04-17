export type MediaType = 'image' | 'video';

export interface MediaItem {
  id: string;
  type: MediaType;
  title: string;
  /** Either a remote URL or a data URL (base64) */
  src: string;
  /** Optional thumbnail for videos */
  thumbnail?: string;
  /** Monetized link (e.g., ShrinkMe). User goes here first, then to src */
  monetizedUrl?: string;
  /** Final direct download URL (may equal src) */
  downloadUrl: string;
  createdAt: number;
}
