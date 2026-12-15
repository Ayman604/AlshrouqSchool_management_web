# Frontend Integration Guide — SchoolSystem API

## 1. API Configuration

استخدم في التطوير والبرودكشن. مش عنوان كامل.

```ts
export const environment = {
  apiUrl: '/api'
};
```

في Production سيتغير الرابط حسب السيرفر. لا تفترضوا أن رابط التطوير سيبقى كما هو.

إحنا عملنا الـ dev proxy واشتغل، وهو الأنضف لأنه بيخلي التطوير مطابق للبرودكشن بالظبط: same-origin، الكوكي first-party، Angular بيضيف هيدر الـ XSRF لوحده، ومفيش CORS خالص.

## 2. Authentication Strategy

الـ backend يستخدم JWT داخل HttpOnly Cookie.

اسم الـ Cookie: `access_token`

الخصائص:
- HttpOnly = true
- Secure = true
- SameSite = Lax
- Path = /
- Expires = ساعتان

الفرونت والـ API على نفس الـ Origin (dev proxy محليًا، وPages Function في الإنتاج)، فالكوكي first-party وبتتبعت تلقائيًا.

ممنوع:
- localStorage
- sessionStorage
- قراءة JWT من JavaScript
- إرسال Authorization: Bearer
- `withCredentials` في أي مكان

## 3. Credentials

مفيش Credentials Interceptor، ومش محتاجين واحد.

الطلبات same-origin، فالمتصفح بيبعت كوكي `access_token` لوحده، وAngular بيضيف هيدر الـ XSRF لوحده.

ممنوع تضيف `withCredentials: true` لا في interceptor ولا في service. لو ظهرت مشكلة كوكي، السبب في إعداد الـ proxy أو الـ Pages Function، مش في الـ interceptor.

## 4. Login

Endpoint: `POST /api/Authentication/login`

```ts
export interface LoginRequest {
  nationalID: string;
  password: string;
}
```

```json
{
  "nationalID": "1000000000",
  "password": "ExamplePassword123!"
}
```

قواعد nationalID:
- 10 أرقام.
- يبدأ بـ 1 أو 2.
- لا يحتوي على مسافات أو شرطات.

Response:

```ts
export interface AuthenticationUser {
  nationalID: string;
  displayName: string;
  roles: string[];
}
```

```json
{
  "nationalID": "1000000000",
  "displayName": "Example User",
  "roles": ["SuperAdmin"]
}
```

الـ JWT لن يكون موجودًا في الـ JSON. سيصل كـ Cookie من السيرفر.

بعد Login:
- خزّن بيانات المستخدم فقط في الذاكرة أو state.
- لا تحفظ Token.
- لا تفك JWT في Angular.
- لا ترسل Authorization Header.

ملاحظة: أولياء الأمور بيدخلوا من نفس الـ endpoint، و `nationalID` بتاعهم هو نفسه الـ UserName في الباك.

## 5. Register

الـ Register عام ومتاح بدون تسجيل دخول.

Endpoint: `POST /api/Authentication/register`

```ts
export interface RegisterRequest {
  nationalID: string;
  displayName: string;
  email: string;
  userName: string;
  phoneNumber?: string;
  password: string;
  confirmPassword: string;
}
```

```json
{
  "nationalID": "1000000000",
  "displayName": "Example User",
  "email": "example@school.com",
  "userName": "example.user",
  "phoneNumber": "0500000000",
  "password": "ExamplePassword123!",
  "confirmPassword": "ExamplePassword123!"
}
```

Response:

```json
{
  "nationalID": "1000000000",
  "displayName": "Example User",
  "roles": []
}
```

بعد Register سيضع backend Cookie تلقائيًا مثل Login.

مهم: المستخدم الجديد لا يحصل على أي دور تلقائيًا.

## 6. Current User

Endpoint: `GET /api/Authentication/CurrentUser`

يستخدم Cookie تلقائيًا.

يتم استدعاؤه:
- عند تشغيل التطبيق.
- عند عمل Refresh للصفحة.
- لمعرفة هل الجلسة ما زالت صالحة.

إذا رجع `401 Unauthorized`:
- امسح بيانات المستخدم من state.
- وجّه المستخدم إلى `/login`.

## 7. Logout

Endpoint: `POST /api/Authentication/logout`

لا يحتاج Authorization Header.

بعد نجاحه:
- backend يمسح `access_token`.
- Angular يمسح بيانات المستخدم من الذاكرة.
- التوجيه إلى Login.

## 8. Same-Origin وCORS

كل حاجة same-origin، فالـ CORS مش مستخدم ومش محتاجينه:

- التطوير: `npm start` بيشغّل `proxy.conf.json` اللي بيحوّل `/api` إلى `https://localhost:7102`، فالطلبات من `http://localhost:4200` بتبقى same-origin.
- الإنتاج: Cloudflare Pages Function بتحوّل `/api/*` لنفس الـ API، فالطلبات same-origin برضه.

النتيجة:
- الكوكي first-party وبتتبعت تلقائيًا مع كل طلب.
- Angular بيضيف هيدر الـ XSRF لوحده.
- لو ظهر طلب cross-origin، ده bug في الإعداد مش حاجة نعملها workaround.

ممنوع:
- `withCredentials` مضاف يدوي في أي service أو interceptor.
- أي عنوان API كامل (host وport) في الكود. `environment.apiUrl` دايمًا `/api`.
- `.AllowAnyOrigin()` مع `.AllowCredentials()` في الباك.

اختبار مطلوب:
- طلب من الواجهة بينجح.
- طلب من Origin غير مسموح بيرجع 403.

## 9. CSRF

لأن Cookie يتم إرسالها تلقائيًا، يجب أن تكون الطلبات القادمة من Origin غير مسموح به مرفوضة.

يجب تطبيق Origin validation على: POST / PUT / PATCH / DELETE

Origin المسموح يجب أن يقرأ من: `URLs:ClientURL`

اختبار مطلوب:
- Request من Angular ينجح.
- Request من Origin مختلف يرجع 403.
- Request بدون Origin صحيح لا ينفذ عملية إدارية.

## 10. Guards

فيه نوعين صلاحيات، والـ guard لازم يفرّق بينهم:

**CMS — SuperAdmin فقط**
- `/admin/news`
- `/admin/news/create`
- `/admin/news/edit/:id`
- `/admin/our-pride`
- `/admin/our-pride/create`
- `/admin/our-pride/edit/:id`
- `/admin/gallery`

**نطاق المدرسة — Admin و SuperAdmin**
- `/admin/students`
- `/admin/calendar`

```ts
const isSuperAdmin = user.roles.includes('SuperAdmin');
const canCms = isSuperAdmin;
const canSchool = isSuperAdmin || user.roles.includes('Admin');
```

لو المستخدم مش مسموح: امنع الدخول ووجّه إلى Unauthorized أو Home.

أي شاشة مدرسية جديدة تتحط تحت `canSchool`، وأي شاشة CMS جديدة تحت `canCms`.

الحماية الحقيقية موجودة أيضًا في backend، لذلك لا تعتمدوا على إخفاء الأزرار فقط.

## 11. Media Upload

رفع الملفات يتم قبل إنشاء News أو OurPride.

Endpoint: `POST /api/Media/upload`

متاح لـ: SuperAdmin فقط

Body: `multipart/form-data`
- File
- Category
- AltText

Categories:
- 1 = News
- 2 = Gallery
- 3 = OurTeam
- 5 = OurPride

```ts
export interface MediaUploadResponse {
  id: number;
  fileId: string;
  fileName: string;
  url: string;
  type: number;
  size: number;
}

uploadMedia(file: File, category: number, altText: string) {
  const formData = new FormData();
  formData.append('File', file);
  formData.append('Category', category.toString());
  formData.append('AltText', altText);

  return this.http.post<MediaUploadResponse>(
    `${environment.apiUrl}/Media/upload`,
    formData
  );
}
```

لا تضيفوا Content-Type يدويًا مع FormData.

Response:

```json
{
  "id": 19,
  "fileId": "6b0eec3eead997d09a0e2f31",
  "fileName": "image.jpg",
  "url": "https://ik.imagekit.io/...",
  "type": 1,
  "size": 189205
}
```

الـ `id` هو Media ID الذي سيُستخدم في News و OurPride.

## 12. إنشاء News

Flow: رفع ملف Category = 1 → استلام Media ID → إرسال Create News باستخدام mediaIds

Endpoint: `POST /api/News`

```ts
export interface CreatePostRequest {
  title: string;
  content: string;
  isPublished: boolean;
  mediaIds: number[];
}
```

```json
{
  "title": "عنوان الخبر",
  "content": "محتوى الخبر",
  "isPublished": true,
  "mediaIds": [19]
}
```

News Endpoints:

```
GET    /api/News
GET    /api/News/{id}
GET    /api/News/admin
POST   /api/News
PUT    /api/News/{id}
DELETE /api/News/{id}/hide
PUT    /api/News/{id}/restore
DELETE /api/News/{id}/permanent
```

الإضافة والتعديل والإخفاء والاسترجاع والحذف النهائي تحتاج SuperAdmin.

## 13. تعديل News

`PUT /api/News/{id}`

```json
{
  "title": "العنوان الجديد",
  "content": "المحتوى الجديد",
  "isPublished": true,
  "mediaIds": [20, 21]
}
```

قائمة mediaIds الجديدة تستبدل الملفات المرتبطة حاليًا بالخبر.

## 14. OurPride

ارفع الملفات باستخدام Category = 5، ثم `POST /api/OurPride`:

```json
{
  "title": "عنوان الإنجاز",
  "content": "تفاصيل الإنجاز",
  "isPublished": true,
  "mediaIds": [22]
}
```

Endpoints:

```
GET    /api/OurPride
GET    /api/OurPride/{id}
GET    /api/OurPride/admin
POST   /api/OurPride
PUT    /api/OurPride/{id}
DELETE /api/OurPride/{id}/hide
PUT    /api/OurPride/{id}/restore
DELETE /api/OurPride/{id}/permanent
```

## 15. Gallery

لإضافة صورة أو فيديو إلى Gallery: `POST /api/Media/upload` مع Category = 2.

عملية Upload تقوم بـ:
1. رفع الملف إلى ImageKit.
2. حفظ Media في Database.
3. إرجاع Media ID.

لا تستدعوا `POST /api/Gallery` بعد Upload إذا كان Upload ينشئ Media تلقائيًا، حتى لا يتم إنشاء سجل مكرر.

Gallery Endpoints:

```
GET    /api/Gallery
GET    /api/Gallery/{id}
GET    /api/Gallery/admin
DELETE /api/Gallery/{id}/hide
PUT    /api/Gallery/{id}/restore
DELETE /api/Gallery/{id}/permanent
```

## 16. Admin Lists

News: `GET /api/News/admin` — يعرض النشطة والمخفية و isDeleted و deletedAtUtc.

OurPride: `GET /api/OurPride/admin`

Gallery: `GET /api/Gallery/admin`

```json
{
  "id": 25,
  "fileName": "image.jpg",
  "filePath": "https://ik.imagekit.io/...",
  "imageKitFileId": "...",
  "altText": "وصف الصورة",
  "type": 1,
  "isDeleted": true,
  "deletedAtUtc": "2026-12-01T10:00:00Z"
}
```

## 17. Hide / Restore / Permanent Delete

Hide (Soft Delete، لا يحذف البيانات):

```
DELETE /api/News/{id}/hide
DELETE /api/OurPride/{id}/hide
DELETE /api/Gallery/{id}/hide
```

Restore:

```
PUT /api/News/{id}/restore
PUT /api/OurPride/{id}/restore
PUT /api/Gallery/{id}/restore
```

Permanent Delete:

```
DELETE /api/News/{id}/permanent
DELETE /api/OurPride/{id}/permanent
DELETE /api/Gallery/{id}/permanent
```

استخدموا Confirmation Dialog قبل الحذف النهائي:
"This action permanently deletes the item and cannot be undone."

## 18. Response Models

### Post

```ts
export interface PostResponse {
  id: number;
  title: string;
  content: string;
  type: number;
  isPublished: boolean;
  isDeleted: boolean;
  deletedAtUtc: string | null;
  updatedAtUtc: string;
  mediaAttachments: PostMediaResponse[];
}
```

### Post Media

```ts
export interface PostMediaResponse {
  mediaId: number;
  fileName: string;
  filePath: string;
  altText: string;
  type: number;
}
```

### Pagination

فيه شكلين ترقيم في المشروع، وكل واحد في مكانه. متخلطوهمش.

**الشكل القديم — الـ CMS (News / OurPride / Gallery):**

```ts
export interface PaginatedPostResponse {
  items: PostResponse[];
  pageIndex: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}
```

**الشكل الجديد — نطاق المدرسة (Students / Parents):**

```ts
export interface PaginatedResult<T> {
  pageIndex: number;
  pageSize: number;
  count: number;
  data: T[];
}
```

## 19. Attendance (الحضور اليومي)

كل الطلبات تحت `/api` وبتستخدم كوكي الجلسة، ومفيش `Authorization` header. كل POST محتاج توكن CSRF اللي الـ backend بيتحقق منه عن طريق الـ Origin.

### 19.1 تسجيل حضور طالب

```
POST /api/attendance/record
{ "studentId": 1, "date": "2026-12-14", "status": 1 }
```

- `date` بصيغة `YYYY-MM-DD`.
- `status` قيمة من `StudentAttendanceStatus`: Present أو Absent أو Late. خد الأرقام الفعلية من الـ enum في الباك قبل التنفيذ.
- 201 عند النجاح. 400 لو اليوم مش معرّف أو يوم إجازة أو الحالة غلط. 403 لو الصلاحية مش مسموحة. 404 لو الطالب مش موجود.
- التسجيل التاني لنفس الطالب ونفس اليوم بيحدّث الحالة الظاهرة ومش بيرجّع خطأ.

### 19.1.1 شعب المعلم في الترم الحالي

```
GET /api/attendance/my-sections
```

- 200 بقائمة الشعب المسجلة للمعلم، وكل عنصر يحتوي `classSectionId` و `name` و `academicYearId` و `termName`.

### 19.2 قراءة حضور طالب في يوم

```
GET /api/attendance/day?studentId=1&date=2026-12-14
```

- 200 مع السجل لو موجود.
- 204 No Content لو مفيش تسجيل، ومعناها "لسه ما اتسجّلش" وليست غياب.

### 19.3 قائمة طلاب الشعبة في يوم

```
GET /api/attendance/section?classSectionId=1&date=2026-12-14
```

- 200 بقائمة الطلاب المسجلين في الشعبة في اليوم ده، وكل طالب معاه حالته أو `null` لو لسه ما اتسجّلش.
- 403 لو المستخدم معلم ومش بيدرّس الشعبة دي. 404 لو الشعبة مش موجودة.
- أسماء الحقول النهائية للـ DTO تُراجع من `School.Shared/DTOs/AttendanceDTOs` قبل التنفيذ.

### 19.4 تعريف يوم دوام أو إجازة

```
POST /api/calendar/days
{ "date": "2026-12-14", "isSchoolDay": true }
```

- أدمن وسوبر أدمن فقط. 201 عند النجاح.

### 19.5 قراءة أيام التقويم في نطاق

```
GET /api/calendar/days?from=2026-12-01&to=2026-12-31
```

- 200 بقائمة الأيام المعرّفة. اليوم اللي مش في القائمة معناه غير معرّف، ومينفعش يتسجل عليه حضور.

قواعد لازم تظهر في الواجهة:
- قبل أي تسجيل، اليوم لازم يكون معرّف و `isSchoolDay = true`، وإلا الـ POST بيرجع 400 ورسالة واضحة.
- `null` في حالة الطالب معناها مفيش تسجيل، وممنوع تظهر كغياب.
- المعلم يسجّل ويعدّل النهارده بس ولطلاب شعبه. الأدمن يسجّل لأي طالب النهاردة. السوبر أدمن يعدّل أي يوم فات.

## 20. Students & Enrollments (الطلاب والتسجيل)

كل الـ endpoints دي محمية بدور Admin أو SuperAdmin، والكوكي `access_token` بتتبعت تلقائيًا (same-origin). مفيش `Authorization: Bearer` ومفيش `withCredentials`. كل الأسماء في JSON بتيجي camelCase زي أي .NET API.

### 20.1 إنشاء طالب

```
POST /api/students
```

Body: `CreateStudentDTO`

```ts
export interface CreateStudentDTO {
  studentNumber: string;
  fullName: string;
  gregorianBirthDate: string;   // "yyyy-MM-dd"
  hijriBirthYear: number;
  hijriBirthMonth: number;      // 1-12
  hijriBirthDay: number;        // 1-30
  birthDateInputSystem: number; // enum BirthDateInputSystem — خد القيم من الباك
  parentUserId: string;         // من GET /api/parents
}
```

Response: **201 Created**
- Location: `api/students/{id}`
- Body: كائن الطالب اللي اتعمل، وفيه `Id`.

أخطاء: 400 بيانات غير صحيحة، 409 رقم الطالب مكرر، 403 دور غير مسموح.

ملاحظات:
- الـ DTO بيطلب التاريخ مرتين، جريجوري وهجري، و `birthDateInputSystem` بيقول المستخدم كتب بأنهي واحد. الاتنين لازم يتبعتوا.
- `parentUserId` لازم يبقى حساب ولي أمر موجود. اعمل ولي الأمر الأول من `POST /api/parents` وخد الـ id منه.

### 20.2 بحث وعرض الطلاب

```
GET /api/students?search=&pageIndex=1&pageSize=10
```

- `search`: نص اختياري.
- `pageIndex`: افتراضيًا 1.
- `pageSize`: افتراضيًا 10.

Response: **200 OK**

Body: `PaginatedResult<Student>` — الشكل في القسم 18.

```ts
export interface Student {
  id: number;
  studentNumber: string;
  fullName: string;
  gregorianBirthDate: string;
  hijriBirthYear: number;
  hijriBirthMonth: number;
  hijriBirthDay: number;
  birthDateInputSystem: number;
  parentUserId: string;
  parentUser: unknown; // TODO: شكله من Swagger
}
```

### 20.3 تسجيل طالب في شعبة

```
POST /api/enrollments
```

Body: `CreateEnrollmentDTO`

```ts
export interface CreateEnrollmentDTO {
  studentId: number;
  classSectionId: number;
  fromDate: string; // "yyyy-MM-dd"
}
```

Response: **201 Created**
- Location: `api/enrollments`
- Body: فاضي (null).

أخطاء: 400، 403، 404 الطالب أو الشعبة مش موجودة، 409 تسجيل مكرر أو متعارض.

ملاحظة: المستخدم اللي عمل التسجيل والتاريخ بيتاخدوا من الـ token والسيرفر، مش من الـ body.

### 20.4 إغلاق تسجيل

```
PUT /api/enrollments/{id:int}/close
```

Body: `CloseEnrollmentDTO`

```ts
export interface CloseEnrollmentDTO {
  toDate: string; // "yyyy-MM-dd"
}
```

Response: **200 OK**، والـ body فاضي.

أخطاء: 400، 403، 404.

**⚠️ مشكلة مفتوحة:** مفيش أي endpoint بيرجّع التسجيلات بالـ `id`. `POST /api/enrollments` بيرجّع body فاضي، وكشف الشعبة بيرجّع `Student` من غير enrollment id. يعني زرار "إلغاء التسجيل" مش هيلاقي الـ id اللي يبعته.

الحل المقترح (مطلوب قبل الشاشة): `GET /api/enrollments?studentId=&classSectionId=&pageIndex=&pageSize=` بيرجّع `PaginatedResult<EnrollmentDTO>` وكل عنصر فيه `id` و `studentId` و `classSectionId` و `fromDate` و `toDate`.

### 20.5 كشف الشعبة (الطلاب الحاليين)

```
GET /api/sections/{classSectionId:int}/students
```

Response: **200 OK**

Body: مصفوفة `Student` (نفس الشكل في 20.2)، مش مقسّمة لصفحات.

ملاحظة عامة: كل الأخطاء بترجع من middleware مركزي بنفس الشكل، ومفيش try/catch في الكونترولرات.

## 21. Parents (أولياء الأمور)

محمية بدور Admin أو SuperAdmin.

### 21.1 قائمة أولياء الأمور

```
GET /api/parents?search=&pageIndex=1&pageSize=10
```

Response: **200 OK**

Body: `PaginatedResult<ParentDTO>`

TODO: حقول `ParentDTO` من Swagger.

### 21.2 إنشاء حساب ولي أمر

```
POST /api/parents
```

Body: `CreateParentDTO`

```ts
export interface CreateParentDTO {
  fullName: string;
  email: string;
  nationalId: string;
  password: string;
}
```

Response: **201 Created** — Body: `id` الحساب الجديد.

أخطاء: 400 أخطاء Identity، 409 الرقم القومي مكرر، 403 دور غير مسموح.

ملاحظات:
- الحساب بيتعمل بدور `Parent`، و `UserName` = `nationalId` مش البريد. البريد للتواصل بس.
- ولي الأمر بيدخل من نفس `POST /api/Authentication/login` بالرقم القومي.
- الباسورد اللي الأدمن بيكتبه حل مؤقت. لما تتبني بوابة ولي الأمر، الأحسن دعوة أو رابط تفعيل.

## 22. Class Sections (الشعب)

### 22.1 قائمة الشعب

```
GET /api/class-sections?pageIndex=1&pageSize=20
```

Response: **200 OK**

Body: قائمة الشعب. كل شعبة فيها `Id` و `Name` و `AcademicYearId` (ممكن تكون null).

- `AcademicYear`: `Id`, `Name`, `StartDate`, `EndDate`
- `Terms`: `Id`, `Name`, `StartDate`, `EndDate`, `AcademicYearId`

TODO: من Swagger — هل الـ response مقسّم لصفحات، وهل فيه فلتر `academicYearId`.

## 23. Error Handling

- 400 = Validation Error
- 401 = Cookie غير موجودة أو منتهية
- 403 = لا توجد صلاحية أو Origin غير مسموح
- 404 = العنصر غير موجود
- 409 = تعارض (رقم مكرر أو تسجيل متعارض)
- 500 = خطأ داخلي

في 401: أعد المستخدم إلى Login.
في 403: اعرض Unauthorized.
في 400 و 409: اعرض رسائل الخطأ القادمة من backend.

## 24. اختبار التكامل

اختبروا بالترتيب:

1. Login.
2. تأكدوا أن response لا يحتوي Token.
3. تأكدوا من وجود Cookie access_token.
4. استدعاء CurrentUser.
5. Logout.
6. استدعاء endpoint محمي بعد Logout ويجب أن يرجع 401.
7. Login بحساب SuperAdmin.
8. Upload صورة.
9. إنشاء News باستخدام Media ID.
10. إنشاء OurPride باستخدام Media ID.
11. Upload صورة Gallery.
12. عرض public lists.
13. عرض admin lists.
14. Hide.
15. التأكد أن العنصر اختفى من public list.
16. التأكد أنه موجود في admin list.
17. Restore.
18. Permanent Delete.
19. التأكد من حذف Gallery Media من Database و ImageKit.
20. تجربة Origin غير مسموح به والتأكد من 403.
21. تعريف يوم دوام عبر POST /api/calendar/days.
22. تسجيل حضور طالب والتأكد من 201.
23. قراءة حضور نفس الطالب والتأكد من الحالة.
24. قراءة حضور طالب مش متسجل والتأكد من 204 وليس غياب.
25. تسجيل نفس الطالب تاني في نفس اليوم والتأكد إن الحالة اتحدثت ومفيش خطأ.
26. قراءة قائمة طلاب الشعبة والتأكد إن الحالة null للطلاب اللي لسه ما اتسجلوش.
27. إنشاء ولي أمر عبر POST /api/parents والتأكد إن الدور Parent اتربط.
28. عرض قائمة أولياء الأمور والتأكد إن ولي الأمر الجديد ظاهر.
29. إنشاء طالب بـ parentUserId بتاع ولي الأمر.
30. عرض الطلاب والتأكد إن الطالب ظاهر في PaginatedResult.
31. عرض الشعب والتأكد إن القائمة راجعة.
32. تسجيل الطالب في شعبة والتأكد من 201.
33. قراءة كشف الشعبة والتأكد إن الطالب ظاهر.
34. تسجيل نفس الطالب في نفس الشعبة تاني والتأكد من 409.
35. محاولة الدخول بـ Admin على endpoint SuperAdmin والتأكد من 403.

## ملاحظات أمنية

- مفيش Token في الـ JSON ولا في المتصفح.
- الكوكي HttpOnly، وممنوع أي قراءة لها من JavaScript.
- أي عملية إدارية لازم تتأكد من الـ Origin في الباك.
- الصلاحيات الحقيقية في الباك، والـ guard في الفرونت للعرض فقط.
