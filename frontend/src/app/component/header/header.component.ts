import {Component, inject} from '@angular/core';
import {MatIcon} from '@angular/material/icon';
import {NavigationService} from '../../services/navigation.service';
import {combineLatest, map, Observable} from 'rxjs';
import {NavigationState} from '../../interfaces/navigation.state';
import {RouterLink} from '@angular/router';
import {AsyncPipe} from '@angular/common';

@Component({
    selector: 'app-header',
    imports: [
        MatIcon,
        RouterLink,
        AsyncPipe
    ],
    templateUrl: './header.component.html',
    styleUrl: './header.component.scss'
})
export class HeaderComponent {

  private navigationService: NavigationService = inject(NavigationService);


  public title$: Observable<string> = combineLatest([
      this.navigationService.currentState$,
      this.navigationService.jobType$,
      this.navigationService.batchId$
    ]).pipe(
      map(([state, jobType, batchId]) => {
        // Format the currentState
        const baseTitle = this.capitalizeAndRemoveHyphens(state as string);

        // Format jobType and batchId if they exist
        const formattedJobType = jobType ? ` - ${this.capitalizeAndRemoveHyphens(jobType as string)}` : '';
        const formattedBatchId = batchId ? ` - ${batchId}` : '';

        // Combine to form the full title
        return `${baseTitle}${formattedJobType}${formattedBatchId}`;
      })
    );

  private capitalizeAndRemoveHyphens(input: string): string {
    return input
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }


}
