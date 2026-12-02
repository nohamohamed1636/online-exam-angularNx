import { Component, input, output } from '@angular/core';
import { Diploma } from '../../../../app/core/models/diploma.model';

@Component({
  selector: 'app-deploma-card',
  imports: [],
  templateUrl: './deploma-card.html',
  styleUrl: './deploma-card.css',
})
export class DeplomaCard {

  readonly diploma = input.required<Diploma>();

  readonly selected = output<string>();

  selectDiploma(): void {
    this.selected.emit(this.diploma().id);
  }
}
