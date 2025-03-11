import { Routes } from '@angular/router';

import { HelloWorldComponent } from './components/hello-world/hello-world.component';
import { RegistrationComponent } from './components/registration/registration.component';

export const routes: Routes = [
    { path: '', component: HelloWorldComponent },
    { path: 'registration', component: RegistrationComponent },
];
