Frontend Integration Guide — SchoolSystem API

1. API Configuration

استخدم /api في التطوير والبرودكشن. مش عنوان كامل.

export const environment = {
  apiUrl: '/api'
};


في Production سيتغير الرابط حسب السيرفر. لا تفترضوا أن رابط التطوير سيبقى كما هو.

إحنا عملنا الـ dev proxy واشتغل، وهو الأنضف لأنه بيخلي التطوير مطابق للبرودكشن بالظبط: same-origin، الكوكي first-party، Angular بيضيف هيدر الـ XSRF لوحده، ومفيش CORS خالص.

2. Authentication Strategy

الـ backend يستخدم JWT داخل HttpOnly Cookie.

اسم الـ Cookie: access_token

الخصائص:

HttpOnly = true

Secure = true

SameSite = Lax

Path = /

Expires = ساعتان

الفرونت والـ API على نفس الـ Origin (dev proxy محليًا، وPages Function في الإنتاج)، فالكوكي first-party وبتتبعت تلقائيًا.

ممنوع:

localStorage

sessionStorage

قراءة JWT من JavaScript

إرسال Authorization: Bearer

withCredentials في أي مكان

3. Credentials

مفيش Credentials Interceptor، ومش محتاجين واحد.

الطلبات same-origin، فالمتصفح بيبعت كوكي access_token لوحده، وAngular بيضيف هيدر الـ XSRF لوحده.

ممنوع تضيف withCredentials: true لا في interceptor ولا في service. لو ظهرت مشكلة كوكي، السبب في إعداد الـ proxy أو الـ Pages Function، مش في الـ interceptor.

4. Login & Multi-Role Priority

Endpoint: POST /api/Authentication/login

export interface LoginRequest {
  nationalID: string;
  password: string;
}


{
  "nationalID": "1000000000",
  "password": "ExamplePassword123!"
}


قواعد nationalID:

10 أرقام.

يبدأ بـ 1 أو 2.

لا يحتوي على مسافات أو شرطات.

Response:

export interface AuthenticationUser {
  nationalID: string;
  displayName: string;
  roles: string[];
}


{
  "nationalID": "1000000000",
  "displayName": "Example User",
  "roles": ["SuperAdmin"]
}


الأدوار الخمسة المسيّدة في قاعدة البيانات:
SuperAdmin, Admin, Teacher, Parent, Student.

أولوية التوجيه عند امتلاك المستخدم أكثر من دور:

SuperAdmin

Admin

Teacher → /teacher-portal

Parent → /parent-portal

Student → /student-portal

الـ JWT لن يكون موجودًا في الـ JSON. سيصل كـ Cookie من السيرفر.

بعد Login:

خزّن بيانات المستخدم فقط في الذاكرة أو state.

لا تحفظ Token.

لا تفك JWT في Angular.

لا ترسل Authorization Header.

5. Register

الـ Register عام ومتاح بدون تسجيل دخول.

Endpoint: POST /api/Authentication/register

export interface RegisterRequest {
  nationalID: string;
  displayName: string;
  email: string;
  userName: string;
  phoneNumber?: string;
  password: string;
  confirmPassword: string;
}


Response:

{
  "nationalID": "1000000000",
  "displayName": "Example User",
  "roles": []
}


بعد Register سيضع backend Cookie تلقائيًا مثل Login.

مهم: المستخدم الجديد لا يحصل على أي دور تلقائيًا.

6. Current User

Endpoint: GET /api/Authentication/CurrentUser

يستخدم Cookie تلقائيًا.

يتم استدعاؤه:

عند تشغيل التطبيق.

عند عمل Refresh للصفحة.

لمعرفة هل الجلسة ما زالت صالحة.

إذا رجع 401 Unauthorized:

امسح بيانات المستخدم من state.

وجّه المستخدم إلى /login.

7. Logout

Endpoint: POST /api/Authentication/logout

لا يحتاج Authorization Header.

بعد نجاحه:

backend يمسح access_token.

Angular يمسح بيانات المستخدم من الذاكرة.

التوجيه إلى Login.

8. Same-Origin وCORS

كل حاجة same-origin، فالـ CORS مش مستخدم ومش محتاجينه:

التطوير: npm start بيشغّل proxy.conf.json اللي بيحوّل /api إلى https://localhost:7102.

الإنتاج: Cloudflare Pages Function بتحوّل /api/* لنفس الـ API.

ممنوع:

withCredentials مضاف يدوي في أي service أو interceptor.

أي عنوان API كامل (host وport) في الكود. environment.apiUrl دايمًا /api.

.AllowAnyOrigin() مع .AllowCredentials() في الباك.

9. CSRF

يجب تطبيق Origin validation على: POST / PUT / PATCH / DELETE.
Origin المسموح يجب أن يقرأ من: URLs:ClientURL.

10. Guards & Portals

CMS — SuperAdmin فقط

/admin/news, /admin/news/create, /admin/news/edit/:id

/admin/our-pride, /admin/our-pride/create, /admin/our-pride/edit/:id

/admin/gallery

نطاق المدرسة — Admin و SuperAdmin

/admin/students

/admin/calendar

البوابات

/teacher-portal (يتطلب دور Teacher)

/parent-portal (يتطلب دور Parent)

/student-portal (يتطلب دور Student)

const isSuperAdmin = user.roles.includes('SuperAdmin');
const canCms = isSuperAdmin;
const canSchool = isSuperAdmin || user.roles.includes('Admin');


لو حاول المستخدم دخول بوابة لا يملك دورها، اعرض رسالة: «هذا ليس حساب {طالب / معلم / ولي أمر}».

11. Media Upload

Endpoint: POST /api/Media/upload (متاح لـ SuperAdmin فقط).

Body: multipart/form-data (File, Category, AltText).
Categories: 1 = News, 2 = Gallery, 3 = OurTeam, 5 = OurPride.

12. News / OurPride / Gallery Endpoints

News: GET /api/News, GET /api/News/{id}, GET /api/News/admin, POST /api/News, PUT /api/News/{id}, DELETE /api/News/{id}/hide, PUT /api/News/{id}/restore, DELETE /api/News/{id}/permanent.

OurPride: GET /api/OurPride, GET /api/OurPride/{id}, GET /api/OurPride/admin, POST /api/OurPride, PUT /api/OurPride/{id}, DELETE /api/OurPride/{id}/hide, PUT /api/OurPride/{id}/restore, DELETE /api/OurPride/{id}/permanent.

Gallery: GET /api/Gallery, GET /api/Gallery/{id}, GET /api/Gallery/admin, DELETE /api/Gallery/{id}/hide, PUT /api/Gallery/{id}/restore, DELETE /api/Gallery/{id}/permanent.

13. Pagination Standard

أبقوا الشكلين: القديم للـ CMS فقط، والجديد (PaginatedResult<T>) هو المعيار لأي endpoint جديد حتى يُعاد هيكلة القديم.

الشكل القديم — الـ CMS (News / OurPride / Gallery):

export interface PaginatedPostResponse {
  items: PostResponse[];
  pageIndex: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}


الشكل الجديد — نطاق المدرسة وأي Endpoint جديد:

export interface PaginatedResult<T> {
  pageIndex: number;
  pageSize: number;
  count: number;
  data: T[];
}


14. Attendance (الحضور اليومي)

POST /api/attendance/record

{ "studentId": 0, "date": "2026-12-20", "status": 0 }


GET /api/attendance/my-sections

GET /api/attendance/day?studentId=1&date=2026-12-14 (204 No Content تعني لم يُسجّل بعد وليست غياب).

GET /api/attendance/section?classSectionId=1&date=2026-12-14

POST /api/calendar/days { "date": "2026-12-14", "isSchoolDay": true }

GET /api/calendar/days?from=2026-12-01&to=2026-12-31

15. Students & Enrollments (الطلاب والتسجيل)

POST /api/students (يتطلب GregorianBirthDate وحقول الهجري مع BirthDateInputSystem وParentUserId).

ملاحظة تقويم أم القرى: التحويل من الميلادي إلى الهجري يعمل حاليًا، وإضافة التحويل العكسي (هجري ← ميلادي) مدرجة ضمن المراحل القادمة.

GET /api/students?search=&pageIndex=1&pageSize=10 (يرجع PaginatedResult<Student>).

POST /api/enrollments ({ studentId, classSectionId, fromDate }).

GET /api/enrollments?studentId=&classSectionId=&pageIndex=&pageSize= (يرجع PaginatedResult<EnrollmentDTO>):

{
  "pageIndex": 0,
  "pageSize": 0,
  "count": 0,
  "data": [
    {
      "id": 0,
      "studentId": 0,
      "studentFullName": "string",
      "classSectionId": 0,
      "classSectionName": "string",
      "fromDate": "2026-12-20",
      "toDate": "2026-12-20"
    }
  ]
}


PUT /api/enrollments/{id:int}/close يرجع:

{
  "toDate": "2026-12-20"
}


GET /api/sections/{classSectionId:int}/students

16. Parents & Class Sections

GET /api/parents?search=&pageIndex=1&pageSize=10 (يرجع PaginatedResult<ParentDTO>).

POST /api/parents ({ fullName, email, nationalId, password }).

GET /api/class-sections?academicYearId=&pageIndex=1&pageSize=10

- `academicYearId`: اختياري (`integer`).
- `pageIndex`: الافتراضي `1`.
- `pageSize`: الافتراضي `10`.
- الاستجابة (`200 OK`): يتبع معيار الترقيم الجديد `PaginatedResult` (يُرجى تأكيد الـ Schema الفعلي من Swagger بعد تشغيل الـ API).


17. Error Handling

400: Validation Error

401: Cookie غير موجودة أو منتهية → أعد المستخدم إلى Login.

403: لا توجد صلاحية أو Origin غير مسموح → اعرض Unauthorized.

404: العنصر غير موجود.

409: تعارض (رقم مكرر أو تسجيل متعارض).

500: خطأ داخلي.