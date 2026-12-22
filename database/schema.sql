-- ============================================================================
-- ELWELL HUB x DOMARI — ELWELL APP
-- PostgreSQL Relational Database Schema (Section 21 & 22 of Project Brief)
-- Preserves immutable historical records & clinical provenance audit trails.
-- Designed for Rwanda Data Protection & Privacy Law compliance.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. users (Account information & RBAC)
CREATE TABLE users (
    id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    full_name         VARCHAR(150) NOT NULL,
    email             VARCHAR(180) UNIQUE NOT NULL,
    phone_number      VARCHAR(32) UNIQUE,
    password_hash     TEXT NOT NULL,
    role              VARCHAR(24) NOT NULL DEFAULT 'client' CHECK (role IN ('client', 'dietitian', 'admin')),
    preferred_lang    VARCHAR(8)  NOT NULL DEFAULT 'en' CHECK (preferred_lang IN ('en', 'rw')),
    subscription_tier VARCHAR(32) NOT NULL DEFAULT 'free' CHECK (subscription_tier IN ('free', 'premium', 'pro_consultation', 'institutional')),
    contact_verified  BOOLEAN NOT NULL DEFAULT FALSE,
    mfa_enabled       BOOLEAN NOT NULL DEFAULT FALSE,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at        TIMESTAMPTZ
);

-- 2. user_profiles (Versioned personal information)
CREATE TABLE user_profiles (
    id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    profile_version   INTEGER NOT NULL DEFAULT 1,
    date_of_birth     DATE NOT NULL,
    sex_for_calc      VARCHAR(16) NOT NULL CHECK (sex_for_calc IN ('female', 'male')),
    country           VARCHAR(80) NOT NULL DEFAULT 'Rwanda',
    district          VARCHAR(100),
    occupation        VARCHAR(120),
    household_context VARCHAR(120),
    preferred_units   VARCHAR(24) NOT NULL DEFAULT 'both' CHECK (preferred_units IN ('grams', 'household', 'both')),
    profile_photo_url TEXT,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, profile_version)
);

-- 3. health_assessments (Historical health, lifestyle, maternal & financial assessments)
CREATE TABLE health_assessments (
    id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id               UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    profile_version       INTEGER NOT NULL,
    maternal_status       VARCHAR(24) NOT NULL DEFAULT 'not_pregnant' CHECK (maternal_status IN ('not_pregnant', 'pregnant', 'breastfeeding', 'planning', 'postpartum')),
    gestational_week      SMALLINT,
    pre_pregnancy_wt_kg   NUMERIC(5,2),
    multiple_pregnancy    BOOLEAN DEFAULT FALSE,
    activity_level        VARCHAR(24) NOT NULL CHECK (activity_level IN ('sedentary', 'lightly_active', 'moderately_active', 'very_active', 'extremely_active')),
    sleep_hours           NUMERIC(3,1),
    meals_per_day         SMALLINT DEFAULT 5,
    budget_category       VARCHAR(24) CHECK (budget_category IN ('very_limited', 'low', 'moderate', 'flexible')),
    cooks_at_home         BOOLEAN DEFAULT TRUE,
    has_refrigerator      BOOLEAN DEFAULT FALSE,
    preferred_market      VARCHAR(120),
    joint_mobility_issue  BOOLEAN DEFAULT FALSE,
    assessed_by           VARCHAR(24) NOT NULL DEFAULT 'user' CHECK (assessed_by IN ('user', 'professional')),
    recorded_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. anthropometric_records (Immutable time-series body measurements)
CREATE TABLE anthropometric_records (
    id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    weight_kg         NUMERIC(5,2) NOT NULL,
    height_cm         NUMERIC(5,2) NOT NULL,
    bmi               NUMERIC(4,1) NOT NULL,
    waist_cm          NUMERIC(5,2),
    hip_cm            NUMERIC(5,2),
    waist_height_ratio NUMERIC(4,2),
    body_fat_pct      NUMERIC(4,1),
    recorded_source   VARCHAR(24) NOT NULL DEFAULT 'user' CHECK (recorded_source IN ('user', 'professional')),
    recorded_by_id    UUID REFERENCES users(id),
    recorded_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. medical_conditions (Diagnosed conditions with history)
CREATE TABLE medical_conditions (
    id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    condition_code    VARCHAR(64) NOT NULL,
    category          VARCHAR(48) NOT NULL,
    clinical_details  JSONB DEFAULT '{}'::JSONB, -- e.g. {"ckd_stage": 3, "egfr": 48}
    is_active         BOOLEAN NOT NULL DEFAULT TRUE,
    recorded_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. medications (Prescribed & current medications for interaction checks)
CREATE TABLE medications (
    id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id               UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    medication_name       VARCHAR(150) NOT NULL,
    dosage                VARCHAR(80),
    frequency             VARCHAR(80),
    reason_for_use        VARCHAR(150),
    is_prescribed         BOOLEAN NOT NULL DEFAULT TRUE,
    dietary_restrictions  TEXT,
    is_active             BOOLEAN NOT NULL DEFAULT TRUE,
    recorded_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. allergies (Food allergies & intolerances)
CREATE TABLE allergies (
    id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    allergen_code     VARCHAR(64) NOT NULL,
    severity          VARCHAR(24) DEFAULT 'moderate' CHECK (severity IN ('mild', 'moderate', 'severe')),
    notes             TEXT,
    recorded_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. food_preferences (Dietary patterns, favourites & dislikes)
CREATE TABLE food_preferences (
    id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    dietary_pattern   VARCHAR(32) NOT NULL DEFAULT 'omnivore',
    favourite_foods   TEXT[] DEFAULT '{}',
    disliked_foods    TEXT[] DEFAULT '{}',
    cultural_avoids   TEXT[] DEFAULT '{}',
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. nutrition_goals (Versioned personal health goals)
CREATE TABLE nutrition_goals (
    id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    primary_goal      VARCHAR(64) NOT NULL,
    secondary_goals   TEXT[] DEFAULT '{}',
    target_weight_kg  NUMERIC(5,2),
    timeframe_weeks   SMALLINT,
    reason            TEXT,
    safety_validated  BOOLEAN NOT NULL DEFAULT TRUE,
    is_active         BOOLEAN NOT NULL DEFAULT TRUE,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. food_items (Verified Rwandan Food Composition Database)
CREATE TABLE food_items (
    id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code                  VARCHAR(64) UNIQUE NOT NULL,
    name_en               VARCHAR(160) NOT NULL,
    name_rw               VARCHAR(160) NOT NULL,
    scientific_name       VARCHAR(160),
    category              VARCHAR(48) NOT NULL,
    preparation_method    VARCHAR(80) NOT NULL,
    raw_or_cooked         VARCHAR(16) NOT NULL CHECK (raw_or_cooked IN ('raw', 'cooked')),
    standard_serving_g    NUMERIC(6,1) NOT NULL,
    household_measure_en  VARCHAR(140) NOT NULL,
    household_measure_rw  VARCHAR(140) NOT NULL,
    kcal_per_100g         NUMERIC(6,1) NOT NULL,
    carbs_g               NUMERIC(5,1) NOT NULL,
    protein_g             NUMERIC(5,1) NOT NULL,
    fat_g                 NUMERIC(5,1) NOT NULL,
    saturated_fat_g       NUMERIC(5,1),
    fibre_g               NUMERIC(5,1) NOT NULL,
    total_sugars_g        NUMERIC(5,1),
    sodium_mg             NUMERIC(6,1),
    potassium_mg          NUMERIC(6,1),
    calcium_mg            NUMERIC(6,1),
    iron_mg               NUMERIC(5,2),
    zinc_mg               NUMERIC(5,2),
    vitamins_json         JSONB DEFAULT '{}'::JSONB,
    cost_tier             VARCHAR(24) DEFAULT 'low',
    est_price_rwf_per_kg  INTEGER,
    allergen_tags         TEXT[] DEFAULT '{}',
    reference_source      VARCHAR(180) NOT NULL,
    verification_status   VARCHAR(24) NOT NULL DEFAULT 'verified',
    db_version            VARCHAR(32) NOT NULL,
    updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. food_recipes (Composite Rwandan dishes & ingredient proportions)
CREATE TABLE food_recipes (
    id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    composite_food_id UUID NOT NULL REFERENCES food_items(id) ON DELETE CASCADE,
    ingredient_food_id UUID NOT NULL REFERENCES food_items(id),
    proportion_pct    NUMERIC(5,2) NOT NULL CHECK (proportion_pct > 0 AND proportion_pct <= 100),
    notes             TEXT
);

-- 12. meal_plans (Versioned generated meal plans with full clinical provenance)
CREATE TABLE meal_plans (
    id                      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id                 UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    duration_days           SMALLINT NOT NULL CHECK (duration_days IN (1, 3, 7, 14, 30)),
    profile_version_used    INTEGER NOT NULL,
    calc_engine_version     VARCHAR(40) NOT NULL,
    food_db_version         VARCHAR(40) NOT NULL,
    protocol_version        VARCHAR(40) NOT NULL,
    safety_checks_json      JSONB NOT NULL DEFAULT '[]'::JSONB,
    origin_type             VARCHAR(24) NOT NULL DEFAULT 'ai_generated' CHECK (origin_type IN ('ai_generated', 'pro_reviewed', 'pro_modified')),
    reviewed_by_user_id     UUID REFERENCES users(id),
    reviewed_at             TIMESTAMPTZ,
    generated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. meal_plan_items (Individual meals & exact food portions)
CREATE TABLE meal_plan_items (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    meal_plan_id        UUID NOT NULL REFERENCES meal_plans(id) ON DELETE CASCADE,
    day_number          SMALLINT NOT NULL,
    meal_slot           VARCHAR(32) NOT NULL,
    food_item_id        UUID NOT NULL REFERENCES food_items(id),
    quantity_grams      NUMERIC(6,1) NOT NULL,
    household_display_en VARCHAR(160),
    household_display_rw VARCHAR(160),
    prep_instructions_en TEXT,
    prep_instructions_rw TEXT
);

-- 14. nutrient_records (Calculated daily & plan nutritional totals)
CREATE TABLE nutrient_records (
    id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    meal_plan_id      UUID NOT NULL REFERENCES meal_plans(id) ON DELETE CASCADE,
    day_number        SMALLINT NOT NULL,
    total_kcal        NUMERIC(7,1) NOT NULL,
    total_carbs_g     NUMERIC(6,1) NOT NULL,
    total_protein_g   NUMERIC(6,1) NOT NULL,
    total_fat_g       NUMERIC(6,1) NOT NULL,
    total_fibre_g     NUMERIC(6,1) NOT NULL,
    total_sodium_mg   NUMERIC(7,1),
    total_potassium_mg NUMERIC(7,1),
    total_iron_mg     NUMERIC(6,2),
    total_calcium_mg  NUMERIC(7,1),
    water_target_ml   INTEGER NOT NULL
);

-- 15. follow_up_records (Periodic assessments & AI progress interpretation)
CREATE TABLE follow_up_records (
    id                   UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id              UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    anthropometric_id    UUID REFERENCES anthropometric_records(id),
    bp_systolic          SMALLINT,
    bp_diastolic         SMALLINT,
    blood_glucose_mg_dl  NUMERIC(5,1),
    glucose_timing       VARCHAR(24) CHECK (glucose_timing IN ('fasting', 'random', 'post_meal')),
    meal_adherence_pct   SMALLINT CHECK (meal_adherence_pct BETWEEN 0 AND 100),
    sleep_hours          NUMERIC(3,1),
    energy_level         VARCHAR(32),
    digestive_symptoms   TEXT,
    challenges_notes     TEXT,
    ai_interpretation    JSONB DEFAULT '{}'::JSONB,
    escalation_triggered BOOLEAN NOT NULL DEFAULT FALSE,
    recorded_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. activity_records (Physical activity & exercise logs)
CREATE TABLE activity_records (
    id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    activity_type     VARCHAR(80) NOT NULL,
    duration_minutes  SMALLINT NOT NULL,
    distance_km       NUMERIC(5,2),
    intensity         VARCHAR(24),
    steps             INTEGER,
    feedback          TEXT,
    recorded_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 17. hydration_records (Daily water intake tracking)
CREATE TABLE hydration_records (
    id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    log_date          DATE NOT NULL,
    intake_ml         INTEGER NOT NULL DEFAULT 0,
    target_ml         INTEGER NOT NULL,
    fluid_restricted  BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, log_date)
);

-- 18. progress_reports (Generated PDF/snapshot reports)
CREATE TABLE progress_reports (
    id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    report_type       VARCHAR(40) NOT NULL,
    language          VARCHAR(8) NOT NULL DEFAULT 'en',
    snapshot_json     JSONB NOT NULL,
    generated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 19. notifications (Reminders & follow-up alerts)
CREATE TABLE notifications (
    id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    notif_type        VARCHAR(40) NOT NULL,
    title_en          VARCHAR(160) NOT NULL,
    title_rw          VARCHAR(160) NOT NULL,
    scheduled_for     TIMESTAMPTZ NOT NULL,
    sent_at           TIMESTAMPTZ,
    read_at           TIMESTAMPTZ
);

-- 20. professional_notes (Dietitian/clinician observations)
CREATE TABLE professional_notes (
    id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    author_user_id    UUID NOT NULL REFERENCES users(id),
    meal_plan_id      UUID REFERENCES meal_plans(id),
    note_text         TEXT NOT NULL,
    escalation_status VARCHAR(24) DEFAULT 'reviewed',
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 21. consent_records (Explicit data-processing & sharing consent logs)
CREATE TABLE consent_records (
    id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    consent_scope     VARCHAR(64) NOT NULL,
    granted           BOOLEAN NOT NULL,
    policy_version    VARCHAR(24) NOT NULL,
    recorded_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 22. audit_logs (Security, clinical review & data-access history)
CREATE TABLE audit_logs (
    id                BIGSERIAL PRIMARY KEY,
    actor_user_id     UUID REFERENCES users(id),
    action_code       VARCHAR(64) NOT NULL,
    target_entity     VARCHAR(80) NOT NULL,
    target_id         VARCHAR(80),
    metadata_json     JSONB DEFAULT '{}'::JSONB,
    ip_address        INET,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Core Performance Indexes
CREATE INDEX idx_anthro_user_date    ON anthropometric_records (user_id, recorded_at DESC);
CREATE INDEX idx_meal_plans_user     ON meal_plans (user_id, generated_at DESC);
CREATE INDEX idx_follow_ups_user     ON follow_up_records (user_id, recorded_at DESC);
CREATE INDEX idx_food_items_cat      ON food_items (category, verification_status);
CREATE INDEX idx_audit_logs_created  ON audit_logs (created_at DESC);
