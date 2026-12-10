import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { AboutUs } from './pages/about-us/about-us';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { Cart } from './pages/cart/cart';
import { Catalog } from './pages/catalog/catalog';
import { CreateComputer } from './pages/create-computer/create-computer';
import { ComputerDetails } from './pages/computer-details/computer-details';
import { ComputerEdit } from './pages/computer-edit/computer-edit';
import { adminGuard } from './guards/admin-guard';
import { UserDetails } from './pages/user-details/user-details';
import { authorizedGuard } from './guards/authorized-guard';
import { AdminPanel } from './pages/admin-panel/admin-panel';

export const routes: Routes = [
    { path: '', component: Home },
    { path: 'about-us', component: AboutUs },
    { path: 'login', component: Login },
    { path: 'register', component: Register },
    { path: 'cart', component: Cart },
    { path: 'catalog', component: Catalog },
    { path: 'create-computer', component: CreateComputer, canMatch: [adminGuard] },
    { path: 'computer-details/:id', component: ComputerDetails },
    { path: 'computer-edit/:id', component: ComputerEdit, canMatch: [adminGuard] },
    { path: 'user-details', canMatch: [authorizedGuard], component: UserDetails },
    { path: 'admin-panel', component: AdminPanel, canMatch: [adminGuard] }
];
