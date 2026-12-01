import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Moderacao } from './moderacao';

describe('Moderacao', () => {
  let component: Moderacao;
  let fixture: ComponentFixture<Moderacao>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Moderacao],
    }).compileComponents();

    fixture = TestBed.createComponent(Moderacao);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
