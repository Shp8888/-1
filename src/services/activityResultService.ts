/**
 * خدمة حفظ نتائج الأنشطة — نقطة الربط بين المبرمجة الثانية والمبرمجة الثالثة (Supabase)
 *
 * في نسخة العرض الحالية (Web Preview): تُحفظ النتائج محلياً في localStorage
 * بنفس هيكل جدول Supabase المقترح `activity_results`.
 *
 * عند النقل إلى مشروع React Native + Expo وربط Supabase:
 * استبدل دالة Persist فقط بسطر:
 *   const { error } = await supabase.from('activity_results').insert(record);
 */

import type { ActivityResultRecord } from '../contracts/teamContracts';

const STORAGE_KEY_RESULTS = 'madarek_activity_results_v1';

export function loadActivityResults(): ActivityResultRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_RESULTS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveActivityResult(
  record: ActivityResultRecord
): Promise<{ ok: boolean; record: ActivityResultRecord }> {
  const existing = loadActivityResults();
  const next = [record, ...existing].slice(0, 50);
  try {
    window.localStorage.setItem(STORAGE_KEY_RESULTS, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }

  /*
   * جاهز للربط مع Supabase بواسطة المبرمجة الثالثة:
   * await supabase.from('activity_results').insert(record);
   */

  return { ok: true, record };
}

export function clearActivityResults(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY_RESULTS);
  } catch {
    // ignore
  }
}
