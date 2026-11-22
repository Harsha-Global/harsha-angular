import { ChangeDetectionStrategy, Component, } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { EmployeeList } from "./employee-list/employee-list";

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-root',
  imports: [RouterOutlet, EmployeeList],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App
{
}
