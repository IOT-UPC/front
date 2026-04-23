
const routes = [
  { path: 'login', component: LoginComponent },
  { path: 'patients', loadChildren: () => import('./patients/patients.module').then(m => m.PatientsModule) }
];


const routes = [
  { path: 'login', component: LoginComponent },
  { path: 'patients', loadChildren: () => import('./patients/patients.module').then(m => m.PatientsModule) }
];

