import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ModalService {
  private showModalSubject = new BehaviorSubject<string | null>(null);
  private modalDataSubject = new BehaviorSubject<any | null>(null);

  showModal$ = this.showModalSubject.asObservable();
  modalData$ = this.modalDataSubject.asObservable();

  openModal(id: string, data: any = null) {
    this.showModalSubject.next(id);
    this.modalDataSubject.next(data);
    document.body.style.overflow = 'hidden';
  }

  closeModals() {
    this.showModalSubject.next(null);
    this.modalDataSubject.next(null);
    document.body.style.overflow = '';
  }

}
