import { Component, input,output,signal } from '@angular/core';
import { Exam } from '../../../../app/core/models/exam.model';

@Component({
  selector: 'app-exam-card',
  imports: [],
  templateUrl: './exam-card.html',
  styleUrl: './exam-card.css',
})
export class ExamCard {
   readonly exam = input.required<Exam>();

  readonly selected = output<string>();

  readonly expanded = signal(false);
  

  toggleDescription(): void {
    this.expanded.update(value => !value);
  }

  startExam(): void {
    this.selected.emit(this.exam().id);
  }
}
