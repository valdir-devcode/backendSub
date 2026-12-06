export interface UpdateUserProfileInputDTO {
  userId: string;
  currentPassword: string;
  nomeGlobal?: string;
  newPassword?: string;
}