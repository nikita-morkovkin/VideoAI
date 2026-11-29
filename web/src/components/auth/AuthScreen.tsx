'use client';

import { useAuthForm } from '@/hooks/useAuthForm.hook';
import { Film, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '../ui/Alert';
import { Button } from '../ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/Card';
import { Input } from '../ui/Input';
import { Label } from '../ui/Label';

const AuthScreen = () => {
  const { mode, serverError, isSubmitting, register, errors, handleModeChange, handleFormSubmit } =
    useAuthForm();

  const isLoginMode = mode === 'login';
  const titleText = isLoginMode ? 'Вход в VideoAI' : 'Создание аккаунта';
  const descriptionText = isLoginMode
    ? 'Войдите, чтобы собирать фирменные вертикальные ролики'
    : 'Зарегистрируйтесь для доступа к библиотеке шаблонов и рендеру';
  const submitLabel = isLoginMode ? 'Войти' : 'Зарегистрироваться';
  const loginTabVariant = isLoginMode ? 'default' : 'ghost';
  const registerTabVariant = isLoginMode ? 'ghost' : 'default';
  const passwordAutoComplete = isLoginMode ? 'current-password' : 'new-password';

  const handleSelectLogin = (): void => {
    handleModeChange('login');
  };

  const handleSelectRegister = (): void => {
    handleModeChange('register');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-card">
            <Film className="h-5 w-5 text-foreground" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">VideoAI</h1>
          <p className="text-sm text-muted-foreground">
            Конструктор вертикальных видеороликов 9:16
          </p>
        </div>

        <Card className="border-border bg-card">
          <CardHeader className="space-y-4">
            <div className="grid grid-cols-2 gap-1 rounded-lg border border-border bg-background p-1">
              <Button type="button" size="sm" variant={loginTabVariant} onClick={handleSelectLogin}>
                Вход
              </Button>
              <Button
                type="button"
                size="sm"
                variant={registerTabVariant}
                onClick={handleSelectRegister}
              >
                Регистрация
              </Button>
            </div>
            <div className="space-y-1">
              <CardTitle className="text-lg">{titleText}</CardTitle>
              <CardDescription>{descriptionText}</CardDescription>
            </div>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleFormSubmit} className="space-y-4" noValidate>
              {!isLoginMode && (
                <div className="space-y-2">
                  <Label htmlFor="auth-name">Имя</Label>
                  <Input
                    id="auth-name"
                    type="text"
                    placeholder="Анна Смирнова"
                    autoComplete="name"
                    {...register('name')}
                  />
                  {errors.name?.message && (
                    <p className="text-xs text-destructive">{errors.name.message}</p>
                  )}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="auth-email">Email</Label>
                <Input
                  id="auth-email"
                  type="email"
                  placeholder="name@school.ru"
                  autoComplete="email"
                  {...register('email')}
                />
                {errors.email?.message && (
                  <p className="text-xs text-destructive">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="auth-password">Пароль</Label>
                <Input
                  id="auth-password"
                  type="password"
                  placeholder="Минимум 6 символов"
                  autoComplete={passwordAutoComplete}
                  {...register('password')}
                />
                {errors.password?.message && (
                  <p className="text-xs text-destructive">{errors.password.message}</p>
                )}
              </div>

              {serverError && (
                <Alert variant="destructive">
                  <AlertDescription>{serverError}</AlertDescription>
                </Alert>
              )}

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {submitLabel}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AuthScreen;
