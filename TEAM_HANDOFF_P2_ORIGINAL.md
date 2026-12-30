# دليل تسليم المبرمجة الثانية — مشروع مدارك (الشاشتين 5 و6)

## الملفات المسؤولة عنها المبرمجة الثانية
- `src/contracts/teamContracts.ts` — عقود البيانات المشتركة بين المبرمجات الثلاث (تعمل كما هي في React Native + Expo).
- `src/engine/adaptiveActivityEngine.ts` — محرك التكيّف النقي (JavaScript/TypeScript بدون اعتماد على الويب).
- `src/services/activityResultService.ts` — نقطة حفظ النتائج وإرسالها للمبرمجة الثالثة (جاهزة للربط مع Supabase).
- `src/components/AppleAdaptiveActivity.tsx` — واجهة الشاشة 5 (العد البصري بالتفاحات) والشاشة 6 (السحب والإفلات إلى السلة).

## كيف يشتغل الانتقال التلقائي؟
- يبدأ الطفل في **الشاشة 5 (العد البصري بالتفاحات)**: يلمس كل تفاحة لتُعدّ بصوت واضح ثم يختار الرقم.
- يراقب المحرك: عدد المحاولات الخاطئة + وقت الاستجابة + طلبات المساعدة.
- عند ظهور مؤشرات تعثر (محاولتان خاطئتان، أو تجاوز وقت الانتظار حسب وتيرة الطفل، أو طلب المساعدة مرتين) ينتقل تلقائياً إلى **الشاشة 6 (السحب والإفلات إلى السلة)** مع شرح صوتي أبطأ.
- عند إتمام النشاط، يُحفظ سجل `ActivityResultRecord` متكاملاً (الطريقة الابتدائية والنهائية، سبب التحويل، المحاولات، الوقت) ليظهر مباشرة في تقرير المبرمجة الثالثة.

## جدول Supabase المقترح للمبرمجة الثالثة (`activity_results`)
```sql
create table activity_results (
  activity_id text primary key,
  child_id text not null,
  world_id text not null,
  skill_key text not null,
  skill_label text not null,
  target_number int not null,
  initial_mode text not null,
  final_mode text not null,
  display_modes_used jsonb not null,
  switched_automatically boolean default false,
  switch_reason text,
  attempts_count int not null,
  wrong_attempts int not null,
  correct_count int not null,
  hints_used int not null,
  response_time_ms int not null,
  is_mastered boolean default false,
  completed_at timestamptz not null
);
```

## عند النقل إلى React Native + Expo (VS Code + Expo Go)
1. انقلي الملفات الثلاثة النقية (`teamContracts.ts`, `adaptiveActivityEngine.ts`, `activityResultService.ts`) كما هي بدون أي تعديل في المنطق.
2. في `AppleAdaptiveActivity` استبدلي عناصر الويب بمكونات React Native (`View`, `Text`, `TouchableOpacity`, `PanResponder` للسحب والإفلات) مع `expo-speech` للنطق العربي.
3. في `activityResultService.ts` استبدلي `localStorage` بسطر الإرسال إلى Supabase.
