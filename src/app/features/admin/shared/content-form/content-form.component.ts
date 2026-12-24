import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import Quill from 'quill';
import { CreateUpdateContentRequest, NewsItem, OurPrideItem } from '../../models/content.model';
import { MediaPickerComponent } from '../media-picker/media-picker.component';

@Component({
  selector: 'app-content-form',
  standalone: true,
  imports: [ReactiveFormsModule, MediaPickerComponent],
  templateUrl: './content-form.component.html',
  styleUrl: './content-form.component.css',
})
export class ContentFormComponent implements AfterViewInit, OnDestroy {
  private readonly fb = inject(NonNullableFormBuilder);
  readonly mode = input<'create' | 'edit'>('create');
  readonly contentType = input<'news' | 'our-pride'>('news');
  readonly initialData = input<NewsItem | OurPrideItem | null>(null);
  readonly submitted = output<CreateUpdateContentRequest>();
  readonly pickerOpen = signal(false);
  @ViewChild('editor', { static: false }) editorRef!: ElementRef<HTMLElement>;
  private quill: Quill | null = null;
  readonly form = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    content: ['', [Validators.required, Validators.minLength(10)]],
    isPublished: [false],
    mediaIds: this.fb.control<number[]>([]),
  });
  ngAfterViewInit(): void {
    this.quill = new Quill(this.editorRef.nativeElement, {
      theme: 'snow',
      modules: {
        toolbar: [
          ['bold', 'italic', 'underline'],
          [{ list: 'ordered' }, { list: 'bullet' }],
          ['link'],
          ['clean'],
        ],
      },
    });
    const initial = this.initialData()?.content;
    if (initial) this.quill.clipboard.dangerouslyPasteHTML(initial);
    this.quill.on('text-change', () => {
      const html = this.quill?.root.innerHTML ?? '';
      if (this.form.controls.content.value !== html)
        this.form.controls.content.setValue(html, { emitEvent: false });
    });
  }
  selectMedia(ids: number[]): void {
    this.form.controls.mediaIds.setValue(ids);
  }
  submit(): void {
    if (this.form.invalid) return;
    this.submitted.emit(this.form.getRawValue());
  }
  canDeactivate(): boolean {
    return !this.form.dirty;
  }
  ngOnDestroy(): void {
    this.quill?.enable(false);
    this.quill = null;
  }
}
