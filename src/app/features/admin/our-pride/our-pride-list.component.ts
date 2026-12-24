import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminOurPrideService } from '../services/admin-our-pride.service';
import { OurPrideItem } from '../models/content.model';
@Component({selector:'app-pride-list',standalone:true,imports:[RouterLink],templateUrl:'./our-pride-list.component.html',styleUrl:'./our-pride-list.component.css'})
export class OurPrideListComponent {
  private readonly api=inject(AdminOurPrideService);
  readonly items=signal<OurPrideItem[]>([]);
  ngOnInit():void{this.load();}
  load():void{this.api.list({pageSize:10}).subscribe(r=>this.items.set(r.items));}
  hide(id:number):void{this.api.hide(id).subscribe(()=>this.load());}
  restore(id:number):void{this.api.restore(id).subscribe(()=>this.load());}
  permanentDelete(id:number):void{if(confirm('This action permanently deletes the item and cannot be undone.'))this.api.permanentDelete(id).subscribe(()=>this.load());}
}
