Frontend Integration Guide — SchoolSystem API
1. API Configuration
في التطوير استخدم:
export const environment = {
  apiUrl: 'https://localhost:7102/api'
};
في Production سيتغير الرابط حسب السيرفر. لا تفترضوا أن رابط التطوير سيبقى كما هو.

لا تستخدموا Proxy الآن. جرّبوا الاتصال المباشر أولًا.
2. Authentication Strategy
الـ backend يستخدم:
JWT داخل HttpOnly Cookie
اسم الـ Cookie:
access_token
الخصائص:
HttpOnly = true
Secure = true
SameSite = None
Path = /
Expires = ساعتان
بما أن Angular والـ API على Origins مختلفة، يجب إرسال:
withCredentials: true
في كل الطلبات، ويفضل تنفيذ ذلك من خلال Interceptor واحد.

ممنوع:
localStorage
sessionStorage
قراءة JWT من JavaScript
إرسال Authorization: Bearer
3. Credentials Interceptor
أنشئ:
src/app/core/interceptors/credentials.interceptor.ts
import {
  HttpInterceptorFn
} from '@angular/common/http';

export const credentialsInterceptor:
  HttpInterceptorFn = (request, next) => {
    return next(
      request.clone({
        withCredentials: true
      })
    );
  };
في app.config.ts:
import {
  provideHttpClient,
  withInterceptors
} from '@angular/common/http';

import {
  credentialsInterceptor
} from './core/interceptors/credentials.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(
      withInterceptors([
        credentialsInterceptor
      ])
    )
  ]
};
لا تضيفوا withCredentials يدويًا في كل Service بعد تسجيل Interceptor.
4. Login
Endpoint
POST /api/Authentication/login
Request
export interface LoginRequest {
  nationalID: string;
  password: string;
}
مثال وهمي:
{
  "nationalID": "1000000000",
  "password": "ExamplePassword123!"
}
قواعد nationalID:
- 10 أرقام.
- يبدأ بـ 1 أو 2.
- لا يحتوي على مسافات أو شرطات.
Response
export interface AuthenticationUser {
  nationalID: string;
  displayName: string;
  roles: string[];
}
مثال:
{
  "nationalID": "1000000000",
  "displayName": "Example User",
  "roles": [
    "SuperAdmin"
  ]
}
الـ JWT لن يكون موجودًا في الـ JSON. سيصل كـ Cookie من السيرفر.

بعد Login:
- خزّن بيانات المستخدم فقط في الذاكرة أو state.
- لا تحفظ Token.
- لا تفك JWT في Angular.
- لا ترسل Authorization Header.
5. Register
الـ Register عام ومتاح بدون تسجيل دخول.
Endpoint
POST /api/Authentication/register
Request
export interface RegisterRequest {
  nationalID: string;
  displayName: string;
  email: string;
  userName: string;
  phoneNumber?: string;
  password: string;
  confirmPassword: string;
}
مثال:
{
  "nationalID": "1000000000",
  "displayName": "Example User",
  "email": "example@school.com",
  "userName": "example.user",
  "phoneNumber": "0500000000",
  "password": "ExamplePassword123!",
  "confirmPassword": "ExamplePassword123!"
}
Response:
{
  "nationalID": "1000000000",
  "displayName": "Example User",
  "roles": []
}
بعد Register سيضع backend Cookie تلقائيًا مثل Login.

مهم: المستخدم الجديد لا يحصل على SuperAdmin تلقائيًا.
6. Current User
Endpoint
GET /api/Authentication/CurrentUser
يستخدم Cookie تلقائيًا.

يتم استدعاؤه:
- عند تشغيل التطبيق.
- عند عمل Refresh للصفحة.
- لمعرفة هل الجلسة ما زالت صالحة.
إذا رجع:
401 Unauthorized
نفّذوا:
مسح بيانات المستخدم من state
توجيه المستخدم إلى /login
7. Logout
Endpoint
POST /api/Authentication/logout
لا يحتاج Authorization Header.

بعد نجاحه:
- backend يمسح access_token.
- Angular يمسح بيانات المستخدم من الذاكرة.
- التوجيه إلى Login.
8. CORS وCross-Origin Cookies
بما أن الـ frontend والـ API قد يكونان على Origins مختلفة، يجب أن يستخدم Angular:
withCredentials: true
ويجب أن يكون backend مضبوطًا على:
builder.Services.AddCors(options =>
{
    options.AddPolicy(
        "DevelopmentPolicy",
        policy =>
        {
            policy
                .WithOrigins(
                    builder.Configuration[
                        "URLs:ClientURL"]!)
                .AllowCredentials()
                .AllowAnyHeader()
                .AllowAnyMethod();
        });
});
في appsettings.Development.json:
{
  "URLs": {
    "BaseURL": "https://localhost:7102/",
    "ClientURL": "http://localhost:4200"
  }
}
في Production يجب وضع رابط Angular الحقيقي في:
URLs:ClientURL
ممنوع:
.AllowAnyOrigin()
مع:
.AllowCredentials()
9. CSRF
لأن Cookie يتم إرسالها تلقائيًا، يجب أن تكون الطلبات القادمة من Origin غير مسموح به مرفوضة.

يجب تطبيق Origin validation على:
POST
PUT
PATCH
DELETE
Origin المسموح يجب أن يقرأ من:
URLs:ClientURL
اختبار مطلوب:
- Request من Angular ينجح.
- Request من Origin مختلف يرجع 403.
- Request بدون Origin صحيح لا ينفذ عملية إدارية.
10. Admin Guard
الـ Dashboard متاح فقط للمستخدم الذي لديه:
SuperAdmin
أنشئوا routes:
/admin
/admin/news
/admin/news/create
/admin/news/edit/:id
/admin/our-pride
/admin/our-pride/create
/admin/our-pride/edit/:id
/admin/gallery
الـ guard يتحقق من بيانات المستخدم:
const isSuperAdmin =
  user.roles.includes('SuperAdmin');
إذا لم يكن المستخدم SuperAdmin:
امنع الدخول
وجّه إلى Unauthorized أو Home
الحماية الحقيقية موجودة أيضًا في backend، لذلك لا تعتمدوا على إخفاء الأزرار فقط.
11. Media Upload
رفع الملفات يتم قبل إنشاء News أو OurPride.
Endpoint
POST /api/Media/upload
متاح لـ:
SuperAdmin فقط
Body
multipart/form-data
الحقول:
File
Category
AltText
Categories
1 = News
2 = Gallery
3 = OurTeam
5 = OurPride
Angular Service
export interface MediaUploadResponse {
  id: number;
  fileId: string;
  fileName: string;
  url: string;
  type: number;
  size: number;
}
uploadMedia(
  file: File,
  category: number,
  altText: string
) {
  const formData = new FormData();

  formData.append('File', file);
  formData.append(
    'Category',
    category.toString()
  );
  formData.append('AltText', altText);

  return this.http.post<MediaUploadResponse>(
    `${environment.apiUrl}/Media/upload`,
    formData
  );
}
لا تضيفوا Content-Type يدويًا مع FormData.
Response
{
  "id": 19,
  "fileId": "6b0eec3eead997d09a0e2f31",
  "fileName": "image.jpg",
  "url": "https://ik.imagekit.io/...",
  "type": 1,
  "size": 189205
}
الـ id هو Media ID الذي سيُستخدم في News وOurPride.
12. إنشاء News
Flow
رفع ملف Category = 1
↓
استلام Media ID
↓
إرسال Create News باستخدام mediaIds
Endpoint
POST /api/News
Request
export interface CreatePostRequest {
  title: string;
  content: string;
  isPublished: boolean;
  mediaIds: number[];
}
مثال:
{
  "title": "عنوان الخبر",
  "content": "محتوى الخبر",
  "isPublished": true,
  "mediaIds": [19]
}
News Endpoints
GET    /api/News
GET    /api/News/{id}
GET    /api/News/admin
POST   /api/News
PUT    /api/News/{id}
DELETE /api/News/{id}/hide
PUT    /api/News/{id}/restore
DELETE /api/News/{id}/permanent
الإضافة والتعديل والإخفاء والاسترجاع والحذف النهائي تحتاج SuperAdmin.
13. تعديل News
PUT /api/News/{id}
{
  "title": "العنوان الجديد",
  "content": "المحتوى الجديد",
  "isPublished": true,
  "mediaIds": [20, 21]
}
قائمة mediaIds الجديدة تستبدل الملفات المرتبطة حاليًا بالخبر.
14. OurPride
ارفع الملفات باستخدام:
Category = 5
ثم:
POST /api/OurPride
{
  "title": "عنوان الإنجاز",
  "content": "تفاصيل الإنجاز",
  "isPublished": true,
  "mediaIds": [22]
}
Endpoints
GET    /api/OurPride
GET    /api/OurPride/{id}
GET    /api/OurPride/admin
POST   /api/OurPride
PUT    /api/OurPride/{id}
DELETE /api/OurPride/{id}/hide
PUT    /api/OurPride/{id}/restore
DELETE /api/OurPride/{id}/permanent
15. Gallery
لإضافة صورة أو فيديو إلى Gallery:
POST /api/Media/upload
مع:
Category = 2
عملية Upload تقوم بـ:
1. رفع الملف إلى ImageKit.
2. حفظ Media في Database.
3. إرجاع Media ID.
لا تستدعوا POST /api/Gallery بعد Upload إذا كان Upload ينشئ Media تلقائيًا، حتى لا يتم إنشاء سجل مكرر.
Gallery Endpoints
GET    /api/Gallery
GET    /api/Gallery/{id}
GET    /api/Gallery/admin
DELETE /api/Gallery/{id}/hide
PUT    /api/Gallery/{id}/restore
DELETE /api/Gallery/{id}/permanent
16. Admin Lists
News
GET /api/News/admin
يعرض:
- النشطة.
- المخفية.
- isDeleted.
- deletedAtUtc.
OurPride
GET /api/OurPride/admin
Gallery
GET /api/Gallery/admin
يعرض:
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
17. Hide / Restore / Permanent Delete
Hide
DELETE /api/News/{id}/hide
DELETE /api/OurPride/{id}/hide
DELETE /api/Gallery/{id}/hide
الإخفاء Soft Delete ولا يحذف البيانات.
Restore
PUT /api/News/{id}/restore
PUT /api/OurPride/{id}/restore
PUT /api/Gallery/{id}/restore
Permanent Delete
DELETE /api/News/{id}/permanent
DELETE /api/OurPride/{id}/permanent
DELETE /api/Gallery/{id}/permanent
استخدموا Confirmation Dialog قبل الحذف النهائي:
This action permanently deletes the item and cannot be undone.
18. Response Models
Post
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
Post Media
export interface PostMediaResponse {
  mediaId: number;
  fileName: string;
  filePath: string;
  altText: string;
  type: number;
}
Pagination
export interface PaginatedPostResponse {
  items: PostResponse[];
  pageIndex: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}
19. Error Handling
400 = Validation Error
401 = Cookie غير موجودة أو منتهية
403 = لا توجد صلاحية أو Origin غير مسموح
404 = العنصر غير موجود
500 = خطأ داخلي
في 401:
أعد المستخدم إلى Login
في 403:
اعرض Unauthorized
في 400 اعرض رسائل validation القادمة من backend.
20. اختبار التكامل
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
19. التأكد من حذف Gallery Media من Database وImageKit.
20. تجربة Origin غير مسموح به والتأكد من 403.
ملاحظات أمنية