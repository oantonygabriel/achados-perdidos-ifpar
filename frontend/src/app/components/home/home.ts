import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ItemService } from '../../services/item';
import { Item } from '../../models/item.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './home.html'
})
export class Home implements OnInit {
  itens: Item[] = [];
  busca: string = '';
  filtroTipo: string = '';

  constructor(
    public itemService: ItemService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.carregarItens();
  }

  carregarItens(): void {
    this.itemService.listarAprovados(this.busca, this.filtroTipo).subscribe(dados => {
      this.itens = dados;
      this.cdr.detectChanges();
    });
  }
}
