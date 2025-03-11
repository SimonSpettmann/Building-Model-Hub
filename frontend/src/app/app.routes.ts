import { Routes } from '@angular/router';

import { HelloWorldComponent } from './components/hello-world/hello-world.component';
import { RegistrationComponent } from './components/registration/registration.component';
import { LoginComponent } from './components/login/login.component';
import { LogoutComponent } from './components/logout/logout.component';
import { AuthGuard } from './guards/auth.guard';

export const routes: Routes = [
    {
        path: '',
        canActivate: [AuthGuard],
        children: [
            // Protected routes go here
            { path: '', component: HelloWorldComponent },
        ]
    },
    // Unprotected routes go here
    { path: 'registration', component: RegistrationComponent },
    { path: 'login', component: LoginComponent },
    { path: 'logout', component: LogoutComponent },
];
