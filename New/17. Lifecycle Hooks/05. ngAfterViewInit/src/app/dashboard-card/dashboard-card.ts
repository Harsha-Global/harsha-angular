import { ChangeDetectionStrategy, AfterContentInit, Component, Input } from '@angular/core';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-dashboard-card',
  imports: [],
  templateUrl: './dashboard-card.html',
  styleUrl: './dashboard-card.css',
})
export class DashboardCard implements AfterContentInit
{
  @Input() title: string = '';

  ngAfterContentInit(): void
  {
    console.log('After content init fired for the dashboard card');
  }
}
