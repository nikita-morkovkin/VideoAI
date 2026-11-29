'use client';

import { Alert, AlertDescription } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { useAuthForm } from '@/hooks/useAuthForm.hook';
import { Film, Loader2 } from 'lucide-react';

const AuthScreen = () => {
  const { mode, serverError, isSubmitting, register, errors, handleModeChange, handleFormSubmit } =
    useAuthForm();

  const isLoginMode = mode === 'login';
  const titleText = isLoginMode ? 'Вход в аккаунт' : 'Создание аккаунта';
  const descriptionText = isLoginMode
    ? 'Войдите, чтобы собирать фирменные вертикальные ролики'
    : 'Зарегистрируйтесь для доступа к библиотеке шаблонов и рендеру';
  const submitLabel = isLoginMode ? 'Войти' : 'Зарегистрироваться';
  const passwordAutoComplete = isLoginMode ? 'current-password' : 'new-password';
  const switchPromptText = isLoginMode ? 'Нет аккаунта?' : 'Уже есть аккаунт?';
  const switchActionText = isLoginMode ? 'Создай' : 'Войти';

  const handleToggleMode = (): void => {
    const nextMode = isLoginMode ? 'register' : 'login';

    handleModeChange(nextMode);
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
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl">{titleText}</CardTitle>
            <CardDescription>{descriptionText}</CardDescription>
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

          <CardFooter className="justify-center border-t border-border/60 pt-4">
            <p className="text-sm text-muted-foreground">
              {switchPromptText}{' '}
              <button
                type="button"
                onClick={handleToggleMode}
                className="font-medium text-foreground underline underline-offset-4 transition-opacity hover:opacity-80"
              >
                {switchActionText}
              </button>
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default AuthScreen;
