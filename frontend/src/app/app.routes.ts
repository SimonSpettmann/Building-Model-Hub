import { Routes } from '@angular/router';

import { HelloWorldComponent } from './views/hello-world/hello-world.component';
import { RegistrationComponent } from './views/registration/registration.component';
import { LoginComponent } from './views/login/login.component';
import { LogoutComponent } from './views/logout/logout.component';
import { AuthGuard } from './guards/auth.guard';
import { DashboardComponent } from './views/dashboard/dashboard.component';
import { UploadComponent } from './views/upload/upload.component';

export const routes: Routes = [
    {
        path: '',
        canActivate: [AuthGuard],
        children: [
            // Protected routes go here
            { path: '', component: DashboardComponent },
            {
                path: 'building/:id',
                loadChildren: () =>
                    import('./views/building/building.routes').then(m => m.routes),
            },
            {
                path: 'building',
                loadChildren: () =>
                    import('./views/building/building.routes').then(m => m.routes),
            },
            { path: 'upload', component: UploadComponent },
        ]
    },
    // Unprotected routes go here
    { path: 'hello-world', component: HelloWorldComponent },
    { path: 'registration', component: RegistrationComponent },
    { path: 'login', component: LoginComponent },
    { path: 'logout', component: LogoutComponent },
];
