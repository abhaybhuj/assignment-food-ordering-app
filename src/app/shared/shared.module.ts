import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { DialogModule } from 'primeng/dialog';
import { DividerModule } from 'primeng/divider';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { RadioButtonModule } from 'primeng/radiobutton';
import { RippleModule } from 'primeng/ripple';
import { SelectButtonModule } from 'primeng/selectbutton';
import { SkeletonModule } from 'primeng/skeleton';
import { TagModule } from 'primeng/tag';

import { BottomNavComponent } from './components/bottom-nav/bottom-nav.component';
import { FloatingCartBarComponent } from './components/floating-cart-bar/floating-cart-bar.component';
import { FoodCardComponent } from './components/food-card/food-card.component';
import { HeaderComponent } from './components/header/header.component';
import { ItemDetailDialogComponent } from './components/item-detail-dialog/item-detail-dialog.component';

const PRIMENG_MODULES = [
  ButtonModule,
  CheckboxModule,
  DialogModule,
  DividerModule,
  InputTextModule,
  InputTextareaModule,
  RadioButtonModule,
  RippleModule,
  SelectButtonModule,
  SkeletonModule,
  TagModule
];

const SHARED_COMPONENTS = [
  HeaderComponent,
  BottomNavComponent,
  FloatingCartBarComponent,
  FoodCardComponent,
  ItemDetailDialogComponent
];

@NgModule({
  declarations: [...SHARED_COMPONENTS],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    ...PRIMENG_MODULES
  ],
  exports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    ...PRIMENG_MODULES,
    ...SHARED_COMPONENTS
  ]
})
export class SharedModule {}
