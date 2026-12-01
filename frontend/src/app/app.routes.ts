import { Routes } from '@angular/router';
import { Home } from './components/home/home';
import { Cadastro } from './components/cadastro/cadastro';
import { Detalhes } from './components/detalhes/detalhes';
import { Moderacao } from './components/moderacao/moderacao';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'cadastrar', component: Cadastro },
  { path: 'editar/:id', component: Cadastro },
  { path: 'detalhes/:id', component: Detalhes },
  { path: 'moderacao', component: Moderacao }
];