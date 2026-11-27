export interface AuthUserDto {
  id: string;
  email: string;
  name: string | null;
  createdAt: string;
}

export interface AuthResponseDto {
  accessToken: string;
  user: AuthUserDto;
}
