import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ItemService } from '../../services/item';
import { Item } from '../../models/item.model';

@Component({
  selector: 'app-cadastro',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cadastro.html'
})
export class Cadastro implements OnInit {
  item: Item = { nome: '', descricao: '', local: '', data: '', tipo: 'perdido' };
  arquivoSelecionado: File | null = null;
  editandoId: number | null = null;

  constructor(
    private itemService: ItemService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.editandoId = Number(id);
      this.itemService.buscarPorId(this.editandoId).subscribe(dados => this.item = dados);
    }
  }

  onFileSelected(event: any): void {
    this.arquivoSelecionado = event.target.files[0];
  }

  salvar(): void {
    if (this.editandoId) {
      this.itemService.editar(this.editandoId, this.item).subscribe(() => {
        alert('Anúncio atualizado com sucesso!');
        this.router.navigate(['/detalhes', this.editandoId]);
      });
    } else {
      const formData = new FormData();
      formData.append('nome', this.item.nome);
      formData.append('descricao', this.item.descricao);
      formData.append('local', this.item.local);
      formData.append('data', this.item.data);
      formData.append('tipo', this.item.tipo);
      if (this.arquivoSelecionado) {
        formData.append('foto', this.arquivoSelecionado);
      }

      this.itemService.cadastrar(formData).subscribe(() => {
        alert('Cadastro enviado! Ele aparecerá no mural assim que um moderador aprovar.');
        this.router.navigate(['/']);
      });
    }
  }
}