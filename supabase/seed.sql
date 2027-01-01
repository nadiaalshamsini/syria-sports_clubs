-- ============================================
-- GymMap Syria - Initial Seed Data
-- Pilot City: Homs
-- ============================================

-- 1. Cities
INSERT INTO public.cities (id, name, is_active)
VALUES (
    'homs',
    '{"ar": "حمص", "en": "Homs"}'::jsonb,
    true
)
ON CONFLICT (id) DO UPDATE
SET
    name = EXCLUDED.name,
    is_active = EXCLUDED.is_active;


-- 2. Sports
INSERT INTO public.sports (id, name, icon, is_active)
VALUES
    ('fitness', '{"ar": "لياقة بدنية", "en": "Fitness"}', 'dumbbell', true),
    ('bodybuilding', '{"ar": "كمال أجسام", "en": "Bodybuilding"}', 'biceps-flexed', true),
    ('football', '{"ar": "كرة قدم", "en": "Football"}', 'football', true),
    ('basketball', '{"ar": "كرة سلة", "en": "Basketball"}', 'basketball', true),
    ('volleyball', '{"ar": "كرة طائرة", "en": "Volleyball"}', 'volleyball', true),
    ('boxing', '{"ar": "ملاكمة", "en": "Boxing"}', 'boxing-glove', true),
    ('martial_arts', '{"ar": "فنون قتالية", "en": "Martial Arts"}', 'karate', true),
    ('swimming', '{"ar": "سباحة", "en": "Swimming"}', 'waves', true),
    ('crossfit', '{"ar": "كروس فيت", "en": "CrossFit"}', 'activity', true),
    ('gymnastics', '{"ar": "جمباز", "en": "Gymnastics"}', 'activity', true)
ON CONFLICT (id) DO UPDATE
SET
    name = EXCLUDED.name,
    icon = EXCLUDED.icon,
    is_active = EXCLUDED.is_active;