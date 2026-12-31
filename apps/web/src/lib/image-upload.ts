export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
export const IMAGE_SIZE_MESSAGE = 'Choose an image no larger than 5 MB.';

export function imageFileError(file: Pick<File, 'size' | 'type'>): string {
  if (!file.size) return 'Choose a non-empty image.';
  if (file.size > MAX_IMAGE_BYTES) return IMAGE_SIZE_MESSAGE;
  if (!IMAGE_TYPES.includes(file.type)) return 'Choose a JPEG, PNG, WebP or GIF image.';
  return '';
}
