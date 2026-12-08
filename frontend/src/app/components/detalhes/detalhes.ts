import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ItemService } from '../../services/item';
import { Item } from '../../models/item.model';

@Component({
  selector: 'app-detalhes',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './detalhes.html'
})
export class Detalhes implements OnInit {
  item?: Item;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    public itemService: ItemService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.carregarItem(id);
  }

  carregarItem(id: number): void {
    this.itemService.buscarPorId(id).subscribe(dados => {
      this.item = dados;
      this.cdr.detectChanges();
    });
  }

  marcarDevolvido(): void {
    if (this.item?.id && confirm('Confirmar que este objeto foi devolvido ao proprietário?')) {
      this.itemService.marcarDevolvido(this.item.id).subscribe(() => {
        this.carregarItem(this.item!.id!);
      });
    }
  }

  excluir(): void {
    if (this.item?.id && confirm('Tem certeza que deseja excluir este anúncio?')) {
      this.itemService.excluir(this.item.id).subscribe(() => {
        this.router.navigate(['/']);
      });
    }
  }
}
