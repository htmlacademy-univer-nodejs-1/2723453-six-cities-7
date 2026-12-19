export const UserValidation = {
  NameMinLength: 1,
  NameMaxLength: 15,
  PasswordMinLength: 6,
  PasswordMaxLength: 12,
} as const;

export const DEFAULT_AVATAR_FILE_NAME = 'default-avatar.jpg';
export const EMAIL_REGEX = /^[^\s@]+@(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/;
