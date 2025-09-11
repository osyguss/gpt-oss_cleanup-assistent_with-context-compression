import {Component, inject} from '@angular/core';
import {RouterLink} from '@angular/router';
import {MatButtonModule} from '@angular/material/button';
import {MatNavList} from '@angular/material/list';
import {MatIcon} from '@angular/material/icon';
import {MatToolbar} from '@angular/material/toolbar';
import {MatSidenav, MatSidenavContainer} from '@angular/material/sidenav';
import {NavigationService} from '../../services/navigation.service';
import {JobType, NavigationState} from '../../interfaces/navigation.state';
import {Observable, tap} from 'rxjs';
import {AsyncPipe, JsonPipe, NgClass, NgIf} from '@angular/common';
import {ModalService} from '../../services/modal.service';

@Component({
    selector: 'app-navigation',
    imports: [
        RouterLink, MatButtonModule, MatNavList, MatIcon, MatToolbar, MatSidenav, MatSidenavContainer, NgIf, AsyncPipe, NgClass, JsonPipe
    ],
    templateUrl: './navigation.component.html',
    styleUrl: './navigation.component.scss'
})
export class NavigationComponent {

  private modalService: ModalService = inject(ModalService);
  private navigationService: NavigationService = inject(NavigationService);
  public navState$: Observable<NavigationState> = this.navigationService.currentState$;
  public jobType$: Observable<JobType | null> = this.navigationService.jobType$;

  constructor(){
  }

  openModal(modalId: string): void {
    this.modalService.openModal(modalId);
  }


  protected readonly NavigationState = NavigationState;
  protected readonly JobType = JobType;
}
