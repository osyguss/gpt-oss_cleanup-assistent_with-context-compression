import {Component, inject, Input, OnDestroy, OnInit} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {MatButtonModule} from '@angular/material/button';
import {MatCardModule} from '@angular/material/card';
import {ModalService} from '../../services/modal.service';
import {map, Subscription, tap} from 'rxjs';
import {CommonModule} from '@angular/common';

@Component({
    selector: 'app-right-flyout',
    templateUrl: './right-flyout.component.html',
    styleUrl: './right-flyout.component.scss',
    imports: [MatIconModule, MatButtonModule, MatCardModule, CommonModule]
})
export class RightFlyoutComponent implements OnDestroy {
  @Input({ required: true }) id: string = {} as string;
  private modalService: ModalService = inject(ModalService);
  private subs: Subscription = new Subscription();
  public isOpen = false;


  constructor() {
    this.subs.add(
      this.modalService.showModal$
        .pipe(
          map((id: string | null) => {
            if (id === this.id) {
              this.isOpen = true;
            }
            if (!id) {
              this.isOpen = false;
            }
          })
        )
        .subscribe()
    );
  }

  closeModals() {
    this.modalService.closeModals();
  }

  ngOnDestroy() {
    this.subs.unsubscribe();
  }
}
