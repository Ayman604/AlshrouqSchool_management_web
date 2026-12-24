import { Injectable } from '@angular/core';

export interface JobApplication {
  fullName: string;
  nationalId: string;
  phone: string;
  email: string;
  specialization: string;
  experienceYears: string;
  cvLink: string;
  notes: string;
}

const FORM_ID = '1FAIpQLScsBJkzvRhCoTCiAuGHjKzPQ1WVoX88EkGpK2HfD-d3xbmNYQ';
const FORM_URL = `https://docs.google.com/forms/d/e/${FORM_ID}/formResponse`;

const ENTRY = {
  fullName: 'entry.2005620554',
  nationalId: 'entry.1484850977',
  phone: 'entry.1648504220',
  email: 'entry.1045781291',
  specialization: 'entry.1065046570',
  experienceYears: 'entry.1166974658',
  cvLink: 'entry.839337160',
  notes: 'entry.1323349512',
} as const;

@Injectable({ providedIn: 'root' })
export class JobsService {
  async submit(application: JobApplication): Promise<void> {
    const body = new URLSearchParams();
    body.set(ENTRY.fullName, application.fullName);
    body.set(ENTRY.nationalId, application.nationalId);
    body.set(ENTRY.phone, application.phone);
    body.set(ENTRY.email, application.email);
    body.set(ENTRY.specialization, application.specialization);
    body.set(ENTRY.experienceYears, application.experienceYears);
    body.set(ENTRY.cvLink, application.cvLink);
    body.set(ENTRY.notes, application.notes);

    await fetch(FORM_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
      },
      body: body.toString(),
    });
  }
}
