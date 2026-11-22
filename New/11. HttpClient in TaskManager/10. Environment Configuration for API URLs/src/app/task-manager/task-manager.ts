import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TasksService } from '../services/tasks-service';
import { FilterService } from '../services/filter-service';
import { StatisticsService } from '../services/statistics-service';
import { PriorityLabelPipe } from '../pipes/priority-label-pipe';
import { StatusLabelPipe } from '../pipes/status-label-pipe';
import { TasksApiService } from '../services/tasks-api-service';

export interface Task
{
  id: number;
  title: string;
  description: string;
  category: string;
  priority: string;
  dueDate: Date;
  status: string;
  createdAt: Date;
  completedAt?: Date | null;
}


@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-task-manager',
  imports: [CommonModule, FormsModule, PriorityLabelPipe, StatusLabelPipe],
  templateUrl: './task-manager.html',
  styleUrl: './task-manager.css',
})
export class TaskManager implements OnInit
{
  //Service
  private tasksService : TasksService = inject(TasksService);
  private filterService: FilterService = inject(FilterService);
  private statisticsService: StatisticsService = inject(StatisticsService);
  private tasksApiService: TasksApiService = inject(TasksApiService);


  //Dropdown Options
  categories: string[] = ['work', 'personal', 'shopping', 'health', 'finance', 'education', 'other'];
  priorities: string[] = ['low', 'medium', 'high', 'urgent'];
  statuses: string[] = ['pending', 'in-progress', 'completed', 'cancelled'];

  //Form data
  newTask: {
    title: string,
    description: string,
    category: string,
    priority: string,
    dueDate: string | Date,
    status: string
  } = {
    title: '',
    description: '',
    category: '',
    priority: 'medium',
    dueDate: '',
    status: 'pending'
  };

  //Error and Loading Properties
  errorMessage: string = '';
  isLoadingTasks: boolean = false;
  isAddingTask: boolean = false;
  isUpdatingTask: boolean = false;
  deletingTaskId: number | null = null;


  //ngOnInit
  ngOnInit(): void
  {
    this.isLoadingTasks = true;

    this.tasksApiService.getTasks()
    .subscribe({
      next: (response: Task[]) => {
        //console.log(response);
        this.tasksService.setTasks(response);
        this.errorMessage = '';
        this.isLoadingTasks = false;
      },
      error: (error) => {
        this.errorMessage = 'Failed to load tasks. Please refresh the page.';
        console.error('Error loading tasks: ', error);
        this.isLoadingTasks = false;
      },
      complete: () => {
        console.log('Fetch tasks completed');
      }
    });
  }

  //Getter and setter properties for filters
  get filterStatus(): string
  {
    return this.filterService.getStatusFilter(); 
  }

  set filterStatus(value: string)
  {
    this.filterService.setStatusFilter(value);
  }

  get filterCategory(): string
  {
    return this.filterService.getCategoryFilter();
  }

  set filterCategory(value: string)
  {
    this.filterService.setCategoryFilter(value);
  }

  get filterPriority(): string
  {
    return this.filterService.getPriorityFilter();
  }

  set filterPriority(value: string)
  {
    this.filterService.setPriorityFilter(value);
  }

  get showCompleted(): boolean
  {
    return this.filterService.getShowCompleted();
  }

  set showCompleted(value: boolean)
  {
    this.filterService.setShowCompleted(value);
  }


  //Methods
  getTasks(): Task[]
  {
    return this.tasksService.getTasks();
  }

  getCompletedTasksCount(): number
  {
    return this.statisticsService.getCompletedTasksCount();
  }

  getPendingTasksCount(): number
  {
    return this.statisticsService.getPendingTasksCount();
  }

  getOverdueTasksCount(): number
  {
    return this.statisticsService.getOverdueTasksCount();
  }

  getCompletionRate(): number
  {
    return this.statisticsService.getCompletionRate();
  }

  getProductivityLevel(): string
  {
    return this.statisticsService.getProductivityLevel();
  }

  onFieldFocus(field: string): void
  {
    //Could add validation feedback here
  }

  onFieldBlur(field: string): void
  {
    //Could add validation feedback here
  }

  addTask(): void
  {
    if (!this.newTask.title || !this.newTask.category || !this.newTask.dueDate)
    {
      return;
    }

    const task: Task = {
      id: Date.now(),
      title: this.newTask.title,
      description: this.newTask.description,
      category: this.newTask.category,
      priority: this.newTask.priority,
      dueDate: new Date(this.newTask.dueDate),
      status: this.newTask.status,
      createdAt: new Date()
    };

    this.isAddingTask = true;
    this.errorMessage = '';

    this.tasksApiService.createTask(task).subscribe({
      next: (response: Task) => {
        this.tasksService.addTask(response);
        this.clearForm();
        this.isAddingTask = false;
        this.errorMessage = '';
      },
      error: (error) => {
        console.error('Error adding task: ', error);
        this.errorMessage = 'Failed to add task. Please try again.';
        this.isAddingTask = false;
      },
      complete: () => {
        console.log('Add task completed');
      }
    }
    );
  }


  clearForm(): void
  {
    this.newTask = {
      title: '',
      description: '',
      category: '',
      priority: 'medium',
      dueDate: '',
      status: 'pending'
    };
  }

  getFilteredTasks(): Task[]
  {
    let filtered = [...this.getTasks()];

    if (this.filterStatus !== 'all')
    {
      filtered = filtered.filter(task => task.status === this.filterStatus);
    }

    if (this.filterCategory !== 'all')
    {
      filtered = filtered.filter(task => task.category === this.filterCategory);
    }

    if (this.filterPriority !== 'all')
    {
      filtered = filtered.filter(task => task.priority === this.filterPriority);
    }

    if (!this.showCompleted)
    {
      filtered = filtered.filter(task => task.status !== 'completed');
    }

    return filtered;
  }

  toggleTaskComplete(id: number): void
  {
    this.isUpdatingTask = true;

    this.tasksApiService.getTaskById(id).subscribe({
      next: 
      (response: Task) => {
        const newStatus = response.status === 'completed'? 'pending' : 'completed';
        const updatedData: Task = {
          ...response,
          status: newStatus,
          completedAt: newStatus === 'completed'? new Date() : null
        };

        this.tasksApiService.updateTask(id, updatedData)
        .subscribe({
          next: (updatedTask: Task) => {
            this.tasksService.toggleTaskComplete(updatedTask.id);
            this.errorMessage = '';
            this.isUpdatingTask = false;
          },
          error: (error) => {
            this.errorMessage = 'Failed to update task. Please try again.';
            console.error('Error updating task: ', error);
            this.isUpdatingTask = false;
          }
      });
      },
      error: (error) => {
        this.errorMessage = 'Failed to get task details. Please try again.';
        console.error('Error getting task: ', error);
        this.isUpdatingTask = false;
      },
      complete: () => {
        console.log('Get task completed.');
      }
    }
    );
  }

  isOverdue(task: Task): boolean
  {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(task.dueDate) < today && task.status != 'completed';
  }

  deleteTask(id: number): void
  {
    if (confirm("Are you sure to delete?"))
    {
      this.deletingTaskId = id;

      this.tasksApiService.deleteTask(id).subscribe({
        next: (response: any) => {
          this.tasksService.deleteTask(id);
          this.errorMessage = '';
          this.deletingTaskId = null;
        },
        error: (error) => {
          console.error('Error deleting task: ', error);
          this.errorMessage = 'Failed to delete task. Please try again.';
          this.deletingTaskId = null;
        },
        complete: () => {
          console.log('Delete task completed');
        }
      }
    );
    }
  }
}
