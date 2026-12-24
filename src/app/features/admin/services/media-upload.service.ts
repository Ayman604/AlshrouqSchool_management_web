import { Injectable, inject } from '@angular/core';
import {
  HttpClient,
  HttpEventType,
} from '@angular/common/http';
import {
  Observable,
  filter,
  map,
} from 'rxjs';

import { environment } from '../../../../environments/environment';
import {
  MediaUploadResponse,
  UploadProgress,
} from '../models/upload.model';

@Injectable({
  providedIn: 'root',
})
export class MediaUploadService {
  private readonly http = inject(HttpClient);

  private readonly url =
    `${environment.apiUrl}/Media/upload`;

  upload(
    file: File,
    category: number,
    altText: string,
  ): Observable<UploadProgress> {
    const body = new FormData();

    body.append('File', file);
    body.append('Category', String(category));
    body.append('AltText', altText);

    return this.http
      .post<MediaUploadResponse>(
        this.url,
        body,
        {
          reportProgress: true,
          observe: 'events',
        },
      )
      .pipe(
        filter(
          (event) =>
            event.type === HttpEventType.UploadProgress ||
            event.type === HttpEventType.Response,
        ),
        map((event) => {
          if (event.type === HttpEventType.Response) {
            return {
              percent: 100,
              response: event.body ?? undefined,
            };
          }

          return {
            percent: Math.round(
              100 *
              (event.loaded ?? 0) /
              (event.total ?? 1),
            ),
          };
        }),
      );
  }
}
