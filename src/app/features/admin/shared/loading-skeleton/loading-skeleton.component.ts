import { Component, input } from '@angular/core';
@Component({selector:'app-admin-skeleton',standalone:true,templateUrl:'./loading-skeleton.component.html',styleUrl:'./loading-skeleton.component.css'}) export class LoadingSkeletonComponent { readonly variant=input<'cards'|'table'|'form'|'gallery'>('cards'); }
