import { Route } from '@angular/router';
import { AuthLayout } from './layout/auth-layout';
import { DashboardLayout } from './layout/dashboard-layout/dashboard-layout';
import { authGuard } from './core/guards/auth-guard';
import { guestGuard } from './core/guards/guest-guard';

export const appRoutes: Route[] = [
   {
    path: '',
    component: AuthLayout,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'login'
      },
      {
        path: 'login',
        canActivate: [guestGuard],
        loadComponent: () =>
          import('./features/auth/login/login')
            .then(m => m.Login)
      },
      {
        path: 'register',
        canActivate: [guestGuard],
        loadComponent: () =>
          import('./features/auth/register/register')
            .then(m => m.Register)
      },
      {
        path: 'forgot-password',
        loadComponent: () =>
          import('./features/auth/forgot-password/forgot-password')
            .then(m => m.ForgotPassword)
      },

      {
        path: 'password-reset-sent',
        loadComponent: () =>
        import('./features/auth/password-reset-sent/password-reset-sent')
        .then(m => m.PasswordResetSent)
      },
      {
        path: 'reset-password',
        loadComponent: () =>
        import('./features/auth/reset-password/reset-password')
        .then(m => m.ResetPassword)
      }

    ]
  },
  {
    path: '',
    component: DashboardLayout,
     canActivate: [authGuard],
     canActivateChild: [authGuard],
    children: [
      {
        path: 'diplomas',
        loadComponent: () =>
          import('./features/deplomas/diploma-list/diploma-test')
            .then(m => m.DiplomaTest)
      },
    {
      path: 'diplomas/:id/exams',
      loadComponent: () =>
        import('./features/exams/exam-list/exam-list')
          .then(m => m.ExamList)
    },
    {
      path: 'exams/:id/questions',
      loadComponent: () =>
      import('./features/exams/exam-questions/exam-questions')
      .then(m => m.ExamQuestions)
    }
    ]
  },
  {
    path: '**',
    redirectTo: 'login'
  }

];
