import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { MenuItem } from '../models/menu-item.model';

@Injectable({
  providedIn: 'root'
})
export class ItemDetailService {
  private readonly selectedItemSubject = new BehaviorSubject<MenuItem | null>(null);
  readonly selectedItem$: Observable<MenuItem | null> = this.selectedItemSubject.asObservable();

  open(item: MenuItem): void {
    this.selectedItemSubject.next(item);
  }

  close(): void {
    this.selectedItemSubject.next(null);
  }
}
