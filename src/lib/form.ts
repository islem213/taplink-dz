export type FormState = {
  ok?: boolean;
  error?: string;
  message?: string;
};

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
export const IMAGE_ACCEPT =
  "image/jpeg,image/png,image/webp,image/gif,image/avif";
