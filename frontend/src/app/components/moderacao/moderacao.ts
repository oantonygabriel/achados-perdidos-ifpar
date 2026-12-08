import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ItemService } from '../../services/item';
import { Item } from '../../models/item.model';

@Component({
  selector: 'app-moderacao',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './moderacao.html'
})
export class Moderacao implements OnInit {
  pendentes: Item[] = [];

  constructor(
    public itemService: ItemService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.carregarPendentes();
  }

  carregarPendentes(): void {
    this.itemService.listarPendentes().subscribe(dados => {
      this.pendentes = dados;
      this.cdr.detectChanges();
    });
  }

  aprovar(id: number): void {
    this.itemService.aprovar(id).subscribe(() => {
      alert('Anúncio aprovado! Agora está visível no mural.');
      this.carregarPendentes();
    });
  }

  rejeitar(id: number): void {
    if (confirm('Rejeitar e excluir este anúncio?')) {
      this.itemService.excluir(id).subscribe(() => this.carregarPendentes());
    }
  }
}
