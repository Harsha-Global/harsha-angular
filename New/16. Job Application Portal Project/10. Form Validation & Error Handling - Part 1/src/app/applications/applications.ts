import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-applications',
  imports: [],
  templateUrl: './applications.html',
  styleUrl: './applications.css',
})
export class Applications {}
