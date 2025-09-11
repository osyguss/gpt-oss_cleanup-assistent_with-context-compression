import {AfterViewInit, inject, Injectable} from '@angular/core';
import {Router, NavigationEnd, ActivatedRoute} from '@angular/router';
import {BehaviorSubject, distinctUntilChanged, Observable, switchMap, tap} from 'rxjs';
import { filter, map } from 'rxjs/operators';
import {JobType, NavigationState} from '../interfaces/navigation.state';


@Injectable({
  providedIn: 'root'
})
export class NavigationService {

  private router: Router = inject(Router);
  private route: ActivatedRoute = inject(ActivatedRoute);

  // BehaviorSubject to hold the current navigation state
  private currentStateSubject = new BehaviorSubject<NavigationState>(NavigationState.DemoSuite);
  currentState$: Observable<NavigationState> = this.currentStateSubject.asObservable();

  jobType$: Observable<JobType | null> = this.router.events.pipe(
    filter(event => event instanceof NavigationEnd),
    switchMap(() => this.route.firstChild?.paramMap || new BehaviorSubject(null)),
    map(params => {
      const jobType = params ? params.get('jobType') : null;
      return this.isValidJobType(jobType) ? (jobType as JobType) : null;
    }),
    tap(e => console.log("new jobType in Service " + e))
  );

  batchId$: Observable<string | null> = this.router.events.pipe(
    filter(event => event instanceof NavigationEnd),
    switchMap(() => this.route.firstChild?.paramMap || new BehaviorSubject(null)),
    map(params => params ? params.get('batchId') : null),
    distinctUntilChanged()
  );

  constructor() {
    // Subscribe to router events to detect and update the current state
    this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd),
        map((event: NavigationEnd) => this.mapUrlToState(event.urlAfterRedirects))
      )
      .subscribe((state: NavigationState) => {
        this.currentStateSubject.next(state);
      });

  }

  // Map URL to the appropriate NavigationState
  private mapUrlToState(url: string): NavigationState {
    if (url.includes('pdf-analyzer')) {
      return NavigationState.PdfAnalyzer;
    } else if (url.includes('category-mapper')) {
      return NavigationState.CategoryMaper;
    } else if (url.includes('sap-agent')) {
      return NavigationState.SAPAgent;
    } else if (url.includes('cleanup-assistant')) {
      return NavigationState.CleanupAssistant;
    } else {
      return NavigationState.DemoSuite;
    }
  }

  private isValidJobType(value: string | null): value is JobType {
    return Object.values(JobType).includes(value as JobType);
  }

}
