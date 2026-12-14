/* File generato da scripts/build-classic.mjs. Non modificare direttamente. */
(() => {
    'use strict';

    const modelApi = (() => {
        const DATABASE_KIND = 'learning-planner-database';
        const PLAN_KIND = 'learning-plan';
        const SCHEMA_VERSION = 2;
        const RELEASE_DATABASE_SCHEMA_VERSION = 3;
        const RELEASE_PLAN_SCHEMA_VERSION = 9;

        const SUPPORTED_RELEASE_PLAN_SCHEMA_VERSIONS = [1, 2, 3, 4, 5, 6, 7, 8, RELEASE_PLAN_SCHEMA_VERSION];
        const RELEASE_SCHEDULE_MODES = ['clock_slots', 'abstract_weekly_capacity'];
        const RELEASE_EFFORT_UNITS = ['clock_minutes', 'agentic_equivalent_minutes'];
        const RELEASE_COMPARISON_STATUSES = ['changed', 'unchanged', 'not_comparable'];
        const RELEASE_COMPARISON_KINDS = ['increase', 'decrease', 'changed', 'added', 'removed', 'unchanged'];
        const ACTUAL_WORK_TIMING_KINDS = ['clock_interval', 'unplaced_duration', 'open_interval'];
        const ACTUAL_WORK_REFERENCE_KINDS = ['task', 'issue', 'pr'];
        const SCHEDULE_RECONCILIATION_KINDS = ['planned', 'anticipated', 'added', 'added_and_anticipated'];
        const VERIFIED_OUTPUT_EVIDENCE_STATUSES = new Set([
            'closed',
            'complete',
            'completed',
            'merged',
            'passed',
            'reconciled'
        ]);
        const DELIVERY_DEPENDENCY_TYPES = [
            'required_before_start',
            'overlap_after_design',
            'required_at_final_gate',
            'required_at_paid_gate'
        ];

        const RELEASE_STATUSES = [
            'complete',
            'validation',
            'in_progress',
            'partial',
            'config_gated',
            'blocked',
            'not_started',
            'future',
            'superseded'
        ];

        const RELEASE_READINESS_STATUSES = [
            'ready',
            'not_ready',
            'partially_scheduled',
            'not_assessed'
        ];

        const DAY_KEYS = [
            'monday',
            'tuesday',
            'wednesday',
            'thursday',
            'friday',
            'saturday',
            'sunday'
        ];

        const TOPIC_KINDS = ['theory', 'practice', 'exercise', 'project', 'other'];
        const CATEGORY_ROLES = ['focus', 'busy', 'neutral'];
        const MODULE_MODES = ['work', 'buffer'];

        const DEFAULT_COLORS = [
            '#2563eb',
            '#059669',
            '#7c3aed',
            '#db2777',
            '#ea580c',
            '#0891b2',
            '#4f46e5',
            '#65a30d'
        ];

        const LEGACY_DAY_MAP = {
            'Lunedì': 'monday',
            'Martedì': 'tuesday',
            'Mercoledì': 'wednesday',
            'Giovedì': 'thursday',
            'Venerdì': 'friday',
            'Sabato': 'saturday',
            'Domenica': 'sunday'
        };

        function clone(value) {
            return JSON.parse(JSON.stringify(value));
        }

        function nowIso() {
            return new Date().toISOString();
        }

        function todayIso() {
            return nowIso().slice(0, 10);
        }

        function createId(prefix = 'item') {
            if (globalThis.crypto?.randomUUID) {
                return `${prefix}-${globalThis.crypto.randomUUID()}`;
            }
            return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
        }

        function createEmptyWeekTemplate() {
            return Object.fromEntries(DAY_KEYS.map(day => [day, []]));
        }

        function createEmptyDatabase() {
            const timestamp = nowIso();

            return {
                kind: DATABASE_KIND,
                schemaVersion: SCHEMA_VERSION,
                metadata: {
                    id: createId('database'),
                    name: 'Nuovo planner',
                    description: '',
                    locale: 'it-IT',
                    timeZone: 'Europe/Rome',
                    createdAt: timestamp,
                    updatedAt: timestamp
                },
                settings: {
                    weekStartsOn: 1,
                    planningMode: 'sequential',
                    estimationMultipliers: Object.fromEntries(TOPIC_KINDS.map(kind => [kind, 1])),
                    calendarExceptions: []
                },
                categories: [
                    { id: 'focus', label: 'Studio', icon: '📚', color: '#2563eb', role: 'focus' },
                    { id: 'other', label: 'Altro', icon: '📌', color: '#64748b', role: 'neutral' }
                ],
                weekTemplate: createEmptyWeekTemplate(),
                plan: {
                    kind: PLAN_KIND,
                    schemaVersion: SCHEMA_VERSION,
                    id: createId('plan'),
                    title: 'Nuovo percorso',
                    description: '',
                    startDate: todayIso(),
                    weeklyTargetMinutes: null,
                    modules: []
                },
                state: {
                    progress: {}
                }
            };
        }

        function databaseHasContent(database) {
            return Array.isArray(database?.plan?.modules) && database.plan.modules.length > 0;
        }

        function requireObject(value, path) {
            if (!value || typeof value !== 'object' || Array.isArray(value)) {
                throw new Error(`${path} deve essere un oggetto.`);
            }
            return value;
        }

        function requireArray(value, path) {
            if (!Array.isArray(value)) {
                throw new Error(`${path} deve essere una lista.`);
            }
            return value;
        }

        function requiredString(value, path, maxLength = 240) {
            const normalized = String(value ?? '').trim();
            if (!normalized) {
                throw new Error(`${path} è obbligatorio.`);
            }
            if (normalized.length > maxLength) {
                throw new Error(`${path} supera ${maxLength} caratteri.`);
            }
            return normalized;
        }

        function optionalString(value, maxLength = 2000) {
            return String(value ?? '').trim().slice(0, maxLength);
        }

        function validId(value, path) {
            const id = requiredString(value, path, 120);
            if (!/^[a-zA-Z0-9][a-zA-Z0-9._:-]*$/.test(id)) {
                throw new Error(`${path} contiene caratteri non supportati.`);
            }
            return id;
        }

        function validColor(value, fallback) {
            const color = String(value || fallback).trim();
            return /^#[0-9a-fA-F]{6}$/.test(color) ? color.toLowerCase() : fallback;
        }

        function validDate(value, path) {
            const date = String(value ?? '').trim();
            if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
                throw new Error(`${path} deve usare il formato YYYY-MM-DD.`);
            }
            const [year, month, day] = date.split('-').map(Number);
            const parsed = new Date(Date.UTC(year, month - 1, day));
            if (
                parsed.getUTCFullYear() !== year
                || parsed.getUTCMonth() !== month - 1
                || parsed.getUTCDate() !== day
            ) {
                throw new Error(`${path} non contiene una data valida.`);
            }
            return date;
        }

        function validTime(value, path) {
            const time = String(value ?? '').trim();
            const match = /^(\d{2}):(\d{2})$/.exec(time);
            if (!match || Number(match[1]) > 23 || Number(match[2]) > 59) {
                throw new Error(`${path} deve usare un orario HH:MM valido.`);
            }
            return time;
        }

        function validTimestamp(value, path) {
            const timestamp = String(value ?? '').trim();
            if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/.test(timestamp)) {
                throw new Error(`${path} deve usare un timestamp ISO con secondi e offset.`);
            }
            if (!Number.isFinite(Date.parse(timestamp))) {
                throw new Error(`${path} non contiene un timestamp valido.`);
            }
            return timestamp;
        }

        function timeToMinutes(value) {
            const [hours, minutes] = value.split(':').map(Number);
            return hours * 60 + minutes;
        }

        function finitePositive(value, path, { integer = false, allowNull = false } = {}) {
            if (allowNull && (value === null || value === undefined || value === '')) {
                return null;
            }
            const number = Number(value);
            if (!Number.isFinite(number) || number <= 0 || (integer && !Number.isInteger(number))) {
                throw new Error(`${path} deve essere un numero positivo${integer ? ' intero' : ''}.`);
            }
            return number;
        }

        function finiteNonNegative(value, path, { integer = false } = {}) {
            const number = Number(value);
            if (!Number.isFinite(number) || number < 0 || (integer && !Number.isInteger(number))) {
                throw new Error(`${path} deve essere un numero non negativo${integer ? ' intero' : ''}.`);
            }
            return number;
        }

        function validPercentage(value, path) {
            const number = finiteNonNegative(value, path);
            if (number > 100) {
                throw new Error(`${path} deve essere compreso tra 0 e 100.`);
            }
            return Math.round(number * 10) / 10;
        }

        function optionalDate(value, path) {
            const normalized = String(value ?? '').trim();
            return normalized ? validDate(normalized, path) : '';
        }

        function validStatus(value, path) {
            const status = String(value || 'not_started');
            if (!RELEASE_STATUSES.includes(status)) {
                throw new Error(`${path} non è supportato.`);
            }
            return status;
        }

        function validReadinessStatus(value, path) {
            const status = String(value || 'not_assessed');
            if (!RELEASE_READINESS_STATUSES.includes(status)) {
                throw new Error(`${path} non è uno stato di readiness supportato.`);
            }
            return status;
        }

        function normalizeStringList(input, path, maxLength = 500) {
            const values = Array.isArray(input) ? input : [];
            return values.map((value, index) => requiredString(value, `${path}[${index}]`, maxLength));
        }

        function uniqueIds(items, path) {
            const ids = new Set();
            items.forEach((item, index) => {
                if (ids.has(item.id)) {
                    throw new Error(`${path}[${index}].id è duplicato (${item.id}).`);
                }
                ids.add(item.id);
            });
        }

        function summarizeReconciliationEvidence(releasePlan, activity) {
            const evidenceById = new Map(
                (releasePlan?.actualWorkLog?.outputEvidence || []).map(item => [item.id, item])
            );
            const evidenceIds = activity?.verificationEvidenceIds || [];
            const evidence = evidenceIds.map(evidenceId => evidenceById.get(evidenceId)).filter(Boolean);
            const verified = activity?.status === 'complete'
                && evidenceIds.length > 0
                && evidence.length === evidenceIds.length
                && evidence.every(item => VERIFIED_OUTPUT_EVIDENCE_STATUSES.has(String(item.status).toLowerCase()));
            return {
                verified,
                label: verified ? 'Evidenza verificata' : 'Evidenza non verificata',
                evidence
            };
        }

        function normalizeLocale(locale) {
            const value = optionalString(locale || 'it-IT', 40) || 'it-IT';
            try {
                new Intl.DateTimeFormat(value);
                return value;
            } catch {
                throw new Error(`Locale non supportato: ${value}.`);
            }
        }

        function normalizeTimeZone(timeZone) {
            const value = optionalString(timeZone || 'UTC', 80) || 'UTC';
            try {
                new Intl.DateTimeFormat('it-IT', { timeZone: value });
                return value;
            } catch {
                throw new Error(`Fuso orario non supportato: ${value}.`);
            }
        }

        function normalizeCategories(input) {
            const categories = requireArray(input, 'categories').map((category, index) => {
                requireObject(category, `categories[${index}]`);
                const role = String(category.role || 'neutral');
                if (!CATEGORY_ROLES.includes(role)) {
                    throw new Error(`categories[${index}].role non è supportato.`);
                }
                return {
                    id: validId(category.id, `categories[${index}].id`),
                    label: requiredString(category.label, `categories[${index}].label`, 80),
                    icon: optionalString(category.icon || '📌', 16) || '📌',
                    color: validColor(category.color, DEFAULT_COLORS[index % DEFAULT_COLORS.length]),
                    role
                };
            });

            uniqueIds(categories, 'categories');
            if (!categories.some(category => category.role === 'focus')) {
                throw new Error('È necessaria almeno una categoria con ruolo focus.');
            }
            return categories;
        }

        function normalizeWeekTemplate(input, categoryIds) {
            const source = requireObject(input, 'weekTemplate');
            const result = createEmptyWeekTemplate();

            DAY_KEYS.forEach(day => {
                const sessions = Array.isArray(source[day]) ? source[day] : [];
                result[day] = sessions.map((session, index) => {
                    requireObject(session, `weekTemplate.${day}[${index}]`);
                    const start = validTime(session.start, `weekTemplate.${day}[${index}].start`);
                    const end = validTime(session.end, `weekTemplate.${day}[${index}].end`);
                    if (timeToMinutes(end) <= timeToMinutes(start)) {
                        throw new Error(`weekTemplate.${day}[${index}] deve terminare dopo l'inizio.`);
                    }
                    const categoryId = validId(session.categoryId, `weekTemplate.${day}[${index}].categoryId`);
                    if (!categoryIds.has(categoryId)) {
                        throw new Error(`Categoria sconosciuta in weekTemplate.${day}[${index}]: ${categoryId}.`);
                    }
                    return {
                        id: validId(session.id || createId('slot'), `weekTemplate.${day}[${index}].id`),
                        start,
                        end,
                        label: optionalString(session.label, 240),
                        categoryId
                    };
                }).sort((left, right) => left.start.localeCompare(right.start));
                uniqueIds(result[day], `weekTemplate.${day}`);
            });

            return result;
        }

        function normalizeMultipliers(input) {
            const source = input && typeof input === 'object' ? input : {};
            return Object.fromEntries(TOPIC_KINDS.map(kind => [
                kind,
                finitePositive(source[kind] ?? 1, `settings.estimationMultipliers.${kind}`)
            ]));
        }

        function normalizeExceptions(input) {
            const exceptions = Array.isArray(input) ? input : [];
            const result = exceptions.map((exception, index) => {
                requireObject(exception, `settings.calendarExceptions[${index}]`);
                return {
                    id: validId(exception.id || createId('exception'), `settings.calendarExceptions[${index}].id`),
                    date: validDate(exception.date, `settings.calendarExceptions[${index}].date`),
                    label: optionalString(exception.label || 'Indisponibile', 160) || 'Indisponibile',
                    focusAvailable: exception.focusAvailable === true
                };
            });
            uniqueIds(result, 'settings.calendarExceptions');
            return result.sort((left, right) => left.date.localeCompare(right.date));
        }

        function normalizeTopic(topic, path) {
            requireObject(topic, path);
            const kind = String(topic.kind || 'other');
            if (!TOPIC_KINDS.includes(kind)) {
                throw new Error(`${path}.kind non è supportato.`);
            }
            return {
                id: validId(topic.id || createId('topic'), `${path}.id`),
                title: requiredString(topic.title, `${path}.title`, 300),
                kind,
                estimatedMinutes: finitePositive(topic.estimatedMinutes, `${path}.estimatedMinutes`, { integer: true })
            };
        }

        function normalizePlan(input) {
            const source = requireObject(input, 'plan');
            if (source.kind !== PLAN_KIND) {
                throw new Error(`Tipo di piano non supportato: ${source.kind || '(mancante)'}.`);
            }
            if (Number(source.schemaVersion) !== SCHEMA_VERSION) {
                throw new Error(`Versione del piano non supportata: ${source.schemaVersion}.`);
            }

            const modules = requireArray(source.modules, 'plan.modules').map((module, index) => {
                const path = `plan.modules[${index}]`;
                requireObject(module, path);
                const mode = String(module.mode || 'work');
                if (!MODULE_MODES.includes(mode)) {
                    throw new Error(`${path}.mode non è supportato.`);
                }
                const topics = Array.isArray(module.topics)
                    ? module.topics.map((topic, topicIndex) => normalizeTopic(topic, `${path}.topics[${topicIndex}]`))
                    : [];
                uniqueIds(topics, `${path}.topics`);
                const normalized = {
                    id: validId(module.id || createId('module'), `${path}.id`),
                    title: requiredString(module.title, `${path}.title`, 240),
                    color: validColor(module.color, DEFAULT_COLORS[index % DEFAULT_COLORS.length]),
                    mode,
                    topics
                };
                if (mode === 'buffer') {
                    normalized.fixedWeeks = finitePositive(module.fixedWeeks ?? 1, `${path}.fixedWeeks`, { integer: true });
                }
                return normalized;
            });
            uniqueIds(modules, 'plan.modules');

            const topicIds = new Set();
            modules.flatMap(module => module.topics).forEach(topic => {
                if (topicIds.has(topic.id)) {
                    throw new Error(`ID argomento duplicato nel piano: ${topic.id}.`);
                }
                topicIds.add(topic.id);
            });

            return {
                kind: PLAN_KIND,
                schemaVersion: SCHEMA_VERSION,
                id: validId(source.id || createId('plan'), 'plan.id'),
                title: requiredString(source.title, 'plan.title', 240),
                description: optionalString(source.description, 2000),
                startDate: validDate(source.startDate, 'plan.startDate'),
                weeklyTargetMinutes: finitePositive(
                    source.weeklyTargetMinutes,
                    'plan.weeklyTargetMinutes',
                    { integer: true, allowNull: true }
                ),
                modules
            };
        }

        function normalizeProgress(input, topicIds) {
            const source = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
            const result = {};
            Object.entries(source).forEach(([topicId, progress]) => {
                if (!topicIds.has(topicId) || !progress || typeof progress !== 'object') return;
                const completedMinutes = Math.max(0, Math.round(Number(progress.completedMinutes) || 0));
                result[topicId] = {
                    completedMinutes,
                    completed: progress.completed === true
                };
            });
            return result;
        }

        function normalizeReleaseEvidence(input, path) {
            return (Array.isArray(input) ? input : []).map((item, index) => {
                const itemPath = `${path}[${index}]`;
                requireObject(item, itemPath);
                return {
                    type: optionalString(item.type || 'repository', 60) || 'repository',
                    reference: requiredString(item.reference, `${itemPath}.reference`, 240),
                    summary: requiredString(item.summary, `${itemPath}.summary`, 1000),
                    observedAt: optionalDate(item.observedAt, `${itemPath}.observedAt`)
                };
            });
        }

        function normalizeActualWorkLog(input, path, topicIds, workPackageIds) {
            const source = requireObject(input, path);
            const semanticsInput = requireObject(source.semantics, `${path}.semantics`);
            const sources = requireArray(source.sources, `${path}.sources`).map((item, index) => {
                const itemPath = `${path}.sources[${index}]`;
                requireObject(item, itemPath);
                return {
                    id: validId(item.id, `${itemPath}.id`),
                    type: requiredString(item.type, `${itemPath}.type`, 80),
                    reference: requiredString(item.reference, `${itemPath}.reference`, 500),
                    summary: requiredString(item.summary, `${itemPath}.summary`, 1000),
                    observedAt: validDate(item.observedAt, `${itemPath}.observedAt`)
                };
            });
            uniqueIds(sources, `${path}.sources`);
            const sourceIds = new Set(sources.map(item => item.id));
            const outputEvidence = requireArray(source.outputEvidence, `${path}.outputEvidence`).map((item, index) => {
                const itemPath = `${path}.outputEvidence[${index}]`;
                requireObject(item, itemPath);
                const publishedAt = validTimestamp(item.publishedAt, `${itemPath}.publishedAt`);
                const finalizedAt = item.finalizedAt
                    ? validTimestamp(item.finalizedAt, `${itemPath}.finalizedAt`)
                    : '';
                if (finalizedAt && Date.parse(finalizedAt) < Date.parse(publishedAt)) {
                    throw new Error(`${itemPath}.finalizedAt precede publishedAt.`);
                }
                return {
                    id: validId(item.id, `${itemPath}.id`),
                    type: requiredString(item.type, `${itemPath}.type`, 80),
                    reference: requiredString(item.reference, `${itemPath}.reference`, 240),
                    status: requiredString(item.status, `${itemPath}.status`, 80),
                    publishedAt,
                    finalizedAt,
                    summary: requiredString(item.summary, `${itemPath}.summary`, 1500)
                };
            });
            uniqueIds(outputEvidence, `${path}.outputEvidence`);
            const outputEvidenceIds = new Set(outputEvidence.map(item => item.id));

            const entries = requireArray(source.entries, `${path}.entries`).map((entry, index) => {
                const itemPath = `${path}.entries[${index}]`;
                requireObject(entry, itemPath);
                const topicId = entry.topicId ? validId(entry.topicId, `${itemPath}.topicId`) : '';
                if (topicId && !topicIds.has(topicId)) {
                    throw new Error(`${itemPath}.topicId contiene l'argomento sconosciuto ${topicId}.`);
                }
                const mappedWorkPackageIds = normalizeStringList(
                    entry.workPackageIds,
                    `${itemPath}.workPackageIds`,
                    120
                ).map((workPackageId, workPackageIndex) => validId(
                    workPackageId,
                    `${itemPath}.workPackageIds[${workPackageIndex}]`
                ));
                mappedWorkPackageIds.forEach(workPackageId => {
                    if (!workPackageIds.has(workPackageId)) {
                        throw new Error(`${itemPath}.workPackageIds contiene il WP sconosciuto ${workPackageId}.`);
                    }
                });

                const references = requireArray(entry.references, `${itemPath}.references`).map((reference, referenceIndex) => {
                    const referencePath = `${itemPath}.references[${referenceIndex}]`;
                    requireObject(reference, referencePath);
                    const kind = requiredString(reference.kind, `${referencePath}.kind`, 40);
                    if (!ACTUAL_WORK_REFERENCE_KINDS.includes(kind)) {
                        throw new Error(`${referencePath}.kind non è supportato.`);
                    }
                    return {
                        kind,
                        reference: requiredString(reference.reference, `${referencePath}.reference`, 240)
                    };
                });
                if (references.length === 0) {
                    throw new Error(`${itemPath}.references deve contenere almeno task, issue o PR.`);
                }

                const timingInput = requireObject(entry.timing, `${itemPath}.timing`);
                const timingKind = requiredString(timingInput.kind, `${itemPath}.timing.kind`, 40);
                if (!ACTUAL_WORK_TIMING_KINDS.includes(timingKind)) {
                    throw new Error(`${itemPath}.timing.kind non è supportato.`);
                }
                let timing;
                if (timingKind === 'clock_interval') {
                    const startAt = validTimestamp(timingInput.startAt, `${itemPath}.timing.startAt`);
                    const endAt = validTimestamp(timingInput.endAt, `${itemPath}.timing.endAt`);
                    const actualClockElapsedSeconds = finitePositive(
                        timingInput.actualClockElapsedSeconds,
                        `${itemPath}.timing.actualClockElapsedSeconds`,
                        { integer: true }
                    );
                    const observedDuration = (Date.parse(endAt) - Date.parse(startAt)) / 1000;
                    if (observedDuration <= 0 || !Number.isInteger(observedDuration)) {
                        throw new Error(`${itemPath}.timing deve terminare dopo l'inizio.`);
                    }
                    if (observedDuration !== actualClockElapsedSeconds) {
                        throw new Error(`${itemPath}.timing.actualClockElapsedSeconds diverge dall'intervallo di orologio.`);
                    }
                    const startOffset = startAt.endsWith('Z') ? 'Z' : startAt.slice(-6);
                    const endOffset = endAt.endsWith('Z') ? 'Z' : endAt.slice(-6);
                    if (startOffset !== endOffset) {
                        throw new Error(`${itemPath}.timing deve essere diviso in due intervalli al cambio di offset.`);
                    }
                    if (startAt.slice(0, 10) !== validDate(entry.date, `${itemPath}.date`)) {
                        throw new Error(`${itemPath}.date deve coincidere con la data locale di inizio.`);
                    }
                    timing = {
                        kind: timingKind,
                        startAt,
                        endAt,
                        timeZone: normalizeTimeZone(timingInput.timeZone),
                        actualClockElapsedSeconds
                    };
                } else if (timingKind === 'unplaced_duration') {
                    if (
                        String(timingInput.startAt ?? '').trim()
                        || String(timingInput.endAt ?? '').trim()
                        || Object.hasOwn(timingInput, 'actualClockElapsedSeconds')
                    ) {
                        throw new Error(`${itemPath}.timing non può contenere un intervallo per una durata non collocata.`);
                    }
                    timing = {
                        kind: timingKind,
                        attestedDurationSeconds: finitePositive(
                            timingInput.attestedDurationSeconds,
                            `${itemPath}.timing.attestedDurationSeconds`,
                            { integer: true }
                        )
                    };
                } else {
                    if (
                        String(timingInput.endAt ?? '').trim()
                        || Object.hasOwn(timingInput, 'actualClockElapsedSeconds')
                        || Object.hasOwn(timingInput, 'attestedDurationSeconds')
                    ) {
                        throw new Error(`${itemPath}.timing non può chiudere o quantificare un intervallo ancora aperto.`);
                    }
                    const startAt = validTimestamp(timingInput.startAt, `${itemPath}.timing.startAt`);
                    if (startAt.slice(0, 10) !== validDate(entry.date, `${itemPath}.date`)) {
                        throw new Error(`${itemPath}.date deve coincidere con la data locale di inizio.`);
                    }
                    timing = {
                        kind: timingKind,
                        startAt,
                        timeZone: normalizeTimeZone(timingInput.timeZone)
                    };
                }
                const timestampSourceId = validId(entry.timestampSourceId, `${itemPath}.timestampSourceId`);
                if (!sourceIds.has(timestampSourceId)) {
                    throw new Error(`${itemPath}.timestampSourceId contiene la fonte sconosciuta ${timestampSourceId}.`);
                }
                const mappedOutputEvidenceIds = normalizeStringList(
                    entry.outputEvidenceIds,
                    `${itemPath}.outputEvidenceIds`,
                    120
                ).map((evidenceId, evidenceIndex) => validId(
                    evidenceId,
                    `${itemPath}.outputEvidenceIds[${evidenceIndex}]`
                ));
                mappedOutputEvidenceIds.forEach(evidenceId => {
                    if (!outputEvidenceIds.has(evidenceId)) {
                        throw new Error(`${itemPath}.outputEvidenceIds contiene l'evidenza sconosciuta ${evidenceId}.`);
                    }
                });
                const agentEffortEquivalentMinutes = entry.agentEffortEquivalentMinutes === null
                    || entry.agentEffortEquivalentMinutes === undefined
                    ? null
                    : finitePositive(
                        entry.agentEffortEquivalentMinutes,
                        `${itemPath}.agentEffortEquivalentMinutes`,
                        { integer: true }
                    );
                return {
                    id: validId(entry.id, `${itemPath}.id`),
                    date: validDate(entry.date, `${itemPath}.date`),
                    roleTask: requiredString(entry.roleTask, `${itemPath}.roleTask`, 240),
                    topicId,
                    topicLabel: requiredString(entry.topicLabel, `${itemPath}.topicLabel`, 300),
                    workPackageIds: mappedWorkPackageIds,
                    description: requiredString(entry.description, `${itemPath}.description`, 1000),
                    status: validStatus(entry.status, `${itemPath}.status`),
                    references,
                    timing,
                    agentEffortEquivalentMinutes,
                    timestampSourceId,
                    outputEvidenceIds: mappedOutputEvidenceIds
                };
            });
            uniqueIds(entries, `${path}.entries`);

            return {
                version: requiredString(source.version, `${path}.version`, 120),
                entryRule: requiredString(source.entryRule, `${path}.entryRule`, 1500),
                coverageNote: requiredString(source.coverageNote, `${path}.coverageNote`, 1500),
                semantics: {
                    agenticEffort: requiredString(semanticsInput.agenticEffort, `${path}.semantics.agenticEffort`, 1000),
                    humanLeadTime: requiredString(semanticsInput.humanLeadTime, `${path}.semantics.humanLeadTime`, 1000),
                    observedClock: requiredString(semanticsInput.observedClock, `${path}.semantics.observedClock`, 1000)
                },
                sources,
                outputEvidence,
                entries
            };
        }

        function normalizeScheduleReconciliation(input, path, moduleIds, topicIds, actualEntryIds, outputEvidenceIds) {
            const source = requireObject(input, path);
            const mappedEntryIds = new Set();
            const activities = requireArray(source.activities, `${path}.activities`).map((activity, index) => {
                const itemPath = `${path}.activities[${index}]`;
                requireObject(activity, itemPath);
                const kind = requiredString(activity.kind, `${itemPath}.kind`, 40);
                if (!SCHEDULE_RECONCILIATION_KINDS.includes(kind)) {
                    throw new Error(`${itemPath}.kind non è supportato.`);
                }
                const startDate = validDate(activity.startDate, `${itemPath}.startDate`);
                const endDate = validDate(activity.endDate, `${itemPath}.endDate`);
                if (Date.parse(`${endDate}T00:00:00Z`) < Date.parse(`${startDate}T00:00:00Z`)) {
                    throw new Error(`${itemPath}.endDate precede startDate.`);
                }
                const sourceModuleIds = normalizeStringList(
                    activity.sourceModuleIds,
                    `${itemPath}.sourceModuleIds`,
                    120
                ).map((moduleId, moduleIndex) => validId(
                    moduleId,
                    `${itemPath}.sourceModuleIds[${moduleIndex}]`
                ));
                sourceModuleIds.forEach(moduleId => {
                    if (!moduleIds.has(moduleId)) {
                        throw new Error(`${itemPath}.sourceModuleIds contiene il modulo sconosciuto ${moduleId}.`);
                    }
                });
                const sourceTopicIds = normalizeStringList(
                    activity.sourceTopicIds,
                    `${itemPath}.sourceTopicIds`,
                    120
                ).map((topicId, topicIndex) => validId(
                    topicId,
                    `${itemPath}.sourceTopicIds[${topicIndex}]`
                ));
                sourceTopicIds.forEach(topicId => {
                    if (!topicIds.has(topicId)) {
                        throw new Error(`${itemPath}.sourceTopicIds contiene l'argomento sconosciuto ${topicId}.`);
                    }
                });
                const entryIds = normalizeStringList(activity.entryIds, `${itemPath}.entryIds`, 120)
                    .map((entryId, entryIndex) => validId(entryId, `${itemPath}.entryIds[${entryIndex}]`));
                if (entryIds.length === 0) {
                    throw new Error(`${itemPath}.entryIds non può essere vuoto.`);
                }
                entryIds.forEach(entryId => {
                    if (!actualEntryIds.has(entryId)) {
                        throw new Error(`${itemPath}.entryIds contiene l'attività attestata sconosciuta ${entryId}.`);
                    }
                    if (mappedEntryIds.has(entryId)) {
                        throw new Error(`${itemPath}.entryIds assegna più volte l'attività attestata ${entryId}.`);
                    }
                    mappedEntryIds.add(entryId);
                });
                const verificationEvidenceIds = normalizeStringList(
                    activity.verificationEvidenceIds,
                    `${itemPath}.verificationEvidenceIds`,
                    120
                ).map((evidenceId, evidenceIndex) => validId(
                    evidenceId,
                    `${itemPath}.verificationEvidenceIds[${evidenceIndex}]`
                ));
                verificationEvidenceIds.forEach(evidenceId => {
                    if (!outputEvidenceIds.has(evidenceId)) {
                        throw new Error(`${itemPath}.verificationEvidenceIds contiene l'evidenza sconosciuta ${evidenceId}.`);
                    }
                });
                return {
                    id: validId(activity.id, `${itemPath}.id`),
                    title: requiredString(activity.title, `${itemPath}.title`, 300),
                    kind,
                    color: validColor(activity.color, DEFAULT_COLORS[index % DEFAULT_COLORS.length]),
                    status: validStatus(activity.status, `${itemPath}.status`),
                    startDate,
                    endDate,
                    sourceModuleIds,
                    sourceTopicIds,
                    entryIds,
                    verificationEvidenceIds,
                    baselinePlannedMinutes: finitePositive(
                        activity.baselinePlannedMinutes,
                        `${itemPath}.baselinePlannedMinutes`,
                        { integer: true, allowNull: true }
                    ),
                    summary: requiredString(activity.summary, `${itemPath}.summary`, 1200),
                    planImpact: requiredString(activity.planImpact, `${itemPath}.planImpact`, 1500)
                };
            });
            uniqueIds(activities, `${path}.activities`);
            if (source.requireCompleteMapping === true && mappedEntryIds.size !== actualEntryIds.size) {
                const unmapped = [...actualEntryIds].filter(entryId => !mappedEntryIds.has(entryId));
                throw new Error(`${path}.activities non classifica tutte le attività attestate: ${unmapped.join(', ')}.`);
            }
            return {
                version: requiredString(source.version, `${path}.version`, 120),
                asOf: validDate(source.asOf, `${path}.asOf`),
                requireCompleteMapping: source.requireCompleteMapping === true,
                rule: requiredString(source.rule, `${path}.rule`, 1500),
                forecastRule: requiredString(source.forecastRule, `${path}.forecastRule`, 1500),
                activities
            };
        }

        function normalizeExternalLeadTimes(input, path) {
            return (Array.isArray(input) ? input : []).map((leadTime, index) => {
                const itemPath = `${path}[${index}]`;
                requireObject(leadTime, itemPath);
                const minimumWeeks = finiteNonNegative(leadTime.minimumWeeks, `${itemPath}.minimumWeeks`, { integer: true });
                const realisticWeeks = finiteNonNegative(leadTime.realisticWeeks, `${itemPath}.realisticWeeks`, { integer: true });
                const prudentWeeks = finiteNonNegative(leadTime.prudentWeeks, `${itemPath}.prudentWeeks`, { integer: true });
                if (minimumWeeks > realisticWeeks || realisticWeeks > prudentWeeks) {
                    throw new Error(`${itemPath} deve rispettare minimo <= realistico <= prudenziale.`);
                }
                return {
                    phase: requiredString(leadTime.phase, `${itemPath}.phase`, 240),
                    minimumWeeks,
                    realisticWeeks,
                    prudentWeeks
                };
            });
        }

        function normalizeDeliveryEstimate(input, path, topicIds) {
            const source = requireObject(input, path);
            const sharedTopicIds = normalizeStringList(source.sharedTopicIds, `${path}.sharedTopicIds`, 120)
                .map((topicId, index) => validId(topicId, `${path}.sharedTopicIds[${index}]`));
            sharedTopicIds.forEach(topicId => {
                if (!topicIds.includes(topicId)) {
                    throw new Error(`${path}.sharedTopicIds contiene il topic non associato ${topicId}.`);
                }
            });
            return {
                profile: requiredString(source.profile, `${path}.profile`, 80),
                estimateBasis: requiredString(source.estimateBasis, `${path}.estimateBasis`, 80),
                initialCoefficient: finitePositive(source.initialCoefficient, `${path}.initialCoefficient`),
                appliedCoefficient: finitePositive(source.appliedCoefficient, `${path}.appliedCoefficient`),
                confidence: requiredString(source.confidence, `${path}.confidence`, 40),
                originalPlannedHours: finiteNonNegative(source.originalPlannedHours, `${path}.originalPlannedHours`),
                remainingBaseHours: finiteNonNegative(source.remainingBaseHours, `${path}.remainingBaseHours`),
                correctedRemainingHours: finiteNonNegative(source.correctedRemainingHours, `${path}.correctedRemainingHours`),
                additiveAcrossWorkPackages: source.additiveAcrossWorkPackages === true,
                sharedTopicIds,
                externalLeadTimes: normalizeExternalLeadTimes(source.externalLeadTimes, `${path}.externalLeadTimes`),
                rationale: requiredString(source.rationale, `${path}.rationale`, 1500),
                calendarImpact: requiredString(source.calendarImpact, `${path}.calendarImpact`, 1000)
            };
        }

        function normalizeDependencyRules(input, path) {
            return (Array.isArray(input) ? input : []).map((rule, index) => {
                const itemPath = `${path}[${index}]`;
                requireObject(rule, itemPath);
                const type = requiredString(rule.type, `${itemPath}.type`, 80);
                if (!DELIVERY_DEPENDENCY_TYPES.includes(type)) {
                    throw new Error(`${itemPath}.type non è supportato.`);
                }
                return {
                    workPackageId: validId(rule.workPackageId, `${itemPath}.workPackageId`),
                    type,
                    rationale: requiredString(rule.rationale, `${itemPath}.rationale`, 1000)
                };
            });
        }

        function normalizeReleaseStatus(input, path, scopeIds) {
            const source = requireObject(input, path);
            const readiness = requireArray(source.readiness, `${path}.readiness`).map((item, index) => {
                const itemPath = `${path}.readiness[${index}]`;
                requireObject(item, itemPath);
                const scopeId = validId(item.scopeId, `${itemPath}.scopeId`);
                if (!scopeIds.has(scopeId)) throw new Error(`${itemPath}.scopeId è sconosciuto.`);
                return {
                    scopeId,
                    status: validReadinessStatus(item.status, `${itemPath}.status`),
                    summary: requiredString(item.summary, `${itemPath}.summary`, 1000)
                };
            });
            return {
                asOf: validDate(source.asOf, `${path}.asOf`),
                headline: requiredString(source.headline, `${path}.headline`, 1000),
                functionalCompletionNote: requiredString(
                    source.functionalCompletionNote,
                    `${path}.functionalCompletionNote`,
                    1500
                ),
                availableNow: normalizeStringList(source.availableNow, `${path}.availableNow`, 1000),
                partialOrDormant: normalizeStringList(source.partialOrDormant, `${path}.partialOrDormant`, 1000),
                nextGateBlockers: normalizeStringList(source.nextGateBlockers, `${path}.nextGateBlockers`, 1000),
                nextStep: requiredString(source.nextStep, `${path}.nextStep`, 1500),
                ...(Object.hasOwn(source, 'decisionRequired')
                    ? { decisionRequired: requiredString(source.decisionRequired, `${path}.decisionRequired`, 1500) }
                    : {}),
                readiness
            };
        }

        function normalizeMetricSemantics(input, path, hasAbsoluteFunctionalWeights) {
            const source = requireObject(input, path);
            const functionalCompletion = requireObject(source.functionalCompletion, `${path}.functionalCompletion`);
            const releaseReadiness = requireObject(source.releaseReadiness, `${path}.releaseReadiness`);
            const scheduleSnapshot = requireObject(source.scheduleSnapshot, `${path}.scheduleSnapshot`);
            const moduleAggregation = requireObject(source.moduleAggregation, `${path}.moduleAggregation`);

            const normalizedFunctionalCompletion = {
                label: requiredString(functionalCompletion.label, `${path}.functionalCompletion.label`, 160),
                formula: requiredString(functionalCompletion.formula, `${path}.functionalCompletion.formula`, 1000),
                comparisonRule: requiredString(
                    functionalCompletion.comparisonRule,
                    `${path}.functionalCompletion.comparisonRule`,
                    1500
                )
            };
            if (hasAbsoluteFunctionalWeights) {
                Object.assign(normalizedFunctionalCompletion, {
                    breadthLabel: requiredString(
                        functionalCompletion.breadthLabel,
                        `${path}.functionalCompletion.breadthLabel`,
                        160
                    ),
                    breadthFormula: requiredString(
                        functionalCompletion.breadthFormula,
                        `${path}.functionalCompletion.breadthFormula`,
                        1000
                    ),
                    weightRule: requiredString(
                        functionalCompletion.weightRule,
                        `${path}.functionalCompletion.weightRule`,
                        1500
                    )
                });
            } else {
                Object.assign(normalizedFunctionalCompletion, {
                    visionShareFormula: requiredString(
                        functionalCompletion.visionShareFormula,
                        `${path}.functionalCompletion.visionShareFormula`,
                        1000
                    ),
                    visionShareStatus: requiredString(
                        functionalCompletion.visionShareStatus,
                        `${path}.functionalCompletion.visionShareStatus`,
                        120
                    ),
                    decisionRequired: requiredString(
                        functionalCompletion.decisionRequired,
                        `${path}.functionalCompletion.decisionRequired`,
                        1500
                    )
                });
            }

            return {
                functionalCompletion: normalizedFunctionalCompletion,
                releaseReadiness: {
                    label: requiredString(releaseReadiness.label, `${path}.releaseReadiness.label`, 160),
                    rule: requiredString(releaseReadiness.rule, `${path}.releaseReadiness.rule`, 1000),
                    blockingRule: requiredString(
                        releaseReadiness.blockingRule,
                        `${path}.releaseReadiness.blockingRule`,
                        1000
                    )
                },
                scheduleSnapshot: {
                    label: requiredString(scheduleSnapshot.label, `${path}.scheduleSnapshot.label`, 160),
                    rule: requiredString(scheduleSnapshot.rule, `${path}.scheduleSnapshot.rule`, 1000)
                },
                moduleAggregation: {
                    label: requiredString(moduleAggregation.label, `${path}.moduleAggregation.label`, 160),
                    formula: requiredString(moduleAggregation.formula, `${path}.moduleAggregation.formula`, 1000),
                    interpretation: requiredString(
                        moduleAggregation.interpretation,
                        `${path}.moduleAggregation.interpretation`,
                        1000
                    )
                }
            };
        }

        function normalizeAbsoluteWeightModel(input, path) {
            const source = requireObject(input, path);
            return {
                version: requiredString(source.version, `${path}.version`, 120),
                visionScopeId: validId(source.visionScopeId, `${path}.visionScopeId`),
                scopeOrder: normalizeStringList(source.scopeOrder, `${path}.scopeOrder`, 120)
                    .map((scopeId, index) => validId(scopeId, `${path}.scopeOrder[${index}]`)),
                sourceDenominatorVersion: requiredString(
                    source.sourceDenominatorVersion,
                    `${path}.sourceDenominatorVersion`,
                    160
                ),
                derivationRule: requiredString(source.derivationRule, `${path}.derivationRule`, 1500)
            };
        }

        function normalizeFunctionalWeightOrigin(input, path) {
            const source = requireObject(input, path);
            return {
                sourceDenominatorVersion: requiredString(
                    source.sourceDenominatorVersion,
                    `${path}.sourceDenominatorVersion`,
                    160
                ),
                sourceWeight: finitePositive(source.sourceWeight, `${path}.sourceWeight`),
                rationale: requiredString(source.rationale, `${path}.rationale`, 1000)
            };
        }

        function normalizeDeliveryModel(input, path) {
            const source = requireObject(input, path);
            const classes = requireArray(source.classes, `${path}.classes`).map((item, index) => {
                const itemPath = `${path}.classes[${index}]`;
                requireObject(item, itemPath);
                const range = requireArray(item.range, `${itemPath}.range`);
                if (range.length !== 2) throw new Error(`${itemPath}.range deve contenere minimo e massimo.`);
                const minimum = finitePositive(range[0], `${itemPath}.range[0]`);
                const maximum = finitePositive(range[1], `${itemPath}.range[1]`);
                if (minimum > maximum) throw new Error(`${itemPath}.range è invertito.`);
                return {
                    id: validId(item.id, `${itemPath}.id`),
                    range: [minimum, maximum],
                    meaning: requiredString(item.meaning, `${itemPath}.meaning`, 1000)
                };
            });
            uniqueIds(classes, `${path}.classes`);

            const calibrationInput = requireObject(source.calibration, `${path}.calibration`);
            const calibration = {
                minimumCompletedIssuesOverall: finitePositive(
                    calibrationInput.minimumCompletedIssuesOverall,
                    `${path}.calibration.minimumCompletedIssuesOverall`,
                    { integer: true }
                ),
                minimumCompletedIssuesPerClass: finitePositive(
                    calibrationInput.minimumCompletedIssuesPerClass,
                    `${path}.calibration.minimumCompletedIssuesPerClass`,
                    { integer: true }
                ),
                significantDeviationPercent: validPercentage(
                    calibrationInput.significantDeviationPercent,
                    `${path}.calibration.significantDeviationPercent`
                ),
                method: requiredString(calibrationInput.method, `${path}.calibration.method`, 1500),
                evidenceOwner: requiredString(calibrationInput.evidenceOwner, `${path}.calibration.evidenceOwner`, 500)
            };

            return {
                version: requiredString(source.version, `${path}.version`, 120),
                estimateInterpretation: requiredString(source.estimateInterpretation, `${path}.estimateInterpretation`, 1500),
                classes,
                reserveRule: requiredString(source.reserveRule, `${path}.reserveRule`, 1000),
                calibration
            };
        }

        function normalizeDeliveryTotals(input, path) {
            const source = requireObject(input, path);
            const originalInput = requireObject(source.originalBaseline, `${path}.originalBaseline`);
            const revisedInput = requireObject(source.revisedBaseline, `${path}.revisedBaseline`);
            return {
                asOf: validDate(source.asOf, `${path}.asOf`),
                originalBaseline: {
                    activeHours: finiteNonNegative(originalInput.activeHours, `${path}.originalBaseline.activeHours`),
                    operationalWeeksAtPlannedCapacity: finiteNonNegative(
                        originalInput.operationalWeeksAtPlannedCapacity,
                        `${path}.originalBaseline.operationalWeeksAtPlannedCapacity`
                    ),
                    explicitBufferWeeks: finiteNonNegative(
                        originalInput.explicitBufferWeeks,
                        `${path}.originalBaseline.explicitBufferWeeks`
                    ),
                    totalWeeksBeforeExternalGates: finiteNonNegative(
                        originalInput.totalWeeksBeforeExternalGates,
                        `${path}.originalBaseline.totalWeeksBeforeExternalGates`
                    ),
                    note: requiredString(originalInput.note, `${path}.originalBaseline.note`, 1000)
                },
                revisedBaseline: {
                    activeHours: finiteNonNegative(revisedInput.activeHours, `${path}.revisedBaseline.activeHours`),
                    completedRecordedHours: finiteNonNegative(
                        revisedInput.completedRecordedHours,
                        `${path}.revisedBaseline.completedRecordedHours`
                    ),
                    remainingActiveHours: finiteNonNegative(
                        revisedInput.remainingActiveHours,
                        `${path}.revisedBaseline.remainingActiveHours`
                    ),
                    totalOperationalWeeksAtPlannedCapacity: finiteNonNegative(
                        revisedInput.totalOperationalWeeksAtPlannedCapacity,
                        `${path}.revisedBaseline.totalOperationalWeeksAtPlannedCapacity`
                    ),
                    remainingOperationalWeeksAtPlannedCapacity: finiteNonNegative(
                        revisedInput.remainingOperationalWeeksAtPlannedCapacity,
                        `${path}.revisedBaseline.remainingOperationalWeeksAtPlannedCapacity`
                    ),
                    ganttCalendarWeeks: finiteNonNegative(
                        revisedInput.ganttCalendarWeeks,
                        `${path}.revisedBaseline.ganttCalendarWeeks`
                    ),
                    ganttEndDate: validDate(revisedInput.ganttEndDate, `${path}.revisedBaseline.ganttEndDate`),
                    ganttRule: requiredString(revisedInput.ganttRule, `${path}.revisedBaseline.ganttRule`, 1000),
                    explicitBufferWeeks: finiteNonNegative(
                        revisedInput.explicitBufferWeeks,
                        `${path}.revisedBaseline.explicitBufferWeeks`
                    ),
                    weeklyReserveHours: finiteNonNegative(
                        revisedInput.weeklyReserveHours,
                        `${path}.revisedBaseline.weeklyReserveHours`
                    ),
                    note: requiredString(revisedInput.note, `${path}.revisedBaseline.note`, 1000)
                },
                comparison: requiredString(source.comparison, `${path}.comparison`, 1500)
            };
        }

        function normalizeScheduleScope(input, path) {
            const source = requireObject(input, path);
            return {
                scheduledThrough: validId(source.scheduledThrough, `${path}.scheduledThrough`),
                statement: requiredString(source.statement, `${path}.statement`, 1000),
                unscheduledFuture: normalizeStringList(source.unscheduledFuture, `${path}.unscheduledFuture`, 500),
                decisionRequired: requiredString(source.decisionRequired, `${path}.decisionRequired`, 1000)
            };
        }

        function localTimestampSeconds(timestamp) {
            const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})/.exec(timestamp);
            return Date.UTC(
                Number(match[1]),
                Number(match[2]) - 1,
                Number(match[3]),
                Number(match[4]),
                Number(match[5]),
                Number(match[6])
            ) / 1000;
        }

        function splitClockTimingByLocalDay(timing) {
            const segments = [];
            let cursor = localTimestampSeconds(timing.startAt);
            const end = localTimestampSeconds(timing.endAt);
            while (cursor < end) {
                const cursorDate = new Date(cursor * 1000);
                const nextMidnight = Date.UTC(
                    cursorDate.getUTCFullYear(),
                    cursorDate.getUTCMonth(),
                    cursorDate.getUTCDate() + 1
                ) / 1000;
                const segmentEnd = Math.min(end, nextMidnight);
                segments.push({
                    date: cursorDate.toISOString().slice(0, 10),
                    startSecond: cursor,
                    endSecond: segmentEnd,
                    elapsedSeconds: segmentEnd - cursor
                });
                cursor = segmentEnd;
            }
            return segments;
        }

        function mergedIntervalSeconds(intervals) {
            const sorted = [...intervals].sort((left, right) => left.startSecond - right.startSecond);
            let total = 0;
            let currentStart = null;
            let currentEnd = null;
            sorted.forEach(interval => {
                if (currentStart === null) {
                    currentStart = interval.startSecond;
                    currentEnd = interval.endSecond;
                    return;
                }
                if (interval.startSecond <= currentEnd) {
                    currentEnd = Math.max(currentEnd, interval.endSecond);
                    return;
                }
                total += currentEnd - currentStart;
                currentStart = interval.startSecond;
                currentEnd = interval.endSecond;
            });
            return currentStart === null ? 0 : total + currentEnd - currentStart;
        }

        function calculateActualEntriesMetrics(entriesInput) {
            const entries = Array.isArray(entriesInput) ? entriesInput : [];
            const days = new Map();
            const referenceTotals = new Map();
            const workPackageTotals = new Map();
            let actualClockElapsedSeconds = 0;
            let attestedUnplacedSeconds = 0;
            let agentEffortEquivalentMinutes = 0;
            let agentEffortEntryCount = 0;

            function dayFor(date) {
                if (!days.has(date)) {
                    days.set(date, {
                        date,
                        entries: [],
                        entryElapsedSeconds: new Map(),
                        clockIntervals: [],
                        taskElapsedSeconds: 0,
                        unplacedElapsedSeconds: 0,
                        openEntryCount: 0
                    });
                }
                return days.get(date);
            }

            function addDayEntry(day, entry, elapsedSeconds) {
                day.entryElapsedSeconds.set(
                    entry.id,
                    (day.entryElapsedSeconds.get(entry.id) || 0) + elapsedSeconds
                );
                if (!day.entries.includes(entry)) day.entries.push(entry);
            }

            function addGroupedTotal(map, key, data, elapsedSeconds, entryId) {
                if (!map.has(key)) map.set(key, { ...data, elapsedSeconds: 0, entryIds: [] });
                const item = map.get(key);
                item.elapsedSeconds += elapsedSeconds;
                if (!item.entryIds.includes(entryId)) item.entryIds.push(entryId);
            }

            entries.forEach(entry => {
                const timing = entry.timing;
                const elapsedSeconds = timing.kind === 'clock_interval'
                    ? timing.actualClockElapsedSeconds
                    : timing.kind === 'unplaced_duration'
                        ? timing.attestedDurationSeconds
                        : 0;

                if (entry.agentEffortEquivalentMinutes !== null) {
                    agentEffortEquivalentMinutes += entry.agentEffortEquivalentMinutes;
                    agentEffortEntryCount += 1;
                }
                entry.references.forEach(reference => addGroupedTotal(
                    referenceTotals,
                    `${reference.kind}:${reference.reference}`,
                    reference,
                    elapsedSeconds,
                    entry.id
                ));
                entry.workPackageIds.forEach(workPackageId => addGroupedTotal(
                    workPackageTotals,
                    workPackageId,
                    { workPackageId },
                    elapsedSeconds,
                    entry.id
                ));

                if (timing.kind === 'clock_interval') {
                    actualClockElapsedSeconds += elapsedSeconds;
                    splitClockTimingByLocalDay(timing).forEach(segment => {
                        const day = dayFor(segment.date);
                        day.clockIntervals.push(segment);
                        day.taskElapsedSeconds += segment.elapsedSeconds;
                        addDayEntry(day, entry, segment.elapsedSeconds);
                    });
                } else if (timing.kind === 'unplaced_duration') {
                    attestedUnplacedSeconds += elapsedSeconds;
                    const day = dayFor(entry.date);
                    day.taskElapsedSeconds += elapsedSeconds;
                    day.unplacedElapsedSeconds += elapsedSeconds;
                    addDayEntry(day, entry, elapsedSeconds);
                } else {
                    const day = dayFor(entry.date);
                    day.openEntryCount += 1;
                    addDayEntry(day, entry, 0);
                }
            });

            const daily = [...days.values()]
                .sort((left, right) => left.date.localeCompare(right.date))
                .map(day => ({
                    date: day.date,
                    entries: day.entries.sort((left, right) => {
                        const leftStart = left.timing.startAt || `${left.date}T23:59:59Z`;
                        const rightStart = right.timing.startAt || `${right.date}T23:59:59Z`;
                        return leftStart.localeCompare(rightStart);
                    }),
                    entryElapsedSeconds: Object.fromEntries(day.entryElapsedSeconds),
                    taskElapsedSeconds: day.taskElapsedSeconds,
                    dailyUnionElapsedSeconds: mergedIntervalSeconds(day.clockIntervals),
                    unplacedElapsedSeconds: day.unplacedElapsedSeconds,
                    openEntryCount: day.openEntryCount
                }));

            return {
                entryCount: entries.length,
                closedEntryCount: entries.filter(entry => entry.timing.kind !== 'open_interval').length,
                openEntryCount: entries.filter(entry => entry.timing.kind === 'open_interval').length,
                actualClockElapsedSeconds,
                attestedUnplacedSeconds,
                taskElapsedSeconds: actualClockElapsedSeconds + attestedUnplacedSeconds,
                dailyUnionElapsedSeconds: daily.reduce((total, day) => total + day.dailyUnionElapsedSeconds, 0),
                agentEffortEquivalentMinutes: agentEffortEntryCount ? agentEffortEquivalentMinutes : null,
                agentEffortEntryCount,
                daily,
                referenceTotals: [...referenceTotals.values()],
                workPackageTotals: [...workPackageTotals.values()]
            };
        }

        function calculateActualWorkMetrics(releasePlan) {
            return calculateActualEntriesMetrics(releasePlan?.actualWorkLog?.entries);
        }

        function calculateReleaseScopeMetrics(releasePlan, scopeId) {
            const workPackages = Array.isArray(releasePlan?.workPackages) ? releasePlan.workPackages : [];
            const scope = (Array.isArray(releasePlan?.scopes) ? releasePlan.scopes : [])
                .find(item => item.id === scopeId);
            const usesAbsoluteWeights = Array.isArray(scope?.workPackageIds)
                && workPackages.every(workPackage => Number(workPackage.functionalWeight) > 0);

            if (usesAbsoluteWeights) {
                const memberIds = new Set(scope.workPackageIds);
                const members = workPackages.filter(workPackage => memberIds.has(workPackage.id));
                const totalWeight = members.reduce(
                    (total, workPackage) => total + Number(workPackage.functionalWeight),
                    0
                );
                const weightedCompletion = members.reduce(
                    (total, workPackage) => total
                        + Number(workPackage.functionalWeight) * (Number(workPackage.completionPercent) || 0),
                    0
                );
                const visionScopeId = releasePlan.absoluteWeightModel?.visionScopeId;
                const visionScope = releasePlan.scopes.find(item => item.id === visionScopeId);
                const visionIds = new Set(visionScope?.workPackageIds || []);
                const visionTotalWeight = workPackages
                    .filter(workPackage => visionIds.has(workPackage.id))
                    .reduce((total, workPackage) => total + Number(workPackage.functionalWeight), 0);
                return {
                    completionPercent: Math.round(weightedCompletion / totalWeight * 10) / 10,
                    breadthPercent: Math.round(totalWeight / visionTotalWeight * 1000) / 10,
                    totalWeight,
                    visionTotalWeight
                };
            }

            const totalWeight = workPackages.reduce(
                (total, workPackage) => total + (Number(workPackage.weights?.[scopeId]) || 0),
                0
            );
            const weightedCompletion = workPackages.reduce((total, workPackage) => {
                const weight = Number(workPackage.weights?.[scopeId]) || 0;
                return total + weight * (Number(workPackage.completionPercent) || 0);
            }, 0);
            return {
                completionPercent: totalWeight > 0
                    ? Math.round(weightedCompletion / totalWeight * 10) / 10
                    : 0,
                breadthPercent: null,
                totalWeight,
                visionTotalWeight: null
            };
        }

        function calculateReleaseScopeProgress(releasePlan, scopeId) {
            return calculateReleaseScopeMetrics(releasePlan, scopeId).completionPercent;
        }

        function releaseScopeInversionContributors(releasePlan, outerScopeId, innerScopeId) {
            const scopes = Array.isArray(releasePlan?.scopes) ? releasePlan.scopes : [];
            const workPackages = Array.isArray(releasePlan?.workPackages) ? releasePlan.workPackages : [];
            const outerScope = scopes.find(scope => scope.id === outerScopeId);
            const innerScope = scopes.find(scope => scope.id === innerScopeId);
            if (!Array.isArray(outerScope?.workPackageIds) || !Array.isArray(innerScope?.workPackageIds)) return [];
            const outerMetrics = calculateReleaseScopeMetrics(releasePlan, outerScopeId);
            const innerMetrics = calculateReleaseScopeMetrics(releasePlan, innerScopeId);
            if (outerMetrics.completionPercent <= innerMetrics.completionPercent) return [];

            const innerIds = new Set(innerScope.workPackageIds);
            return workPackages
                .filter(workPackage => outerScope.workPackageIds.includes(workPackage.id) && !innerIds.has(workPackage.id))
                .map(workPackage => ({
                    id: workPackage.id,
                    title: workPackage.title,
                    functionalWeight: workPackage.functionalWeight,
                    completionPercent: workPackage.completionPercent,
                    completedWeight: workPackage.functionalWeight * workPackage.completionPercent / 100
                }))
                .filter(workPackage => workPackage.completedWeight > 0)
                .sort((left, right) => right.completedWeight - left.completedWeight);
        }

        function releaseWorkPackagesForTopic(releasePlan, topicId) {
            const workPackages = Array.isArray(releasePlan?.workPackages) ? releasePlan.workPackages : [];
            return workPackages.filter(workPackage => workPackage.topicIds?.includes(topicId));
        }

        function summarizeModuleWorkPackageSnapshot(workPackages, topicIds) {
            const topicIdSet = new Set(Array.isArray(topicIds) ? topicIds : []);
            const seenIds = new Set();
            const matchedWorkPackages = (Array.isArray(workPackages) ? workPackages : []).filter(workPackage => {
                if (seenIds.has(workPackage.id)) return false;
                if (!workPackage.topicIds?.some(topicId => topicIdSet.has(topicId))) return false;
                seenIds.add(workPackage.id);
                return true;
            });
            if (matchedWorkPackages.length === 0) {
                return {
                    workPackages: [],
                    averageCompletionPercent: null,
                    minimumCompletionPercent: null,
                    maximumCompletionPercent: null
                };
            }

            const completionValues = matchedWorkPackages.map(workPackage => Number(workPackage.completionPercent) || 0);
            const average = completionValues.reduce((total, value) => total + value, 0) / completionValues.length;
            return {
                workPackages: matchedWorkPackages,
                averageCompletionPercent: Math.round(average),
                minimumCompletionPercent: Math.min(...completionValues),
                maximumCompletionPercent: Math.max(...completionValues)
            };
        }

        function summarizeScopeGateReadiness(releasePlan, scopeId) {
            const applicableGates = (Array.isArray(releasePlan?.gates) ? releasePlan.gates : [])
                .filter(gate => gate.requiredFor?.includes(scopeId));
            const passedGates = applicableGates.filter(gate => gate.status === 'complete');
            const declared = releasePlan?.releaseStatus?.readiness?.find(item => item.scopeId === scopeId) || null;
            const blockingGates = applicableGates.filter(gate => gate.status !== 'complete');
            const declaredStatus = declared?.status || 'not_assessed';
            const status = declaredStatus === 'ready' && (applicableGates.length === 0 || blockingGates.length > 0)
                ? 'not_ready'
                : declaredStatus;
            return {
                status,
                summary: declared?.summary || 'Readiness non valutata.',
                passedGateCount: passedGates.length,
                applicableGateCount: applicableGates.length,
                blockingGates
            };
        }

        function normalizeSnapshotComparison(input, path) {
            const source = requireObject(input, path);
            const normalizeSnapshot = (snapshot, snapshotPath) => {
                const value = requireObject(snapshot, snapshotPath);
                return {
                    label: requiredString(value.label, `${snapshotPath}.label`, 160),
                    assessedAt: validDate(value.assessedAt, `${snapshotPath}.assessedAt`),
                    reference: requiredString(value.reference, `${snapshotPath}.reference`, 500)
                };
            };
            const sections = requireArray(source.sections, `${path}.sections`).map((section, sectionIndex) => {
                const sectionPath = `${path}.sections[${sectionIndex}]`;
                requireObject(section, sectionPath);
                const status = requiredString(section.status, `${sectionPath}.status`, 40);
                if (!RELEASE_COMPARISON_STATUSES.includes(status)) {
                    throw new Error(`${sectionPath}.status non è supportato.`);
                }
                const changes = requireArray(section.changes, `${sectionPath}.changes`).map((change, changeIndex) => {
                    const changePath = `${sectionPath}.changes[${changeIndex}]`;
                    requireObject(change, changePath);
                    const kind = requiredString(change.kind, `${changePath}.kind`, 40);
                    if (!RELEASE_COMPARISON_KINDS.includes(kind)) {
                        throw new Error(`${changePath}.kind non è supportato.`);
                    }
                    return {
                        id: validId(change.id, `${changePath}.id`),
                        itemId: optionalString(change.itemId, 160),
                        label: requiredString(change.label, `${changePath}.label`, 240),
                        kind,
                        before: requiredString(change.before, `${changePath}.before`, 2000),
                        after: requiredString(change.after, `${changePath}.after`, 2000),
                        delta: optionalString(change.delta, 240),
                        note: optionalString(change.note, 2000)
                    };
                });
                uniqueIds(changes, `${sectionPath}.changes`);
                if (status === 'changed' && changes.length === 0) {
                    throw new Error(`${sectionPath} è changed ma non contiene variazioni.`);
                }
                return {
                    id: validId(section.id, `${sectionPath}.id`),
                    label: requiredString(section.label, `${sectionPath}.label`, 160),
                    status,
                    summary: requiredString(section.summary, `${sectionPath}.summary`, 2000),
                    changes
                };
            });
            uniqueIds(sections, `${path}.sections`);
            return {
                id: validId(source.id, `${path}.id`),
                comparedAt: validDate(source.comparedAt, `${path}.comparedAt`),
                fromSnapshot: normalizeSnapshot(source.fromSnapshot, `${path}.fromSnapshot`),
                toSnapshot: normalizeSnapshot(source.toSnapshot, `${path}.toSnapshot`),
                summary: requiredString(source.summary, `${path}.summary`, 2000),
                invariants: normalizeStringList(source.invariants, `${path}.invariants`, 1000),
                sections
            };
        }

        function normalizeIssueTrace(input, topicIds, workPackageIds) {
            const path = 'releasePlan.issueTrace';
            const source = requireObject(input, path);
            const numbers = (values, at) => [...new Set(requireArray(values, at).map((value, index) => {
                if (!Number.isSafeInteger(value) || value <= 0) throw new Error(`${at}[${index}] deve essere un numero GitHub positivo.`);
                return value;
            }))];
            const topicIssues = requireArray(source.topicIssues, `${path}.topicIssues`).map((row, index) => {
                const at = `${path}.topicIssues[${index}]`;
                requireObject(row, at);
                const topicId = validId(row.topicId, `${at}.topicId`);
                if (!topicIds.has(topicId)) throw new Error(`${at}: argomento sconosciuto ${topicId}.`);
                return { topicId, issueNumbers: numbers(row.issueNumbers, `${at}.issueNumbers`) };
            });
            uniqueIds(topicIssues.map(row => ({ id: row.topicId })), `${path}.topicIssues`);
            const pullRequests = requireArray(source.pullRequests, `${path}.pullRequests`).map((row, index) => {
                const at = `${path}.pullRequests[${index}]`;
                requireObject(row, at);
                const [number] = numbers([row.number], at);
                const linked = [...new Set(requireArray(row.workPackageIds, `${at}.workPackageIds`))];
                for (const id of linked) {
                    if (!workPackageIds.has(id)) throw new Error(`${at}: work package sconosciuto ${id}.`);
                }
                return { number, issueNumbers: numbers(row.issueNumbers, `${at}.issueNumbers`), workPackageIds: linked };
            });
            uniqueIds(pullRequests.map(row => ({ id: row.number })), `${path}.pullRequests`);
            return { topicIssues, pullRequests };
        }

        function normalizeGanttHistory(input, topicIds, reconciliation, actualWorkLog) {
            const path = 'releasePlan.ganttHistory';
            const source = requireObject(input, path);
            if (source.version !== 1) throw new Error(path + ': versione non supportata.');
            const activities = new Map(reconciliation?.activities.map(a => [a.id, a]));
            const owners = new Map();
            const statuses = ['not_executed', 'partial', 'complete', 'suspended', 'cancelled', 'rescheduled', 'unverified', 'deferred'];
            const chains = requireArray(source.chains, path + '.chains').map((raw, index) => {
                const at = path + '.chains[' + index + ']';
                const chain = requireObject(raw, at);
                const id = validId(chain.id, at + '.id');
                function ids(key, known, owner) {
                    const values = requireArray(chain[key], at + '.' + key);
                    const seen = new Set();
                    for (const value of values) {
                        if (!known.has(value)) throw new Error(at + '.' + key + ': riferimento sconosciuto.');
                        const token = (known === activities ? 'actual:' : 'topic:') + value;
                        if (seen.has(value) || (owner && owners.has(token))) throw new Error(at + '.' + key + ': duplicato.');
                        seen.add(value);
                        if (owner) owners.set(token, id);
                    }
                    return values.slice();
                }
                const activityIds = ids('activityIds', activities, true);
                if (!activityIds.length || !statuses.includes(chain.outcome)) throw new Error(at + ': periodo o esito mancante.');
                const owned = ids('topicIds', topicIds, true);
                const relatedTopicIds = ids('relatedTopicIds', topicIds, false);
                const relatedActivityIds = ids('relatedActivityIds', activities, false);
                const periods = requireArray(chain.periods, at + '.periods').map((item, i) => {
                    const activity = activities.get(activityIds[i]);
                    if (!activity || item.activityId !== activity.id || activity.endDate < activity.startDate ||
                        (i && activities.get(activityIds[i - 1]).startDate > activity.startDate)) {
                        throw new Error(at + ': sequenza dei periodi non valida.');
                    }
                    function minutes(key) {
                        const value = item[key];
                        if (value === null) return null;
                        if (!Number.isSafeInteger(value) || value < 0) throw new Error(at + '.' + key + ': minuti non validi.');
                        return value;
                    }
                    const period = { activityId: activity.id, recognizedMinutes: minutes('recognizedMinutes'), remainingMinutes: minutes('remainingMinutes') };
                    if (Object.hasOwn(item, 'completedInPeriod')) {
                        if (item.completedInPeriod !== true || chain.outcome !== 'complete' || period.remainingMinutes > 0) {
                            throw new Error(at + '.completedInPeriod: chiusura non valida.');
                        }
                        period.completedInPeriod = true;
                    }
                    return period;
                });
                if (periods.length !== activityIds.length) throw new Error(at + ': periodi incompleti.');
                const closure = periods.find(period => period.completedInPeriod);
                if (closure && periods.some(period => period !== closure && (period.completedInPeriod ||
                    summarizeReconciliationEvidence({ actualWorkLog }, activities.get(period.activityId)).verified))) {
                    throw new Error(at + '.completedInPeriod: più periodi di chiusura.');
                }
                return {
                    id, activityIds, topicIds: owned, relatedTopicIds, relatedActivityIds, periods,
                    outcome: chain.outcome, note: requiredString(chain.note, at + '.note', 1200),
                    evidence: requiredString(chain.evidence, at + '.evidence', 1200)
                };
            });
            uniqueIds(chains, path + '.chains');
            const visited = new Set();
            const visiting = new Set();
            const byId = new Map(chains.map(c => [c.id, c]));
            function visit(id) {
                if (!id || visited.has(id)) return;
                if (visiting.has(id)) throw new Error(path + ': ciclo di rimandi.');
                visiting.add(id);
                const chain = byId.get(id);
                chain.relatedActivityIds.forEach(key => visit(owners.get('actual:' + key)));
                chain.relatedTopicIds.forEach(key => visit(owners.get('topic:' + key)));
                visiting.delete(id);
                visited.add(id);
            }
            chains.forEach(c => visit(c.id));
            return { version: 1, chains };
        }

        function normalizeReleasePlan(input, topicIds, moduleIds) {
            const source = requireObject(input, 'releasePlan');
            const releasePlanSchemaVersion = Number(source.schemaVersion);
            if (!SUPPORTED_RELEASE_PLAN_SCHEMA_VERSIONS.includes(releasePlanSchemaVersion)) {
                throw new Error(`Versione release plan non supportata: ${source.schemaVersion}.`);
            }
            const hasAdaptiveDelivery = releasePlanSchemaVersion >= 2;
            const hasMetricSemantics = releasePlanSchemaVersion >= 3;
            const hasAbsoluteFunctionalWeights = releasePlanSchemaVersion >= 4;
            const hasAttestedActualWork = releasePlanSchemaVersion >= 5;
            const hasSnapshotComparison = releasePlanSchemaVersion >= 6;

            const sourceSnapshotInput = requireObject(source.sourceSnapshot, 'releasePlan.sourceSnapshot');
            const sourceSnapshot = {
                assessedAt: validDate(sourceSnapshotInput.assessedAt, 'releasePlan.sourceSnapshot.assessedAt'),
                repository: requiredString(sourceSnapshotInput.repository, 'releasePlan.sourceSnapshot.repository', 240),
                branch: requiredString(sourceSnapshotInput.branch, 'releasePlan.sourceSnapshot.branch', 120),
                commit: requiredString(sourceSnapshotInput.commit, 'releasePlan.sourceSnapshot.commit', 80),
                canonicalProgressSource: requiredString(
                    sourceSnapshotInput.canonicalProgressSource,
                    'releasePlan.sourceSnapshot.canonicalProgressSource',
                    300
                ),
                canonicalSnapshotAt: optionalDate(
                    sourceSnapshotInput.canonicalSnapshotAt,
                    'releasePlan.sourceSnapshot.canonicalSnapshotAt'
                ),
                githubStateAt: optionalDate(sourceSnapshotInput.githubStateAt, 'releasePlan.sourceSnapshot.githubStateAt'),
                productMandateAt: optionalDate(sourceSnapshotInput.productMandateAt, 'releasePlan.sourceSnapshot.productMandateAt'),
                publicationStatus: requiredString(
                    sourceSnapshotInput.publicationStatus,
                    'releasePlan.sourceSnapshot.publicationStatus',
                    80
                ),
                notes: optionalString(sourceSnapshotInput.notes, 2000)
            };
            const latestComparison = hasSnapshotComparison
                ? normalizeSnapshotComparison(source.latestComparison, 'releasePlan.latestComparison')
                : null;

            const capacityInput = requireObject(source.capacity, 'releasePlan.capacity');
            const capacity = {
                basis: requiredString(capacityInput.basis, 'releasePlan.capacity.basis', 160),
                effectiveFrom: validDate(capacityInput.effectiveFrom, 'releasePlan.capacity.effectiveFrom'),
                grossWeeklyMinutes: finitePositive(
                    capacityInput.grossWeeklyMinutes,
                    'releasePlan.capacity.grossWeeklyMinutes',
                    { integer: true }
                ),
                plannedWeeklyMinutes: finitePositive(
                    capacityInput.plannedWeeklyMinutes,
                    'releasePlan.capacity.plannedWeeklyMinutes',
                    { integer: true }
                ),
                reserveWeeklyMinutes: finiteNonNegative(
                    capacityInput.reserveWeeklyMinutes,
                    'releasePlan.capacity.reserveWeeklyMinutes',
                    { integer: true }
                ),
                calibrationWindowWeeks: finitePositive(
                    capacityInput.calibrationWindowWeeks,
                    'releasePlan.capacity.calibrationWindowWeeks',
                    { integer: true }
                ),
                officialLimitEvidence: requiredString(
                    capacityInput.officialLimitEvidence,
                    'releasePlan.capacity.officialLimitEvidence',
                    500
                ),
                empiricalBaseline: requiredString(
                    capacityInput.empiricalBaseline,
                    'releasePlan.capacity.empiricalBaseline',
                    1000
                ),
                assumptions: normalizeStringList(capacityInput.assumptions, 'releasePlan.capacity.assumptions', 1000)
            };
            if (hasAttestedActualWork) {
                const scheduleMode = requiredString(
                    capacityInput.scheduleMode,
                    'releasePlan.capacity.scheduleMode',
                    80
                );
                const effortUnit = requiredString(
                    capacityInput.effortUnit,
                    'releasePlan.capacity.effortUnit',
                    80
                );
                if (!RELEASE_SCHEDULE_MODES.includes(scheduleMode)) {
                    throw new Error('releasePlan.capacity.scheduleMode non è supportato.');
                }
                if (!RELEASE_EFFORT_UNITS.includes(effortUnit)) {
                    throw new Error('releasePlan.capacity.effortUnit non è supportato.');
                }
                if (
                    (scheduleMode === 'abstract_weekly_capacity' && effortUnit !== 'agentic_equivalent_minutes')
                    || (scheduleMode === 'clock_slots' && effortUnit !== 'clock_minutes')
                ) {
                    throw new Error('releasePlan.capacity.scheduleMode ed effortUnit non sono coerenti.');
                }
                Object.assign(capacity, { scheduleMode, effortUnit });
            }
            if (capacity.plannedWeeklyMinutes + capacity.reserveWeeklyMinutes > capacity.grossWeeklyMinutes) {
                throw new Error('La capacità pianificata e la riserva superano la capacità settimanale lorda.');
            }

            const methodologyInput = requireObject(source.methodology, 'releasePlan.methodology');
            const methodology = {
                calculation: requiredString(methodologyInput.calculation, 'releasePlan.methodology.calculation', 1000),
                evidenceRule: requiredString(methodologyInput.evidenceRule, 'releasePlan.methodology.evidenceRule', 1000),
                denominatorRule: requiredString(methodologyInput.denominatorRule, 'releasePlan.methodology.denominatorRule', 1000),
                scale: normalizeStringList(methodologyInput.scale, 'releasePlan.methodology.scale', 500)
            };
            const metricSemantics = hasMetricSemantics
                ? normalizeMetricSemantics(
                    source.metricSemantics,
                    'releasePlan.metricSemantics',
                    hasAbsoluteFunctionalWeights
                )
                : null;
            const absoluteWeightModel = hasAbsoluteFunctionalWeights
                ? normalizeAbsoluteWeightModel(source.absoluteWeightModel, 'releasePlan.absoluteWeightModel')
                : null;
            let actualWorkLog = null;
            let scheduleReconciliation = null;

            const scopes = requireArray(source.scopes, 'releasePlan.scopes').map((scope, index) => {
                const path = `releasePlan.scopes[${index}]`;
                requireObject(scope, path);
                const normalized = {
                    id: validId(scope.id, `${path}.id`),
                    label: requiredString(scope.label, `${path}.label`, 160),
                    version: requiredString(scope.version, `${path}.version`, 80),
                    denominatorVersion: requiredString(scope.denominatorVersion, `${path}.denominatorVersion`, 120),
                    reportedCompletionPercent: validPercentage(
                        scope.reportedCompletionPercent,
                        `${path}.reportedCompletionPercent`
                    ),
                    lastReviewedAt: validDate(scope.lastReviewedAt, `${path}.lastReviewedAt`),
                    status: requiredString(scope.status || 'provisional', `${path}.status`, 80),
                    perimeter: requiredString(scope.perimeter, `${path}.perimeter`, 1200),
                    canonicalSource: requiredString(scope.canonicalSource, `${path}.canonicalSource`, 300),
                    notes: optionalString(scope.notes, 2000)
                };
                if (hasAbsoluteFunctionalWeights) {
                    normalized.workPackageIds = normalizeStringList(
                        scope.workPackageIds,
                        `${path}.workPackageIds`,
                        120
                    ).map((workPackageId, workPackageIndex) => validId(
                        workPackageId,
                        `${path}.workPackageIds[${workPackageIndex}]`
                    ));
                    if (new Set(normalized.workPackageIds).size !== normalized.workPackageIds.length) {
                        throw new Error(`${path}.workPackageIds contiene duplicati.`);
                    }
                    normalized.reportedBreadthPercent = validPercentage(
                        scope.reportedBreadthPercent,
                        `${path}.reportedBreadthPercent`
                    );
                }
                return normalized;
            });
            uniqueIds(scopes, 'releasePlan.scopes');
            const scopeIds = new Set(scopes.map(scope => scope.id));
            const releaseStatus = hasAdaptiveDelivery
                ? normalizeReleaseStatus(source.releaseStatus, 'releasePlan.releaseStatus', scopeIds)
                : null;
            const deliveryModel = hasAdaptiveDelivery
                ? normalizeDeliveryModel(source.deliveryModel, 'releasePlan.deliveryModel')
                : null;
            const deliveryTotals = hasAdaptiveDelivery
                ? normalizeDeliveryTotals(source.deliveryTotals, 'releasePlan.deliveryTotals')
                : null;
            const scheduleScope = hasAdaptiveDelivery
                ? normalizeScheduleScope(source.scheduleScope, 'releasePlan.scheduleScope')
                : null;
            if (scheduleScope && !scopeIds.has(scheduleScope.scheduledThrough)) {
                throw new Error('releasePlan.scheduleScope.scheduledThrough contiene uno scope sconosciuto.');
            }

            const workPackages = requireArray(source.workPackages, 'releasePlan.workPackages').map((workPackage, index) => {
                const path = `releasePlan.workPackages[${index}]`;
                requireObject(workPackage, path);
                if (hasAbsoluteFunctionalWeights && Object.hasOwn(workPackage, 'weights')) {
                    throw new Error(`${path}.weights non è ammesso nella v4: usare un solo functionalWeight.`);
                }
                const weightsInput = workPackage.weights && typeof workPackage.weights === 'object'
                    ? workPackage.weights
                    : {};
                if (!hasAbsoluteFunctionalWeights) {
                    Object.keys(weightsInput).forEach(scopeId => {
                        if (!scopeIds.has(scopeId)) {
                            throw new Error(`${path}.weights contiene lo scope sconosciuto ${scopeId}.`);
                        }
                    });
                }
                const mappedTopicIds = normalizeStringList(workPackage.topicIds, `${path}.topicIds`, 120)
                    .map((topicId, topicIndex) => validId(topicId, `${path}.topicIds[${topicIndex}]`));
                mappedTopicIds.forEach(topicId => {
                    if (!topicIds.has(topicId)) {
                        throw new Error(`${path}.topicIds contiene l'argomento sconosciuto ${topicId}.`);
                    }
                });
                const normalized = {
                    id: validId(workPackage.id, `${path}.id`),
                    title: requiredString(workPackage.title, `${path}.title`, 240),
                    description: requiredString(workPackage.description, `${path}.description`, 1500),
                    status: validStatus(workPackage.status, `${path}.status`),
                    completionPercent: validPercentage(workPackage.completionPercent, `${path}.completionPercent`),
                    topicIds: mappedTopicIds,
                    dependencies: normalizeStringList(workPackage.dependencies, `${path}.dependencies`, 120)
                        .map((dependency, dependencyIndex) => validId(dependency, `${path}.dependencies[${dependencyIndex}]`)),
                    issueRefs: normalizeStringList(workPackage.issueRefs, `${path}.issueRefs`, 120),
                    criticalPath: workPackage.criticalPath === true,
                    owner: requiredString(workPackage.owner, `${path}.owner`, 160),
                    lastReviewedAt: validDate(workPackage.lastReviewedAt, `${path}.lastReviewedAt`),
                    evidence: normalizeReleaseEvidence(workPackage.evidence, `${path}.evidence`),
                    acceptanceSummary: requiredString(
                        workPackage.acceptanceSummary,
                        `${path}.acceptanceSummary`,
                        1500
                    )
                };
                if (hasAbsoluteFunctionalWeights) {
                    normalized.functionalWeight = finitePositive(
                        workPackage.functionalWeight,
                        `${path}.functionalWeight`
                    );
                    normalized.functionalWeightOrigin = normalizeFunctionalWeightOrigin(
                        workPackage.functionalWeightOrigin,
                        `${path}.functionalWeightOrigin`
                    );
                } else {
                    normalized.weights = Object.fromEntries([...scopeIds].map(scopeId => [
                        scopeId,
                        finiteNonNegative(weightsInput[scopeId] ?? 0, `${path}.weights.${scopeId}`)
                    ]));
                }
                if (hasAdaptiveDelivery) {
                    Object.assign(normalized, {
                        productOutcome: requiredString(workPackage.productOutcome, `${path}.productOutcome`, 1500),
                        currentStateSummary: requiredString(
                            workPackage.currentStateSummary,
                            `${path}.currentStateSummary`,
                            1500
                        ),
                        remainingWorkSummary: requiredString(
                            workPackage.remainingWorkSummary,
                            `${path}.remainingWorkSummary`,
                            1500
                        ),
                        dependencySummary: requiredString(
                            workPackage.dependencySummary,
                            `${path}.dependencySummary`,
                            1500
                        ),
                        dependencyRules: normalizeDependencyRules(workPackage.dependencyRules, `${path}.dependencyRules`),
                        deliveryEstimate: normalizeDeliveryEstimate(
                            workPackage.deliveryEstimate,
                            `${path}.deliveryEstimate`,
                            mappedTopicIds
                        )
                    });
                }
                return normalized;
            });
            uniqueIds(workPackages, 'releasePlan.workPackages');
            const issueTrace = releasePlanSchemaVersion >= 7
                ? normalizeIssueTrace(source.issueTrace, topicIds, new Set(workPackages.map(wp => wp.id)))
                : null;
            const workPackageIds = new Set(workPackages.map(workPackage => workPackage.id));
            workPackages.forEach((workPackage, index) => {
                workPackage.dependencies.forEach(dependency => {
                    if (!workPackageIds.has(dependency)) {
                        throw new Error(`releasePlan.workPackages[${index}] dipende dal work package sconosciuto ${dependency}.`);
                    }
                });
                (workPackage.dependencyRules || []).forEach(rule => {
                    if (!workPackageIds.has(rule.workPackageId)) {
                        throw new Error(
                            `releasePlan.workPackages[${index}].dependencyRules usa il work package sconosciuto ${rule.workPackageId}.`
                        );
                    }
                    if (!workPackage.dependencies.includes(rule.workPackageId)) {
                        throw new Error(
                            `releasePlan.workPackages[${index}].dependencyRules non è coerente con dependencies.`
                        );
                    }
                });
            });
            if (hasAttestedActualWork) {
                actualWorkLog = normalizeActualWorkLog(
                    source.actualWorkLog,
                    'releasePlan.actualWorkLog',
                    topicIds,
                    workPackageIds
                );
                if (source.scheduleReconciliation) {
                    scheduleReconciliation = normalizeScheduleReconciliation(
                        source.scheduleReconciliation,
                        'releasePlan.scheduleReconciliation',
                        moduleIds,
                        topicIds,
                        new Set(actualWorkLog.entries.map(entry => entry.id)),
                        new Set(actualWorkLog.outputEvidence.map(evidence => evidence.id))
                    );
                }
            }

            if (hasAbsoluteFunctionalWeights) {
                if (!scopeIds.has(absoluteWeightModel.visionScopeId)) {
                    throw new Error('releasePlan.absoluteWeightModel.visionScopeId contiene uno scope sconosciuto.');
                }
                if (new Set(absoluteWeightModel.scopeOrder).size !== absoluteWeightModel.scopeOrder.length) {
                    throw new Error('releasePlan.absoluteWeightModel.scopeOrder contiene duplicati.');
                }
                if (
                    absoluteWeightModel.scopeOrder.length !== scopes.length
                    || absoluteWeightModel.scopeOrder.some(scopeId => !scopeIds.has(scopeId))
                ) {
                    throw new Error('releasePlan.absoluteWeightModel.scopeOrder deve elencare tutti gli scope una sola volta.');
                }
                if (absoluteWeightModel.scopeOrder.at(-1) !== absoluteWeightModel.visionScopeId) {
                    throw new Error('Lo scope della Known Vision deve essere l’ultimo in absoluteWeightModel.scopeOrder.');
                }

                const scopeById = new Map(scopes.map(scope => [scope.id, scope]));
                scopes.forEach((scope, index) => {
                    if (scope.workPackageIds.length === 0) {
                        throw new Error(`releasePlan.scopes[${index}].workPackageIds non può essere vuoto.`);
                    }
                    scope.workPackageIds.forEach(workPackageId => {
                        if (!workPackageIds.has(workPackageId)) {
                            throw new Error(`releasePlan.scopes[${index}].workPackageIds contiene il WP sconosciuto ${workPackageId}.`);
                        }
                    });
                });
                const visionScope = scopeById.get(absoluteWeightModel.visionScopeId);
                if (
                    visionScope.workPackageIds.length !== workPackages.length
                    || workPackages.some(workPackage => !visionScope.workPackageIds.includes(workPackage.id))
                ) {
                    throw new Error('Lo scope Known Vision deve includere tutti i work package.');
                }
                for (let index = 1; index < absoluteWeightModel.scopeOrder.length; index += 1) {
                    const innerScope = scopeById.get(absoluteWeightModel.scopeOrder[index - 1]);
                    const outerScope = scopeById.get(absoluteWeightModel.scopeOrder[index]);
                    if (innerScope.workPackageIds.some(workPackageId => !outerScope.workPackageIds.includes(workPackageId))) {
                        throw new Error(`${innerScope.id} deve essere un sottoinsieme di ${outerScope.id}.`);
                    }
                }
                workPackages.forEach((workPackage, index) => {
                    const origin = workPackage.functionalWeightOrigin;
                    if (origin.sourceDenominatorVersion !== absoluteWeightModel.sourceDenominatorVersion) {
                        throw new Error(
                            `releasePlan.workPackages[${index}].functionalWeightOrigin usa una fonte diversa dal modello.`
                        );
                    }
                    if (Math.abs(origin.sourceWeight - workPackage.functionalWeight) > 0.0001) {
                        throw new Error(
                            `releasePlan.workPackages[${index}].functionalWeight diverge dal peso sorgente dichiarato.`
                        );
                    }
                });

                const metricsPlan = { workPackages, scopes, absoluteWeightModel };
                scopes.forEach(scope => {
                    const calculated = calculateReleaseScopeMetrics(metricsPlan, scope.id);
                    if (Math.abs(calculated.completionPercent - scope.reportedCompletionPercent) > 0.05) {
                        throw new Error(
                            `La percentuale dichiarata per ${scope.id} (${scope.reportedCompletionPercent}) diverge dal calcolo (${calculated.completionPercent}).`
                        );
                    }
                    if (Math.abs(calculated.breadthPercent - scope.reportedBreadthPercent) > 0.05) {
                        throw new Error(
                            `L’ampiezza dichiarata per ${scope.id} (${scope.reportedBreadthPercent}) diverge dal calcolo (${calculated.breadthPercent}).`
                        );
                    }
                });
            } else {
                scopes.forEach((scope, index) => {
                    const totalWeight = workPackages.reduce((total, workPackage) => total + workPackage.weights[scope.id], 0);
                    if (Math.abs(totalWeight - 100) > 0.01) {
                        throw new Error(`I pesi di releasePlan.scopes[${index}] sommano ${totalWeight}, atteso 100.`);
                    }
                    const calculated = calculateReleaseScopeProgress({ workPackages }, scope.id);
                    if (Math.abs(calculated - scope.reportedCompletionPercent) > 0.05) {
                        throw new Error(
                            `La percentuale dichiarata per ${scope.id} (${scope.reportedCompletionPercent}) diverge dal calcolo (${calculated}).`
                        );
                    }
                });
            }

            function linkedWorkPackages(item, path) {
                if (releasePlanSchemaVersion < 8) return {};
                const ids = normalizeStringList(item.workPackageIds ?? [], `${path}.workPackageIds`, 120);
                if (new Set(ids).size !== ids.length || ids.some(id => !workPackageIds.has(id))) {
                    throw new Error(`${path}.workPackageIds contiene un WP sconosciuto o duplicato.`);
                }
                return { workPackageIds: ids };
            }

            const gates = requireArray(source.gates, 'releasePlan.gates').map((gate, index) => {
                const path = `releasePlan.gates[${index}]`;
                requireObject(gate, path);
                const requiredFor = normalizeStringList(gate.requiredFor, `${path}.requiredFor`, 120)
                    .map((scopeId, scopeIndex) => validId(scopeId, `${path}.requiredFor[${scopeIndex}]`));
                requiredFor.forEach(scopeId => {
                    if (!scopeIds.has(scopeId)) throw new Error(`${path}.requiredFor contiene lo scope sconosciuto ${scopeId}.`);
                });
                return {
                    id: validId(gate.id, `${path}.id`),
                    title: requiredString(gate.title, `${path}.title`, 240),
                    status: validStatus(gate.status, `${path}.status`),
                    owner: requiredString(gate.owner, `${path}.owner`, 160),
                    requiredFor,
                    ...linkedWorkPackages(gate, path),
                    criteria: normalizeStringList(gate.criteria, `${path}.criteria`, 1000),
                    evidence: normalizeStringList(gate.evidence, `${path}.evidence`, 1000),
                    decision: optionalString(gate.decision, 1000),
                    lastReviewedAt: validDate(gate.lastReviewedAt, `${path}.lastReviewedAt`)
                };
            });
            uniqueIds(gates, 'releasePlan.gates');
            const gateIds = new Set(gates.map(gate => gate.id));
            if (releaseStatus) {
                releaseStatus.readiness.forEach((item, index) => {
                    if (item.status !== 'ready') return;
                    const applicableGates = gates.filter(gate => gate.requiredFor.includes(item.scopeId));
                    const blockingGates = applicableGates.filter(gate => gate.status !== 'complete');
                    if (applicableGates.length === 0 || blockingGates.length > 0) {
                        throw new Error(
                            `releasePlan.releaseStatus.readiness[${index}] non può essere ready: `
                            + 'tutti i gate applicabili devono esistere ed essere complete.'
                        );
                    }
                });
            }

            const forecasts = requireArray(source.forecasts, 'releasePlan.forecasts').map((forecast, index) => {
                const path = `releasePlan.forecasts[${index}]`;
                requireObject(forecast, path);
                const theoreticalDate = validDate(forecast.theoreticalDate, `${path}.theoreticalDate`);
                const realisticStart = validDate(forecast.realisticStart, `${path}.realisticStart`);
                const realisticEnd = validDate(forecast.realisticEnd, `${path}.realisticEnd`);
                const prudentStart = validDate(forecast.prudentStart, `${path}.prudentStart`);
                const prudentEnd = validDate(forecast.prudentEnd, `${path}.prudentEnd`);
                if (realisticStart > realisticEnd || prudentStart > prudentEnd) {
                    throw new Error(`${path} contiene un intervallo invertito.`);
                }
                return {
                    id: validId(forecast.id, `${path}.id`),
                    label: requiredString(forecast.label, `${path}.label`, 160),
                    theoreticalDate,
                    realisticStart,
                    realisticEnd,
                    prudentStart,
                    prudentEnd,
                    commitmentStatus: requiredString(forecast.commitmentStatus, `${path}.commitmentStatus`, 120),
                    assumptions: normalizeStringList(forecast.assumptions, `${path}.assumptions`, 1000)
                };
            });
            uniqueIds(forecasts, 'releasePlan.forecasts');
            const forecastIds = new Set(forecasts.map(forecast => forecast.id));

            const milestones = requireArray(source.milestones, 'releasePlan.milestones').map((milestone, index) => {
                const path = `releasePlan.milestones[${index}]`;
                requireObject(milestone, path);
                const forecastId = optionalString(milestone.forecastId, 120);
                if (forecastId && !forecastIds.has(forecastId)) {
                    throw new Error(`${path}.forecastId contiene il forecast sconosciuto ${forecastId}.`);
                }
                const milestoneGateIds = normalizeStringList(milestone.gateIds, `${path}.gateIds`, 120)
                    .map((gateId, gateIndex) => validId(gateId, `${path}.gateIds[${gateIndex}]`));
                milestoneGateIds.forEach(gateId => {
                    if (!gateIds.has(gateId)) throw new Error(`${path}.gateIds contiene il gate sconosciuto ${gateId}.`);
                });
                return {
                    id: validId(milestone.id, `${path}.id`),
                    title: requiredString(milestone.title, `${path}.title`, 240),
                    status: validStatus(milestone.status, `${path}.status`),
                    kind: requiredString(milestone.kind, `${path}.kind`, 80),
                    forecastId,
                    gateIds: milestoneGateIds,
                    ...linkedWorkPackages(milestone, path),
                    description: requiredString(milestone.description, `${path}.description`, 1000)
                };
            });
            uniqueIds(milestones, 'releasePlan.milestones');

            const criticalPathInput = requireObject(source.criticalPath, 'releasePlan.criticalPath');
            const criticalWorkPackages = normalizeStringList(
                criticalPathInput.workPackageIds,
                'releasePlan.criticalPath.workPackageIds',
                120
            ).map((workPackageId, index) => validId(workPackageId, `releasePlan.criticalPath.workPackageIds[${index}]`));
            criticalWorkPackages.forEach(workPackageId => {
                if (!workPackageIds.has(workPackageId)) {
                    throw new Error(`releasePlan.criticalPath contiene il work package sconosciuto ${workPackageId}.`);
                }
            });
            const criticalGates = normalizeStringList(
                criticalPathInput.gateIds,
                'releasePlan.criticalPath.gateIds',
                120
            ).map((gateId, index) => validId(gateId, `releasePlan.criticalPath.gateIds[${index}]`));
            criticalGates.forEach(gateId => {
                if (!gateIds.has(gateId)) throw new Error(`releasePlan.criticalPath contiene il gate sconosciuto ${gateId}.`);
            });
            const criticalPath = {
                summary: requiredString(criticalPathInput.summary, 'releasePlan.criticalPath.summary', 1500),
                workPackageIds: criticalWorkPackages,
                gateIds: criticalGates
            };
            if (hasAdaptiveDelivery) {
                const primaryChainWorkPackageIds = normalizeStringList(
                    criticalPathInput.primaryChainWorkPackageIds,
                    'releasePlan.criticalPath.primaryChainWorkPackageIds',
                    120
                ).map((workPackageId, index) => validId(
                    workPackageId,
                    `releasePlan.criticalPath.primaryChainWorkPackageIds[${index}]`
                ));
                const parallelMandatoryWorkPackageIds = normalizeStringList(
                    criticalPathInput.parallelMandatoryWorkPackageIds,
                    'releasePlan.criticalPath.parallelMandatoryWorkPackageIds',
                    120
                ).map((workPackageId, index) => validId(
                    workPackageId,
                    `releasePlan.criticalPath.parallelMandatoryWorkPackageIds[${index}]`
                ));
                [...primaryChainWorkPackageIds, ...parallelMandatoryWorkPackageIds].forEach(workPackageId => {
                    if (!workPackageIds.has(workPackageId)) {
                        throw new Error(`releasePlan.criticalPath usa il work package sconosciuto ${workPackageId}.`);
                    }
                });
                const convergingBranches = requireArray(
                    criticalPathInput.convergingBranches,
                    'releasePlan.criticalPath.convergingBranches'
                ).map((branch, index) => {
                    const path = `releasePlan.criticalPath.convergingBranches[${index}]`;
                    requireObject(branch, path);
                    const branchWorkPackageIds = normalizeStringList(branch.workPackageIds, `${path}.workPackageIds`, 120)
                        .map((workPackageId, workPackageIndex) => validId(
                            workPackageId,
                            `${path}.workPackageIds[${workPackageIndex}]`
                        ));
                    branchWorkPackageIds.forEach(workPackageId => {
                        if (!workPackageIds.has(workPackageId)) {
                            throw new Error(`${path} usa il work package sconosciuto ${workPackageId}.`);
                        }
                    });
                    const joinsAt = validId(branch.joinsAt, `${path}.joinsAt`);
                    if (!gateIds.has(joinsAt)) throw new Error(`${path}.joinsAt usa il gate sconosciuto ${joinsAt}.`);
                    return {
                        id: validId(branch.id, `${path}.id`),
                        label: requiredString(branch.label, `${path}.label`, 240),
                        workPackageIds: branchWorkPackageIds,
                        joinsAt
                    };
                });
                uniqueIds(convergingBranches, 'releasePlan.criticalPath.convergingBranches');
                Object.assign(criticalPath, {
                    primaryChainWorkPackageIds,
                    parallelMandatoryWorkPackageIds,
                    convergingBranches
                });
            }

            const risks = requireArray(source.risks, 'releasePlan.risks').map((risk, index) => {
                const path = `releasePlan.risks[${index}]`;
                requireObject(risk, path);
                return {
                    id: validId(risk.id, `${path}.id`),
                    title: requiredString(risk.title, `${path}.title`, 240),
                    level: requiredString(risk.level, `${path}.level`, 40),
                    owner: requiredString(risk.owner, `${path}.owner`, 160),
                    trigger: requiredString(risk.trigger, `${path}.trigger`, 1000),
                    mitigation: requiredString(risk.mitigation, `${path}.mitigation`, 1500),
                    decisionNeeded: optionalString(risk.decisionNeeded, 1000)
                };
            });
            uniqueIds(risks, 'releasePlan.risks');

            const changeHistory = requireArray(source.changeHistory, 'releasePlan.changeHistory').map((change, index) => {
                const path = `releasePlan.changeHistory[${index}]`;
                requireObject(change, path);
                return {
                    date: validDate(change.date, `${path}.date`),
                    kind: requiredString(change.kind, `${path}.kind`, 80),
                    summary: requiredString(change.summary, `${path}.summary`, 1500),
                    scopeIds: normalizeStringList(change.scopeIds, `${path}.scopeIds`, 120),
                    from: optionalString(change.from, 500),
                    to: optionalString(change.to, 500),
                    evidence: optionalString(change.evidence, 1000)
                };
            });

            const scopeChanges = requireArray(source.scopeChanges, 'releasePlan.scopeChanges').map((change, index) => {
                const path = `releasePlan.scopeChanges[${index}]`;
                requireObject(change, path);
                const scopeId = validId(change.scopeId, `${path}.scopeId`);
                if (!scopeIds.has(scopeId)) throw new Error(`${path}.scopeId contiene lo scope sconosciuto ${scopeId}.`);
                return {
                    date: validDate(change.date, `${path}.date`),
                    scopeId,
                    fromVersion: requiredString(change.fromVersion, `${path}.fromVersion`, 120),
                    toVersion: requiredString(change.toVersion, `${path}.toVersion`, 120),
                    change: requiredString(change.change, `${path}.change`, 1500),
                    denominatorImpact: requiredString(change.denominatorImpact, `${path}.denominatorImpact`, 1000)
                };
            });

            return {
                schemaVersion: releasePlanSchemaVersion,
                ...(releasePlanSchemaVersion >= 9
                    ? { ganttHistory: normalizeGanttHistory(source.ganttHistory, topicIds, scheduleReconciliation, actualWorkLog) }
                    : {}),
                sourceSnapshot,
                ...(hasSnapshotComparison ? { latestComparison } : {}),
                ...(issueTrace ? { issueTrace } : {}),
                methodology,
                capacity,
                scopes,
                ...(hasMetricSemantics ? { metricSemantics } : {}),
                ...(hasAbsoluteFunctionalWeights ? { absoluteWeightModel } : {}),
                ...(hasAttestedActualWork ? { actualWorkLog } : {}),
                ...(scheduleReconciliation ? { scheduleReconciliation } : {}),
                ...(hasAdaptiveDelivery ? { releaseStatus, deliveryModel, deliveryTotals, scheduleScope } : {}),
                workPackages,
                gates,
                milestones,
                forecasts,
                criticalPath,
                risks,
                changeHistory,
                scopeChanges
            };
        }

        function normalizeV2Database(input) {
            const source = requireObject(input, 'database');
            if (source.kind !== DATABASE_KIND) {
                throw new Error(`Tipo di database non supportato: ${source.kind || '(mancante)'}.`);
            }
            const databaseSchemaVersion = Number(source.schemaVersion);
            if (![SCHEMA_VERSION, RELEASE_DATABASE_SCHEMA_VERSION].includes(databaseSchemaVersion)) {
                throw new Error(`Versione database non supportata: ${source.schemaVersion}.`);
            }
            if (databaseSchemaVersion === RELEASE_DATABASE_SCHEMA_VERSION && !source.releasePlan) {
                throw new Error('Un database v3 deve contenere releasePlan.');
            }

            const metadata = requireObject(source.metadata, 'metadata');
            const categories = normalizeCategories(source.categories);
            const categoryIds = new Set(categories.map(category => category.id));
            const plan = normalizePlan(source.plan);
            const topicIds = new Set(plan.modules.flatMap(module => module.topics).map(topic => topic.id));

            const normalized = {
                kind: DATABASE_KIND,
                schemaVersion: databaseSchemaVersion,
                metadata: {
                    id: validId(metadata.id || createId('database'), 'metadata.id'),
                    name: requiredString(metadata.name, 'metadata.name', 160),
                    description: optionalString(metadata.description, 1000),
                    locale: normalizeLocale(metadata.locale),
                    timeZone: normalizeTimeZone(metadata.timeZone),
                    createdAt: optionalString(metadata.createdAt || nowIso(), 40),
                    updatedAt: optionalString(metadata.updatedAt || nowIso(), 40)
                },
                settings: {
                    weekStartsOn: Number(source.settings?.weekStartsOn) === 0 ? 0 : 1,
                    planningMode: 'sequential',
                    estimationMultipliers: normalizeMultipliers(source.settings?.estimationMultipliers),
                    calendarExceptions: normalizeExceptions(source.settings?.calendarExceptions)
                },
                categories,
                weekTemplate: normalizeWeekTemplate(source.weekTemplate, categoryIds),
                plan,
                state: {
                    progress: normalizeProgress(source.state?.progress, topicIds)
                }
            };
            if (source.releasePlan) {
                normalized.releasePlan = normalizeReleasePlan(
                    source.releasePlan,
                    topicIds,
                    new Set(plan.modules.map(module => module.id))
                );
            }
            return normalized;
        }

        function inferLegacyKind(name) {
            const normalized = String(name || '').toLowerCase();
            if (normalized.startsWith('progetto:') || normalized.includes('progetto')) return 'project';
            if (normalized.includes('esercitazione') || normalized.includes('esercizio')) return 'exercise';
            if (normalized.includes('teoria')) return 'theory';
            if (normalized.includes('pratica') || normalized.includes('laboratorio')) return 'practice';
            return 'other';
        }

        function legacyEffectiveMinutes(module, params = {}) {
            const hours = Number(module.time ?? module.hours ?? module.estimatedHours ?? 0);
            const kind = inferLegacyKind(module.name || module.title);
            if (!Number.isFinite(hours) || hours < 0) return 0;
            if (kind === 'project') return Math.max(hours, Number(params.projectHours) || hours) * 60;
            if (kind === 'exercise') return (Number(params.exerciseHours) || hours) * 60;
            if (kind === 'theory') return hours * (Number(params.theoryMultiplier) || 1) * 60;
            return hours * (Number(params.practiceMultiplier) || 1) * 60;
        }

        function normalizeLegacyProgram(source, params = {}) {
            const rawCourses = Array.isArray(source.courses)
                ? source.courses
                : groupLegacyUnits(source.units || []);

            return {
                kind: PLAN_KIND,
                schemaVersion: SCHEMA_VERSION,
                id: validId(String(source.id || createId('plan')).replace(/[^a-zA-Z0-9._:-]/g, '-'), 'plan.id'),
                title: requiredString(source.title || source.name || 'Programma importato', 'plan.title', 240),
                description: optionalString(source.description, 2000),
                startDate: validDate(source.startDate || todayIso(), 'plan.startDate'),
                weeklyTargetMinutes: source.weeklyTargetMinutes
                    ? Math.round(finitePositive(source.weeklyTargetMinutes, 'plan.weeklyTargetMinutes'))
                    : (source.weeklyHours ? Math.round(finitePositive(source.weeklyHours, 'plan.weeklyHours') * 60) : null),
                modules: rawCourses.map((course, courseIndex) => {
                    const rawTopics = Array.isArray(course.modules) ? course.modules : [];
                    const topics = rawTopics.map((module, topicIndex) => {
                        const title = module.name || module.title || `Argomento ${topicIndex + 1}`;
                        const estimatedMinutes = module.estimatedMinutes !== undefined
                            ? Math.round(finitePositive(module.estimatedMinutes, `units[${topicIndex}].estimatedMinutes`))
                            : Math.max(1, Math.round(legacyEffectiveMinutes(module, params)));
                        return {
                            id: `topic-${courseIndex + 1}-${topicIndex + 1}`,
                            title: requiredString(title, `plan.modules[${courseIndex}].topics[${topicIndex}].title`, 300),
                            kind: inferLegacyKind(title),
                            estimatedMinutes
                        };
                    });

                    if (topics.length === 0 && Number(course.hours) > 0) {
                        topics.push({
                            id: `topic-${courseIndex + 1}-1`,
                            title: `${course.name || course.title} - Attività`,
                            kind: 'other',
                            estimatedMinutes: Math.round(Number(course.hours) * 60)
                        });
                    }

                    const mode = course.isBuffer === true ? 'buffer' : 'work';
                    const module = {
                        id: `module-${courseIndex + 1}`,
                        title: requiredString(course.name || course.title || `Modulo ${courseIndex + 1}`, `plan.modules[${courseIndex}].title`, 240),
                        color: validColor(course.color, DEFAULT_COLORS[courseIndex % DEFAULT_COLORS.length]),
                        mode,
                        topics
                    };
                    if (mode === 'buffer') {
                        module.fixedWeeks = Math.max(1, Math.round(Number(course.fixedWeeks) || 1));
                    }
                    return module;
                })
            };
        }

        function groupLegacyUnits(units) {
            const groups = new Map();
            requireArray(units, 'units')
                .map((unit, index) => ({ ...unit, index }))
                .sort((left, right) => Number(left.order ?? left.index) - Number(right.order ?? right.index))
                .forEach(unit => {
                    const name = String(unit.module || unit.section || 'Programma');
                    if (!groups.has(name)) groups.set(name, []);
                    groups.get(name).push({
                        name: unit.title || unit.name,
                        estimatedMinutes: unit.estimatedMinutes,
                        time: unit.time,
                        hours: unit.hours,
                        estimatedHours: unit.estimatedHours
                    });
                });
            return Array.from(groups.entries()).map(([name, modules]) => ({ name, modules }));
        }

        function migrateLegacyDatabase(input) {
            const warnings = [];
            const legacyCategories = Array.isArray(input.categories) && input.categories.length
                ? input.categories
                : [
                    { id: 'study', label: 'Studio', icon: '📚' },
                    { id: 'other', label: 'Altro', icon: '📌' }
                ];

            const categories = legacyCategories.map((category, index) => ({
                id: String(category.id || `category-${index + 1}`).replace(/[^a-zA-Z0-9._:-]/g, '-'),
                label: category.label || category.name || `Categoria ${index + 1}`,
                icon: category.icon || '📌',
                color: DEFAULT_COLORS[index % DEFAULT_COLORS.length],
                role: String(category.id) === 'study' ? 'focus' : 'busy'
            }));
            if (!categories.some(category => category.role === 'focus')) {
                categories.unshift({ id: 'focus', label: 'Studio', icon: '📚', color: '#2563eb', role: 'focus' });
            }

            const weekTemplate = createEmptyWeekTemplate();
            Object.entries(input.weekTemplate || {}).forEach(([legacyDay, sessions]) => {
                const day = LEGACY_DAY_MAP[legacyDay];
                if (!day || !Array.isArray(sessions)) return;
                weekTemplate[day] = sessions.map((session, index) => {
                    const [start = '09:00', end = '10:00'] = String(session.time || '').split('-');
                    return {
                        id: `${day}-${index + 1}`,
                        start: start.trim(),
                        end: end.trim(),
                        label: session.content || '',
                        categoryId: session.type || 'other'
                    };
                });
            });

            const legacyStateHasContent = Object.keys(input.state?.weeklySchedules || {}).length
                || Object.keys(input.state?.courseTopics || {}).length;
            if (legacyStateHasContent) {
                warnings.push('Le personalizzazioni settimanali cache del formato v1 non sono state migrate; il piano è stato rigenerato.');
            }

            const timestamp = nowIso();
            const migrated = {
                kind: DATABASE_KIND,
                schemaVersion: SCHEMA_VERSION,
                metadata: {
                    id: 'migrated-database',
                    name: input.metadata?.name || 'Database migrato',
                    description: 'Migrato automaticamente dal formato organizer v1',
                    locale: 'it-IT',
                    timeZone: 'Europe/Rome',
                    createdAt: input.metadata?.createdAt || timestamp,
                    updatedAt: timestamp
                },
                settings: {
                    weekStartsOn: 1,
                    planningMode: 'sequential',
                    estimationMultipliers: Object.fromEntries(TOPIC_KINDS.map(kind => [kind, 1])),
                    calendarExceptions: []
                },
                categories,
                weekTemplate,
                plan: normalizeLegacyProgram(input.studyProgram || {}, input.settings?.calculationParams),
                state: { progress: {} }
            };

            return { database: normalizeV2Database(migrated), warnings };
        }

        function normalizeDatabase(input) {
            const source = clone(input);
            if (source?.kind === DATABASE_KIND) {
                return { database: normalizeV2Database(source), migrated: false, warnings: [] };
            }
            if (source?.kind === 'organizer-database' || source?.studyProgram) {
                const result = migrateLegacyDatabase(source);
                return { ...result, migrated: true };
            }
            throw new Error('Il file non è un database Learning Path Planner supportato.');
        }

        function normalizePlanInput(input) {
            const source = clone(input);
            if (source?.kind === PLAN_KIND) {
                return normalizePlan(source);
            }
            if (source?.kind === DATABASE_KIND) {
                return normalizeV2Database(source).plan;
            }
            if (source?.kind === 'organizer-database') {
                return migrateLegacyDatabase(source).database.plan;
            }
            if (source?.kind === 'study-program' || Array.isArray(source?.courses) || Array.isArray(source?.units)) {
                return normalizePlan(normalizeLegacyProgram(source));
            }
            throw new Error('Il file non contiene un programma di apprendimento supportato.');
        }

        function updateDatabase(database, updater) {
            const draft = clone(database);
            updater(draft);
            draft.metadata.updatedAt = nowIso();
            return normalizeV2Database(draft);
        }

        function snapshotDatabase(database) {
            const snapshot = clone(database);
            snapshot.metadata.updatedAt = nowIso();
            return normalizeV2Database(snapshot);
        }

        function replacePlan(database, planInput) {
            const plan = normalizePlanInput(planInput);
            return updateDatabase(database, draft => {
                draft.plan = plan;
                draft.state = { progress: {} };
                if (draft.releasePlan) {
                    delete draft.releasePlan;
                    draft.schemaVersion = SCHEMA_VERSION;
                }
            });
        }

        return { DATABASE_KIND, PLAN_KIND, SCHEMA_VERSION, RELEASE_DATABASE_SCHEMA_VERSION, RELEASE_PLAN_SCHEMA_VERSION, RELEASE_STATUSES, RELEASE_READINESS_STATUSES, DAY_KEYS, TOPIC_KINDS, CATEGORY_ROLES, MODULE_MODES, createId, createEmptyWeekTemplate, createEmptyDatabase, databaseHasContent, calculateActualEntriesMetrics, calculateActualWorkMetrics, calculateReleaseScopeMetrics, calculateReleaseScopeProgress, releaseScopeInversionContributors, releaseWorkPackagesForTopic, summarizeModuleWorkPackageSnapshot, summarizeReconciliationEvidence, summarizeScopeGateReadiness, normalizeDatabase, normalizePlanInput, updateDatabase, snapshotDatabase, replacePlan };
    })();

    const plannerApi = (() => {
        const { DAY_KEYS, TOPIC_KINDS, calculateActualEntriesMetrics, calculateActualWorkMetrics, summarizeReconciliationEvidence } = modelApi;

        const DAY_BY_UTC_INDEX = [
            'sunday',
            'monday',
            'tuesday',
            'wednesday',
            'thursday',
            'friday',
            'saturday'
        ];

        function parseIsoDate(value) {
            const [year, month, day] = String(value).split('-').map(Number);
            return new Date(Date.UTC(year, month - 1, day));
        }

        function toIsoDate(date) {
            return [
                date.getUTCFullYear(),
                String(date.getUTCMonth() + 1).padStart(2, '0'),
                String(date.getUTCDate()).padStart(2, '0')
            ].join('-');
        }

        function addDays(date, days) {
            const result = new Date(date.getTime());
            result.setUTCDate(result.getUTCDate() + days);
            return result;
        }

        function daysBetween(start, end) {
            return Math.round((parseIsoDate(end) - parseIsoDate(start)) / 86_400_000);
        }

        function getTimelineMonths(startDate, endDate, locale = 'it-IT') {
            const start = parseIsoDate(startDate);
            const end = parseIsoDate(endDate);
            if (end < start) return [];

            const shortFormatter = new Intl.DateTimeFormat(locale, {
                month: 'short',
                timeZone: 'UTC'
            });
            const longFormatter = new Intl.DateTimeFormat(locale, {
                month: 'long',
                year: 'numeric',
                timeZone: 'UTC'
            });
            const segments = [];
            let cursor = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), 1));

            while (cursor <= end) {
                const nextMonth = new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth() + 1, 1));
                const visibleStart = cursor < start ? start : cursor;
                const monthEnd = addDays(nextMonth, -1);
                const visibleEnd = monthEnd > end ? end : monthEnd;
                const year = cursor.getUTCFullYear();
                const month = cursor.getUTCMonth() + 1;
                const label = shortFormatter.format(cursor).replace(/\.$/, '');

                segments.push({
                    id: `${year}-${String(month).padStart(2, '0')}`,
                    label,
                    displayLabel: month === 1 ? `${label} ${String(year).slice(-2)}` : label,
                    compactLabel: month === 1 ? `${label[0]} ${String(year).slice(-2)}` : label,
                    fullLabel: longFormatter.format(cursor),
                    year,
                    month,
                    offsetDays: daysBetween(startDate, toIsoDate(visibleStart)),
                    durationDays: daysBetween(toIsoDate(visibleStart), toIsoDate(visibleEnd)) + 1
                });
                cursor = nextMonth;
            }

            return segments;
        }

        function minutesBetween(start, end) {
            const [startHours, startMinutes] = start.split(':').map(Number);
            const [endHours, endMinutes] = end.split(':').map(Number);
            return (endHours * 60 + endMinutes) - (startHours * 60 + startMinutes);
        }

        function dayKeyForDate(date) {
            return DAY_BY_UTC_INDEX[date.getUTCDay()];
        }

        function focusCategoryIds(database) {
            return new Set(
                database.categories
                    .filter(category => category.role === 'focus')
                    .map(category => category.id)
            );
        }

        function categoryMap(database) {
            return new Map(database.categories.map(category => [category.id, category]));
        }

        function abstractReleaseCapacity(database) {
            return database.releasePlan?.capacity?.scheduleMode === 'abstract_weekly_capacity'
                ? Number(database.releasePlan.capacity.plannedWeeklyMinutes) || 0
                : null;
        }

        function effectiveTopicMinutes(topic, multipliers = {}) {
            const kind = TOPIC_KINDS.includes(topic.kind) ? topic.kind : 'other';
            const multiplier = Number(multipliers[kind]) || 1;
            return Math.max(1, Math.round(Number(topic.estimatedMinutes) * multiplier));
        }

        function moduleEffectiveMinutes(module, multipliers = {}) {
            if (module.mode === 'buffer') return 0;
            return module.topics.reduce(
                (total, topic) => total + effectiveTopicMinutes(topic, multipliers),
                0
            );
        }

        function remainingTopicMinutes(topic, multipliers = {}, progress = {}) {
            const effectiveMinutes = effectiveTopicMinutes(topic, multipliers);
            const topicProgress = progress?.[topic.id];
            if (topicProgress?.completed === true) return 0;
            const multiplier = Number(multipliers[topic.kind]) || 1;
            const completedMinutes = Math.max(0, Math.round(Number(topicProgress?.completedMinutes) || 0));
            const effectiveCompletedMinutes = Math.round(completedMinutes * multiplier);
            return Math.max(0, effectiveMinutes - effectiveCompletedMinutes);
        }

        function moduleRemainingMinutes(module, multipliers = {}, progress = {}) {
            if (module.mode === 'buffer') return 0;
            return module.topics.reduce(
                (total, topic) => total + remainingTopicMinutes(topic, multipliers, progress),
                0
            );
        }

        function getWeeklyCapacity(database) {
            const abstractCapacity = abstractReleaseCapacity(database);
            if (abstractCapacity !== null) return abstractCapacity;
            const focusIds = focusCategoryIds(database);
            return DAY_KEYS.reduce((total, day) => {
                return total + database.weekTemplate[day]
                    .filter(session => focusIds.has(session.categoryId))
                    .reduce((subtotal, session) => subtotal + minutesBetween(session.start, session.end), 0);
            }, 0);
        }

        function exceptionForDate(database, date) {
            const isoDate = toIsoDate(date);
            return database.settings.calendarExceptions.find(exception => exception.date === isoDate) || null;
        }

        function getWeekTemplateForStart(database, weekStart) {
            const hideClockCalendar = abstractReleaseCapacity(database) !== null;
            const focusIds = focusCategoryIds(database);
            const categories = categoryMap(database);

            return Array.from({ length: 7 }, (_, dayOffset) => {
                const date = addDays(weekStart, dayOffset);
                const dateKey = toIsoDate(date);
                const dayKey = dayKeyForDate(date);
                const exception = exceptionForDate(database, date);
                const sessions = (hideClockCalendar ? [] : (database.weekTemplate[dayKey] || [])).map(session => {
                    const category = categories.get(session.categoryId);
                    const isFocus = focusIds.has(session.categoryId);
                    const blocked = Boolean(isFocus && exception && !exception.focusAvailable);
                    return {
                        ...session,
                        date: dateKey,
                        dayKey,
                        category,
                        isFocus,
                        blocked,
                        exceptionLabel: blocked ? exception.label : ''
                    };
                });

                return { date, dateKey, dayKey, exception, sessions };
            });
        }

        function getWeekCapacity(database, weekStart) {
            const abstractCapacity = abstractReleaseCapacity(database);
            if (abstractCapacity !== null) return abstractCapacity;
            return getWeekTemplateForStart(database, weekStart)
                .flatMap(day => day.sessions)
                .filter(session => session.isFocus && !session.blocked)
                .reduce((total, session) => total + minutesBetween(session.start, session.end), 0);
        }

        function effectiveTargetForWeek(database, weekStart) {
            const availableMinutes = getWeekCapacity(database, weekStart);
            const requestedMinutes = database.plan.weeklyTargetMinutes ?? availableMinutes;
            return {
                availableMinutes,
                requestedMinutes,
                plannedMinutes: Math.min(availableMinutes, requestedMinutes)
            };
        }

        function allocateModuleWeeks(database, startDate, totalMinutes, warnings) {
            if (totalMinutes <= 0) return [];
            const baseCapacity = getWeeklyCapacity(database);
            if (baseCapacity <= 0) {
                warnings.push('Non esistono slot focus: gli argomenti non possono essere schedulati.');
                return [];
            }

            const capacities = [];
            let remainingMinutes = totalMinutes;
            let weekStart = startDate;
            let guard = 0;

            while (remainingMinutes > 0 && guard < 5200) {
                const capacity = effectiveTargetForWeek(database, weekStart).plannedMinutes;
                capacities.push(capacity);
                remainingMinutes -= capacity;
                weekStart = addDays(weekStart, 7);
                guard += 1;
            }

            if (remainingMinutes > 0) {
                warnings.push('La pianificazione supera il limite di sicurezza di 100 anni.');
            }
            return capacities;
        }

        function getActualWorkWeeks(database) {
            const daily = calculateActualWorkMetrics(database.releasePlan).daily;
            if (daily.length === 0) return [];
            const planStart = parseIsoDate(database.plan.startDate);
            const weeks = new Map();

            daily.forEach(day => {
                const dayOffset = daysBetween(database.plan.startDate, day.date);
                const weekOffset = Math.floor(dayOffset / 7) * 7;
                const weekStart = addDays(planStart, weekOffset);
                const weekStartDate = toIsoDate(weekStart);
                if (!weeks.has(weekStartDate)) {
                    weeks.set(weekStartDate, {
                        id: `actual-week-${weekStartDate}`,
                        startDate: weekStartDate,
                        endDate: toIsoDate(addDays(weekStart, 6)),
                        taskElapsedSeconds: 0,
                        dailyUnionElapsedSeconds: 0,
                        unplacedElapsedSeconds: 0,
                        openEntryCount: 0,
                        dayCount: 0
                    });
                }
                const week = weeks.get(weekStartDate);
                week.taskElapsedSeconds += day.taskElapsedSeconds;
                week.dailyUnionElapsedSeconds += day.dailyUnionElapsedSeconds;
                week.unplacedElapsedSeconds += day.unplacedElapsedSeconds;
                week.openEntryCount += day.openEntryCount;
                week.dayCount += 1;
            });

            return [...weeks.values()].sort((left, right) => left.startDate.localeCompare(right.startDate));
        }

        function getReconciledActualActivities(database) {
            const reconciliation = database.releasePlan?.scheduleReconciliation;
            const entries = database.releasePlan?.actualWorkLog?.entries || [];
            if (!reconciliation) return [];
            const entryById = new Map(entries.map(entry => [entry.id, entry]));
            return reconciliation.activities.map(activity => {
                const activityEntries = activity.entryIds
                    .map(entryId => entryById.get(entryId))
                    .filter(Boolean);
                const metrics = calculateActualEntriesMetrics(activityEntries);
                const evidence = summarizeReconciliationEvidence(database.releasePlan, activity);
                return {
                    ...activity,
                    evidenceVerified: evidence.verified,
                    evidenceLabel: evidence.label,
                    entryCount: metrics.entryCount,
                    closedEntryCount: metrics.closedEntryCount,
                    openEntryCount: metrics.openEntryCount,
                    taskElapsedSeconds: metrics.taskElapsedSeconds,
                    dailyUnionElapsedSeconds: metrics.dailyUnionElapsedSeconds,
                    unplacedElapsedSeconds: metrics.attestedUnplacedSeconds
                };
            });
        }

        function getVisibleGanttModules(schedule) {
            return (schedule?.modules || []).filter(module => module.weeks > 0);
        }

        function getForecastStartDate(database) {
            const actualWeeks = getActualWorkWeeks(database);
            if (actualWeeks.length === 0) return database.plan.startDate;
            return toIsoDate(addDays(parseIsoDate(actualWeeks.at(-1).startDate), 7));
        }

        function buildPlanSchedule(database) {
            const baseCapacityMinutes = getWeeklyCapacity(database);
            const requestedTargetMinutes = database.plan.weeklyTargetMinutes ?? baseCapacityMinutes;
            const warnings = [];

            if (baseCapacityMinutes === 0 && database.plan.modules.some(module => module.mode === 'work' && module.topics.length)) {
                warnings.push('Aggiungi almeno uno slot appartenente a una categoria focus.');
            }
            if (requestedTargetMinutes > baseCapacityMinutes && baseCapacityMinutes > 0) {
                warnings.push(
                    `Il target di ${formatDuration(requestedTargetMinutes)} supera la capacità settimanale di ${formatDuration(baseCapacityMinutes)}; viene usata la capacità reale.`
                );
            }

            const actualWeeks = getActualWorkWeeks(database);
            const actualActivities = getReconciledActualActivities(database);
            const forecastStartDate = actualWeeks.length
                ? toIsoDate(addDays(parseIsoDate(actualWeeks.at(-1).startDate), 7))
                : database.plan.startDate;
            let cursor = parseIsoDate(forecastStartDate);
            const modules = database.plan.modules.map(module => {
                const originalTotalMinutes = moduleEffectiveMinutes(module, database.settings.estimationMultipliers);
                const totalMinutes = moduleRemainingMinutes(
                    module,
                    database.settings.estimationMultipliers,
                    database.state.progress
                );
                const remainingTopicCount = module.topics.filter(topic => remainingTopicMinutes(
                    topic,
                    database.settings.estimationMultipliers,
                    database.state.progress
                ) > 0).length;
                const start = new Date(cursor.getTime());
                const weekCapacities = module.mode === 'buffer'
                    ? Array.from({ length: module.fixedWeeks }, () => 0)
                    : allocateModuleWeeks(database, start, totalMinutes, warnings);
                const weeks = weekCapacities.length;
                const durationDays = Math.max(weeks * 7, 1);
                const end = addDays(start, durationDays - 1);

                if (weeks > 0) {
                    cursor = addDays(start, weeks * 7);
                }

                return {
                    ...module,
                    originalTotalMinutes,
                    completedMinutes: originalTotalMinutes - totalMinutes,
                    totalMinutes,
                    remainingTopicCount,
                    completedTopicCount: module.topics.length - remainingTopicCount,
                    weeks,
                    startDate: toIsoDate(start),
                    endDate: toIsoDate(end),
                    weekCapacities,
                    unscheduled: module.mode === 'work' && totalMinutes > 0 && weeks === 0
                };
            });

            const lastScheduled = [...modules].reverse().find(module => module.weeks > 0);
            const totalMinutes = modules.reduce((total, module) => total + module.totalMinutes, 0);
            const totalWeeks = modules.reduce((total, module) => total + module.weeks, 0);

            return {
                modules,
                totalMinutes,
                totalWeeks,
                baseCapacityMinutes,
                requestedTargetMinutes,
                effectiveWeeklyTargetMinutes: Math.min(requestedTargetMinutes, baseCapacityMinutes),
                startDate: database.plan.startDate,
                forecastStartDate,
                endDate: lastScheduled?.endDate || database.plan.startDate,
                actualWeeks,
                actualActivities,
                warnings: [...new Set(warnings)]
            };
        }

        function getModuleWeekAllocations(database, moduleId, weekIndex, schedule = buildPlanSchedule(database)) {
            const scheduledModule = schedule.modules.find(module => module.id === moduleId);
            const sourceModule = database.plan.modules.find(module => module.id === moduleId);
            if (!scheduledModule || !sourceModule || sourceModule.mode === 'buffer') return [];
            if (weekIndex < 0 || weekIndex >= scheduledModule.weeks) return [];

            const startOffset = scheduledModule.weekCapacities
                .slice(0, weekIndex)
                .reduce((total, capacity) => total + capacity, 0);
            const endOffset = startOffset + scheduledModule.weekCapacities[weekIndex];
            let topicStart = 0;
            const allocations = [];

            sourceModule.topics.forEach(topic => {
                const topicMinutes = remainingTopicMinutes(
                    topic,
                    database.settings.estimationMultipliers,
                    database.state.progress
                );
                const topicEnd = topicStart + topicMinutes;
                const overlapStart = Math.max(topicStart, startOffset);
                const overlapEnd = Math.min(topicEnd, endOffset);
                if (overlapEnd > overlapStart) {
                    allocations.push({
                        topicId: topic.id,
                        title: topic.title,
                        kind: topic.kind,
                        minutes: overlapEnd - overlapStart
                    });
                }
                topicStart = topicEnd;
            });

            return allocations;
        }

        // The ledger owns dates and elapsed time. Only weekly allocations own future minutes.
        function buildGanttChains(database, schedule, navigation) {
            const history = database.releasePlan?.ganttHistory;
            if (!history) return null;
            const owner = new Map();
            const rows = new Map();
            const historical = new Map(schedule.actualActivities.map(activity => [activity.id, activity]));
            const linked = new Map();
            const byTopic = new Map();
            for (const chain of history.chains) {
                chain.activityIds.forEach(id => linked.set(id, chain));
                chain.topicIds.forEach(id => owner.set(id, chain.id));
            }
            const dates = [schedule.startDate, schedule.endDate];
            for (const activity of schedule.actualActivities) {
                const chain = linked.get(activity.id);
                // Imported IDs allow colons but never '/', reserved here for generated rows.
                const id = chain?.id ?? 'actual/' + activity.id;
                if (rows.has(id)) continue;
                const row = { id, title: activity.title, chain, topics: [], bars: [] };
                rows.set(id, row);
                for (const key of chain?.activityIds ?? [activity.id]) {
                    const item = historical.get(key);
                    const period = chain?.periods.find(p => p.activityId === key);
                    dates.push(item.startDate, item.endDate);
                    row.bars.push({
                        key: 'actual:' + key, activity: item, title: item.title,
                        startDate: item.startDate, endDate: item.endDate,
                        completedInPeriod: period?.completedInPeriod === true,
                        status: item.evidenceVerified || period?.completedInPeriod === true
                            ? 'complete' : item.status === 'complete' ? 'unverified' : item.status,
                        plannedMinutes: item.baselinePlannedMinutes,
                        recognizedMinutes: period?.recognizedMinutes ?? null,
                        remainingMinutes: period?.remainingMinutes ?? null
                    });
                    for (const topicId of item.sourceTopicIds) {
                        if (!owner.has(topicId) && !chain?.relatedTopicIds.includes(topicId)) owner.set(topicId, id);
                    }
                }
            }
            const future = new Map();
            for (const module of schedule.modules) {
                for (let weekIndex = 0; weekIndex < module.weeks; weekIndex++) {
                    const allocations = getModuleWeekAllocations(database, module.id, weekIndex, schedule);
                    for (const { topicId, minutes } of allocations) {
                        const topic = navigation.topics.get(topicId);
                        const id = owner.get(topicId) ?? 'topic/' + topicId;
                        if (!rows.has(id)) rows.set(id, { id, title: topic.title, topics: [], bars: [] });
                        const row = rows.get(id);
                        const start = addDays(parseIsoDate(module.startDate), weekIndex * 7);
                        let bar = future.get(topicId);
                        if (!bar || bar.lastWeek + 1 !== weekIndex) {
                            bar = {
                                key: 'planned:' + topicId + ':' + weekIndex, topic, title: topic.title,
                                moduleId: module.id, weekIndex, startDate: toIsoDate(start), plannedMinutes: 0,
                                status: ['partial', 'rescheduled'].includes(row.chain?.outcome) ? 'rescheduled' : 'planned'
                            };
                            future.set(topicId, bar);
                            row.bars.push(bar);
                        }
                        bar.lastWeek = weekIndex;
                        bar.endDate = toIsoDate(addDays(start, 6));
                        bar.plannedMinutes += minutes;
                        owner.set(topicId, id);
                    }
                }
            }
            for (const topic of navigation.topics.values()) {
                const row = rows.get(owner.get(topic.id));
                if (row) {
                    row.topics.push(topic);
                    const target = row.bars.find(b => b.topic?.id === topic.id)
                        ?? row.bars.find(b => b.activity?.sourceTopicIds.includes(topic.id))
                        ?? row.bars[0];
                    byTopic.set(topic.id, target);
                }
            }
            const items = [...rows.values()];
            // References point to actual allocated segments. They never own hours or topics.
            for (const row of items) {
                row.references = [];
                if (row.chain?.outcome === 'complete') continue;
                for (const id of row.chain?.relatedTopicIds ?? []) {
                    const holder = rows.get(owner.get(id));
                    if (!holder || holder === row) continue;
                    for (const target of holder.bars.filter(bar => bar.topic?.id === id)) {
                        row.references.push({
                            key: 'shared/' + row.id + '/' + target.key, targetKey: target.key,
                            ownerTitle: holder.title, title: target.title, status: 'shared',
                            startDate: target.startDate, endDate: target.endDate
                        });
                    }
                }
            }
            // Future siblings continue the last historical pass, never each other.
            for (const row of items) {
                let lastActual = null;
                const lastByTopic = new Map();
                for (const bar of row.bars) {
                    bar.previous = bar.topic ? lastByTopic.get(bar.topic.id) ?? lastActual : lastActual;
                    if (bar.topic) lastByTopic.set(bar.topic.id, bar);
                    else lastActual = bar;
                }
            }
            const bars = items.flatMap(row => row.bars);
            const comparable = bars.filter(bar => bar.activity && bar.plannedMinutes != null && bar.recognizedMinutes != null);
            const replanned = bars.filter(b => b.status === 'rescheduled');
            dates.sort();
            return {
                rows: items, byTopic, startDate: dates[0], endDate: dates.at(-1),
                comparable, partial: history.chains.filter(c => c.outcome === 'partial').length,
                unverified: history.chains.filter(c => c.outcome === 'unverified').length,
                undated: items.filter(r => r.chain?.outcome === 'deferred' ||
                    (['partial', 'rescheduled'].includes(r.chain?.outcome) &&
                        !r.bars.some(b => b.topic) && !r.references.length)).length,
                replannedCount: new Set(replanned.map(b => b.topic.id)).size,
                replannedMinutes: replanned.reduce((sum, b) => sum + b.plannedMinutes, 0)
            };
        }

        function buildReleaseTopicNavigation(database, schedule) {
            const release = database.releasePlan;
            const topics = new Map();
            const activities = new Map();
            if (!release) return { topics, activities };
            for (const module of database.plan.modules) for (const topic of module.topics) {
                topics.set(topic.id, {
                    id: topic.id, title: topic.title, moduleId: module.id, moduleTitle: module.title,
                    completed: Boolean(database.state.progress[topic.id]?.completed),
                    workPackageIds: [], planned: null, history: null
                });
            }
            for (const wp of release.workPackages) for (const id of new Set(wp.topicIds)) {
                topics.get(id)?.workPackageIds.push(wp.id);
            }
            for (const module of getVisibleGanttModules(schedule)) for (let weekIndex = 0; weekIndex < module.weeks; weekIndex++) {
                for (const allocation of getModuleWeekAllocations(database, module.id, weekIndex, schedule)) {
                    const topic = topics.get(allocation.topicId);
                    topic.planned ??= { weekIndex };
                }
            }
            const entries = release.actualWorkLog?.entries || [];
            const entryById = new Map(entries.map(entry => [entry.id, entry]));
            const activityByEntryId = new Map();
            const weekOf = date => schedule.actualWeeks.find(week => week.startDate <= date && date <= week.endDate);
            for (const activity of schedule.actualActivities) {
                const wpIds = new Set();
                for (const id of activity.sourceTopicIds) {
                    topics.get(id)?.workPackageIds.forEach(wpId => wpIds.add(wpId));
                }
                const activityEntries = activity.entryIds.map(id => entryById.get(id)).filter(Boolean);
                for (const entry of activityEntries) {
                    activityByEntryId.set(entry.id, activity.id);
                    entry.workPackageIds.forEach(id => wpIds.add(id));
                }
                activities.set(activity.id, { workPackageIds: [...wpIds] });
                const placed = activityEntries.find(entry => weekOf(entry.date) && entry.timing.kind !== 'open_interval');
                if (!placed) continue;
                for (const id of activity.sourceTopicIds) {
                    const topic = topics.get(id);
                    if (topic) topic.history ??= { weekStart: weekOf(placed.date).startDate, activityId: activity.id };
                }
            }
            for (const entry of entries) {
                const topic = topics.get(entry.topicId);
                const week = entry.topicId && weekOf(entry.date);
                if (topic && week && entry.timing.kind !== 'open_interval' && !topic.history?.entryId) {
                    topic.history = { weekStart: week.startDate, activityId: activityByEntryId.get(entry.id), entryId: entry.id, date: entry.date };
                }
            }
            return { topics, activities };
        }

        function distributeAllocationsToSessions(days, allocations, isBuffer) {
            const queue = allocations.map(allocation => ({ ...allocation, remaining: allocation.minutes }));

            days.forEach(day => {
                day.sessions.forEach(session => {
                    session.assignments = [];
                    if (!session.isFocus) return;
                    if (session.blocked) return;
                    if (isBuffer) {
                        session.buffer = true;
                        return;
                    }

                    let remainingInSession = minutesBetween(session.start, session.end);
                    while (remainingInSession > 0 && queue.length > 0) {
                        const current = queue[0];
                        const minutes = Math.min(remainingInSession, current.remaining);
                        session.assignments.push({
                            topicId: current.topicId,
                            title: current.title,
                            kind: current.kind,
                            minutes
                        });
                        current.remaining -= minutes;
                        remainingInSession -= minutes;
                        if (current.remaining <= 0) queue.shift();
                    }
                    session.freeMinutes = remainingInSession;
                });
            });
        }

        function getWeekAgenda(database, moduleId, weekIndex, schedule = buildPlanSchedule(database)) {
            const module = schedule.modules.find(item => item.id === moduleId);
            if (!module || weekIndex < 0 || weekIndex >= module.weeks) return null;

            const weekStart = addDays(parseIsoDate(module.startDate), weekIndex * 7);
            const days = getWeekTemplateForStart(database, weekStart);
            const allocations = getModuleWeekAllocations(database, moduleId, weekIndex, schedule);
            distributeAllocationsToSessions(days, allocations, module.mode === 'buffer');

            return {
                module,
                weekIndex,
                weekNumber: weekIndex + 1,
                weekStart: toIsoDate(weekStart),
                weekEnd: toIsoDate(addDays(weekStart, 6)),
                plannedMinutes: module.weekCapacities[weekIndex],
                availableMinutes: getWeekCapacity(database, weekStart),
                placementMode: abstractReleaseCapacity(database) !== null
                    ? 'abstract_weekly_capacity'
                    : 'clock_slots',
                allocations,
                days
            };
        }

        function formatDuration(minutes) {
            const value = Number(minutes) || 0;
            const hours = Math.floor(value / 60);
            const remainder = value % 60;
            if (hours === 0) return `${remainder} min`;
            if (remainder === 0) return `${hours} h`;
            return `${hours} h ${remainder} min`;
        }

        function formatDate(date, locale = 'it-IT', options = {}) {
            return new Intl.DateTimeFormat(locale, {
                day: 'numeric',
                month: 'short',
                year: options.year ? 'numeric' : undefined,
                timeZone: 'UTC'
            }).format(parseIsoDate(date));
        }

        function formatDayName(date, locale = 'it-IT') {
            return new Intl.DateTimeFormat(locale, {
                weekday: 'long',
                day: 'numeric',
                month: 'short',
                timeZone: 'UTC'
            }).format(date);
        }

        return { parseIsoDate, toIsoDate, addDays, daysBetween, getTimelineMonths, minutesBetween, effectiveTopicMinutes, moduleEffectiveMinutes, remainingTopicMinutes, moduleRemainingMinutes, getWeeklyCapacity, getWeekTemplateForStart, getWeekCapacity, buildPlanSchedule, buildGanttChains, buildReleaseTopicNavigation, getActualWorkWeeks, getReconciledActualActivities, getVisibleGanttModules, getForecastStartDate, getModuleWeekAllocations, getWeekAgenda, formatDuration, formatDate, formatDayName };
    })();

    const releasePresentationApi = (() => {
        const { calculateActualEntriesMetrics, calculateActualWorkMetrics, releaseWorkPackagesForTopic, summarizeModuleWorkPackageSnapshot, summarizeReconciliationEvidence } = modelApi;
        const { formatDate, formatDayName, formatDuration, parseIsoDate } = plannerApi;

        function contributorViewModel(workPackage, locale) {
            const snapshotDate = formatDate(workPackage.lastReviewedAt, locale, { year: true });
            return {
                id: workPackage.id,
                title: workPackage.title,
                completionPercent: workPackage.completionPercent,
                criticalPath: workPackage.criticalPath === true,
                snapshotDate,
                text: `${workPackage.title}: ${workPackage.completionPercent}% · snapshot ${snapshotDate}`
            };
        }

        function formatElapsedSeconds(value) {
            const totalSeconds = Math.max(0, Math.round(Number(value) || 0));
            const hours = Math.floor(totalSeconds / 3600);
            const minutes = Math.floor((totalSeconds % 3600) / 60);
            const seconds = totalSeconds % 60;
            return [
                hours ? `${hours} h` : '',
                minutes ? `${minutes} min` : '',
                seconds || (!hours && !minutes) ? `${seconds} s` : ''
            ].filter(Boolean).join(' ');
        }

        const ROLE_LABEL_RULES = [
            [/^Coder(?:\s|$)/i, 'Coder'],
            [/^Architect Review(?:\s|$)/i, 'Architect Review'],
            [/^QA(?:\s|$)/i, 'QA Acceptance'],
            [/^SDET(?:\s|$)/i, 'SDET / Test Engineer'],
            [/^Esperto strategia LLM e costi$/i, 'Esperto strategia LLM e costi']
        ];

        function roleLabel(roleTask) {
            return ROLE_LABEL_RULES.find(([pattern]) => pattern.test(roleTask))?.[1] || roleTask;
        }

        function releaseComparisonSection(releasePlan, sectionId) {
            return releasePlan?.latestComparison?.sections.find(section => section.id === sectionId) || null;
        }

        function releaseComparisonChange(releasePlan, sectionId, itemId) {
            return releaseComparisonSection(releasePlan, sectionId)?.changes
                .find(change => change.itemId === itemId) || null;
        }

        function buildReleaseComparisonPresentation(releasePlan) {
            const comparison = releasePlan?.latestComparison;
            if (!comparison) return null;
            const changedSections = comparison.sections.filter(section => section.status === 'changed');
            return {
                ...comparison,
                changedSectionCount: changedSections.length,
                unchangedSectionCount: comparison.sections.filter(section => section.status === 'unchanged').length,
                changedSections
            };
        }

        function buildWorkPackageComparisonPresentation(releasePlan) {
            const section = releaseComparisonSection(releasePlan, 'work-packages');
            if (!section) return null;

            const completedCount = section.changes.filter(change =>
                /\bcompletat[oa]\b/i.test(change.after)
            ).length;
            const unchangedPercentageCount = section.changes.filter(change =>
                /percentuale invariata/i.test(change.delta)
            ).length;

            return {
                changedCount: section.changes.length,
                completedCount,
                unchangedPercentageCount,
                summaryText: section.changes.length
                    ? `${section.changes.length} WP variati · ${completedCount} ${completedCount === 1 ? 'completato' : 'completati'} · ${unchangedPercentageCount} aggiornati con percentuale invariata`
                    : 'Nessuna variazione rispetto al piano precedente'
            };
        }

        function formatClock(timestamp, locale, timeZone) {
            return new Intl.DateTimeFormat(locale, {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hourCycle: 'h23',
                timeZone
            }).format(new Date(timestamp));
        }

        function formatClockMinute(timestamp, locale, timeZone) {
            return new Intl.DateTimeFormat(locale, {
                hour: '2-digit',
                minute: '2-digit',
                hourCycle: 'h23',
                timeZone
            }).format(new Date(timestamp));
        }

        function formatOutputTimestamp(timestamp, locale, timeZone) {
            if (!timestamp) return '';
            return new Intl.DateTimeFormat(locale, {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hourCycle: 'h23',
                timeZone
            }).format(new Date(timestamp));
        }

        function dayTimingText(entry, dayDate, elapsedSeconds, locale) {
            const timing = entry.timing;
            if (timing.kind !== 'clock_interval') {
                return timing.kind === 'unplaced_duration'
                    ? `Durata attestata non collocata · ${formatElapsedSeconds(elapsedSeconds)}`
                    : `Dalle ${formatClock(timing.startAt, locale, timing.timeZone)} · in corso`;
            }

            const startDate = timing.startAt.slice(0, 10);
            const endDate = timing.endAt.slice(0, 10);
            const isSplit = startDate !== endDate;
            const startText = dayDate === startDate
                ? formatClock(timing.startAt, locale, timing.timeZone)
                : '00:00:00';
            const endText = dayDate === endDate
                ? formatClock(timing.endAt, locale, timing.timeZone)
                : '24:00:00';
            return `${startText}–${endText} · ${formatElapsedSeconds(elapsedSeconds)}${isSplit ? ' · quota del giorno' : ''}`;
        }

        function dayClockBounds(entry, dayDate, locale) {
            const timing = entry.timing;
            if (timing.kind === 'unplaced_duration') return { startText: '', endText: '' };
            if (timing.kind === 'open_interval') {
                return {
                    startText: formatClockMinute(timing.startAt, locale, timing.timeZone),
                    endText: ''
                };
            }
            return {
                startText: dayDate === timing.startAt.slice(0, 10)
                    ? formatClockMinute(timing.startAt, locale, timing.timeZone)
                    : '00:00',
                endText: dayDate === timing.endAt.slice(0, 10)
                    ? formatClockMinute(timing.endAt, locale, timing.timeZone)
                    : '24:00'
            };
        }

        function actualEntryViewModel(
            entry,
            sourceById,
            outputEvidenceById,
            workPackageById,
            locale,
            outputTimeZone,
            dayDate,
            dayElapsedSeconds
        ) {
            const timing = entry.timing;
            const clockBounds = dayClockBounds(entry, dayDate, locale);
            let timingText;
            let elapsedSeconds = 0;
            if (timing.kind === 'clock_interval') {
                elapsedSeconds = timing.actualClockElapsedSeconds;
                timingText = `${formatClock(timing.startAt, locale, timing.timeZone)}–${formatClock(timing.endAt, locale, timing.timeZone)} · ${formatElapsedSeconds(elapsedSeconds)}`;
            } else if (timing.kind === 'unplaced_duration') {
                elapsedSeconds = timing.attestedDurationSeconds;
                timingText = `Durata attestata non collocata · ${formatElapsedSeconds(elapsedSeconds)}`;
            } else {
                timingText = `Dalle ${formatClock(timing.startAt, locale, timing.timeZone)} · in corso`;
            }
            return {
                id: entry.id,
                roleTask: entry.roleTask,
                topicLabel: entry.topicLabel,
                description: entry.description,
                status: entry.status,
                timingKind: timing.kind,
                timingSortKey: timing.startAt || `${entry.date}T23:59:59Z`,
                timingText,
                elapsedSeconds,
                dayElapsedSeconds,
                dayElapsedText: formatElapsedSeconds(dayElapsedSeconds),
                dayTimingText: dayTimingText(entry, dayDate, dayElapsedSeconds, locale),
                dayClockStartText: clockBounds.startText,
                dayClockEndText: clockBounds.endText,
                references: entry.references.map(reference => ({ ...reference })),
                referencesText: entry.references.map(referenceLabel).join(' · '),
                workPackagesText: entry.workPackageIds
                    .map(workPackageId => workPackageById.get(workPackageId)?.title || workPackageId)
                    .join(' · '),
                agentEffortText: entry.agentEffortEquivalentMinutes === null
                    ? 'Effort agentico non attestato'
                    : `Effort agentico: ${formatDuration(entry.agentEffortEquivalentMinutes)}`,
                source: sourceById.get(entry.timestampSourceId),
                outputEvidence: entry.outputEvidenceIds.map(evidenceId => {
                    const evidence = outputEvidenceById.get(evidenceId);
                    return {
                        ...evidence,
                        publishedText: formatOutputTimestamp(evidence.publishedAt, locale, outputTimeZone),
                        finalizedText: formatOutputTimestamp(evidence.finalizedAt, locale, outputTimeZone),
                        text: [
                            `${evidence.reference} · ${evidence.status}`,
                            `pubblicazione ${formatOutputTimestamp(evidence.publishedAt, locale, outputTimeZone)}`,
                            evidence.finalizedAt
                                ? `chiusura ${formatOutputTimestamp(evidence.finalizedAt, locale, outputTimeZone)}`
                                : '',
                            evidence.summary
                        ].filter(Boolean).join(' · ')
                    };
                })
            };
        }

        function groupActualEntriesByRole(entries) {
            const groups = new Map();
            entries.forEach(entry => {
                const label = roleLabel(entry.roleTask);
                if (!groups.has(label)) {
                    groups.set(label, {
                        roleLabel: label,
                        entries: [],
                        activityMap: new Map(),
                        sources: new Set(),
                        statuses: new Set(),
                        elapsedSeconds: 0,
                        unplacedSeconds: 0
                    });
                }
                const group = groups.get(label);
                group.entries.push(entry);
                group.statuses.add(entry.status);
                group.elapsedSeconds += entry.dayElapsedSeconds;
                if (entry.timingKind === 'unplaced_duration') group.unplacedSeconds += entry.dayElapsedSeconds;
                if (entry.source) group.sources.add(`${entry.source.reference} · ${entry.source.summary}`);

                const activityKey = [
                    entry.topicLabel,
                    entry.description,
                    entry.referencesText,
                    entry.workPackagesText
                ].join('|');
                if (!group.activityMap.has(activityKey)) {
                    group.activityMap.set(activityKey, {
                        topicLabel: entry.topicLabel,
                        description: entry.description,
                        referencesText: entry.referencesText,
                        workPackagesText: entry.workPackagesText,
                        outputEvidence: new Set(),
                        entryCount: 0,
                        elapsedSeconds: 0
                    });
                }
                const activity = group.activityMap.get(activityKey);
                activity.entryCount += 1;
                activity.elapsedSeconds += entry.dayElapsedSeconds;
                entry.outputEvidence.forEach(evidence => activity.outputEvidence.add(evidence.text));
            });

            return [...groups.values()].map(group => {
                const placed = group.entries
                    .filter(entry => entry.dayClockStartText)
                    .sort((left, right) => left.timingSortKey.localeCompare(right.timingSortKey));
                const firstStartText = placed[0]?.dayClockStartText || '';
                const lastEndText = [...placed].reverse().find(entry => entry.dayClockEndText)?.dayClockEndText || '';
                const hasOpenInterval = placed.some(entry => entry.timingKind === 'open_interval');
                return {
                    roleLabel: group.roleLabel,
                    entryCount: group.entries.length,
                    statuses: [...group.statuses],
                    elapsedSeconds: group.elapsedSeconds,
                    elapsedText: formatElapsedSeconds(group.elapsedSeconds),
                    unplacedText: formatElapsedSeconds(group.unplacedSeconds),
                    firstStartText,
                    lastEndText,
                    rangeText: firstStartText
                        ? `${firstStartText}–${lastEndText || (hasOpenInterval ? 'in corso' : '—')}`
                        : 'Nessuna fascia collocata',
                    sources: [...group.sources],
                    activities: [...group.activityMap.values()].map(activity => ({
                        ...activity,
                        outputEvidence: [...activity.outputEvidence],
                        elapsedText: formatElapsedSeconds(activity.elapsedSeconds)
                    }))
                };
            }).sort((left, right) => left.roleLabel.localeCompare(right.roleLabel, 'it'));
        }

        function buildActualWorkLogPresentation(releasePlan, locale = 'it-IT', outputTimeZone = 'Europe/Rome') {
            const log = releasePlan?.actualWorkLog;
            if (!log) return null;
            const metrics = calculateActualWorkMetrics(releasePlan);
            const sourceById = new Map(log.sources.map(source => [source.id, source]));
            const outputEvidenceById = new Map(log.outputEvidence.map(item => [item.id, item]));
            const workPackageById = new Map(releasePlan.workPackages.map(workPackage => [workPackage.id, workPackage]));
            const entryById = new Map(log.entries.map(entry => [entry.id, entry]));
            const totals = items => items
                .filter(item => item.elapsedSeconds > 0)
                .sort((left, right) => right.elapsedSeconds - left.elapsedSeconds)
                .map(item => ({
                    ...item,
                    elapsedText: formatElapsedSeconds(item.elapsedSeconds),
                    entryCount: item.entryIds.length
                }));

            return {
                empty: log.entries.length === 0,
                emptyText: 'Nessuna attività attestata registrata.',
                coverageNote: log.coverageNote,
                entryRule: log.entryRule,
                semantics: [
                    { label: 'Effort agentico', text: log.semantics.agenticEffort },
                    { label: 'Lead time umano', text: log.semantics.humanLeadTime },
                    { label: 'Intervallo reale', text: log.semantics.observedClock }
                ],
                summary: {
                    taskElapsedText: formatElapsedSeconds(metrics.taskElapsedSeconds),
                    dailyUnionText: formatElapsedSeconds(metrics.dailyUnionElapsedSeconds),
                    unplacedText: formatElapsedSeconds(metrics.attestedUnplacedSeconds),
                    agentEffortText: metrics.agentEffortEquivalentMinutes === null
                        ? 'Non attestato'
                        : formatDuration(metrics.agentEffortEquivalentMinutes),
                    closedEntryCount: metrics.closedEntryCount,
                    openEntryCount: metrics.openEntryCount
                },
                days: metrics.daily.map(day => {
                    const entries = day.entries.map(entry => actualEntryViewModel(
                        entry,
                        sourceById,
                        outputEvidenceById,
                        workPackageById,
                        locale,
                        outputTimeZone,
                        day.date,
                        day.entryElapsedSeconds[entry.id] || 0
                    ));
                    return {
                        date: day.date,
                        dateText: formatDate(day.date, locale, { year: true }),
                        taskElapsedSeconds: day.taskElapsedSeconds,
                        dailyUnionElapsedSeconds: day.dailyUnionElapsedSeconds,
                        unplacedElapsedSeconds: day.unplacedElapsedSeconds,
                        taskElapsedText: formatElapsedSeconds(day.taskElapsedSeconds),
                        dailyUnionText: formatElapsedSeconds(day.dailyUnionElapsedSeconds),
                        unplacedText: formatElapsedSeconds(day.unplacedElapsedSeconds),
                        openEntryCount: day.openEntryCount,
                        entries,
                        roleGroups: groupActualEntriesByRole(entries)
                    };
                }),
                referenceTotals: totals(metrics.referenceTotals),
                workPackageTotals: totals(metrics.workPackageTotals).map(item => ({
                    ...item,
                    label: workPackageById.get(item.workPackageId)?.title || item.workPackageId
                })),
                sourceByEntry: new Map([...entryById].map(([entryId, entry]) => [
                    entryId,
                    sourceById.get(entry.timestampSourceId)
                ]))
            };
        }

        function referenceLabel(reference) {
            if (reference.kind === 'task') return `TASK ${reference.reference}`;
            const label = reference.kind === 'pr' ? 'PR' : 'Issue';
            const value = reference.reference.replace(/^(?:(?:issues?|pr)\s+)+/i, '');
            return `${label} ${value}`;
        }

        function githubReference(repository, kind, number) {
            if (!/^[a-z\d][a-z\d-]*\/[a-z\d][a-z\d_.-]*$/i.test(repository ?? '') ||
                !Number.isSafeInteger(number) || number <= 0) return null;
            return {
                label: `${kind === 'pr' ? 'PR' : 'Issue'} #${number}`,
                href: `https://github.com/${repository}/${kind === 'pr' ? 'pull' : 'issues'}/${number}`,
                repository, kind, number
            };
        }

        function referenceLinks(releasePlan, reference) {
            const repository = releasePlan?.sourceSnapshot?.repository;
            const value = reference.reference.replace(/^(?:(?:issues?|pr)\s+)+/i, '').trim();
            const external = /^learning-path-planner#([1-9]\d*)$/i.exec(value);
            if (external && reference.kind === 'pr' && /^cirocorvino\/BlazorProfAssistant$/i.test(repository ?? '')) {
                const link = githubReference('cirocorvino/learning-path-planner', 'pr', Number(external[1]));
                return link ? [{ ...link, label: `Planner ${link.label}` }] : [];
            }
            if (!/^#\d+(?:\s*\/\s*#\d+)*$/.test(value)) return [];
            return [...value.matchAll(/#(\d+)/g)]
                .map(match => githubReference(repository, reference.kind, Number(match[1]))).filter(Boolean);
        }

        function topicIssueLinks(releasePlan, topicId) {
            const numbers = releasePlan?.issueTrace?.topicIssues.find(row => row.topicId === topicId)?.issueNumbers ?? [];
            return numbers.map(number => githubReference(releasePlan.sourceSnapshot.repository, 'issue', number)).filter(Boolean);
        }

        function workPackageIssueLinks(releasePlan, workPackage) {
            const numbers = new Set(workPackage.issueRefs.flatMap(value => {
                const group = /^(#\d+(?:\/#\d+)*)$/.exec(value)?.[1]
                    || /\b(?:issues?|programma)\s+(#\d+(?:\s*\/\s*#\d+)*)/i.exec(value)?.[1];
                return group ? [...group.matchAll(/#(\d+)/g)].map(match => Number(match[1])) : [];
            }));
            return [...numbers].map(number => githubReference(releasePlan.sourceSnapshot.repository, 'issue', number)).filter(Boolean);
        }

        function uniqueText(values) {
            return [...new Set(values.filter(Boolean))];
        }

        const RECONCILIATION_KIND_LABELS = {
            planned: 'Attività prevista',
            anticipated: 'Attività futura anticipata',
            added: 'Attività aggiunta al piano',
            added_and_anticipated: 'Attività aggiunta e anticipo'
        };

        function buildReconciliationActivities(releasePlan, locale, weekStart, weekEnd) {
            const reconciliation = releasePlan?.scheduleReconciliation;
            if (!reconciliation) return [];
            const entryById = new Map(releasePlan.actualWorkLog.entries.map(entry => [entry.id, entry]));
            const overlapping = reconciliation.activities
                .filter(activity => activity.startDate <= weekEnd && activity.endDate >= weekStart);
            return overlapping.map(activity => {
                const entries = activity.entryIds.map(entryId => entryById.get(entryId)).filter(Boolean);
                const metrics = calculateActualEntriesMetrics(entries);
                const evidence = summarizeReconciliationEvidence(releasePlan, activity);
                const plannedSeconds = activity.baselinePlannedMinutes === null
                    ? null
                    : activity.baselinePlannedMinutes * 60;
                const varianceSeconds = plannedSeconds === null
                    ? null
                    : plannedSeconds - metrics.taskElapsedSeconds;
                let comparisonText = 'Non era presente come blocco autonomo nella baseline.';
                if (plannedSeconds !== null) {
                    comparisonText = varianceSeconds >= 0
                        ? `Stima del blocco ${formatDuration(activity.baselinePlannedMinutes)} · task attestati ${formatElapsedSeconds(metrics.taskElapsedSeconds)} · margine osservato ${formatElapsedSeconds(varianceSeconds)}`
                        : `Stima del blocco ${formatDuration(activity.baselinePlannedMinutes)} · task attestati ${formatElapsedSeconds(metrics.taskElapsedSeconds)} · scostamento oltre stima ${formatElapsedSeconds(Math.abs(varianceSeconds))}`;
                }
                return {
                    ...activity,
                    evidenceVerified: evidence.verified,
                    evidenceLabel: evidence.label,
                    verificationEvidence: evidence.evidence,
                    kindLabel: RECONCILIATION_KIND_LABELS[activity.kind] || activity.kind,
                    taskElapsedSeconds: metrics.taskElapsedSeconds,
                    taskElapsedText: formatElapsedSeconds(metrics.taskElapsedSeconds),
                    dailyUnionElapsedSeconds: metrics.dailyUnionElapsedSeconds,
                    dailyUnionText: formatElapsedSeconds(metrics.dailyUnionElapsedSeconds),
                    openEntryCount: metrics.openEntryCount,
                    entryCount: metrics.entryCount,
                    comparisonText,
                    periodText: `${formatDate(activity.startDate, locale, { year: true })} — ${formatDate(activity.endDate, locale, { year: true })}`
                };
            });
        }

        function groupWeeklyEntries(entries, activityByEntryId, releasePlan) {
            const groups = new Map();
            const repository = releasePlan.sourceSnapshot?.repository;
            const relations = new Map(releasePlan.issueTrace?.pullRequests.map(row => [row.number, row]) ?? []);
            const wpTitles = new Map(releasePlan.workPackages.map(wp => [wp.id, wp.title]));
            entries.forEach(entry => {
                const activity = activityByEntryId.get(entry.id) || null;
                const deliveryReferences = entry.references.filter(reference => ['issue', 'pr'].includes(reference.kind));
                const referenceKey = deliveryReferences.length
                    ? deliveryReferences.map(reference => `${reference.kind}:${reference.reference}`).sort().join('|')
                    : `task:${entry.roleTask}`;
                const key = `${activity?.id || 'unclassified'}|${referenceKey}`;
                if (!groups.has(key)) {
                    const references = deliveryReferences.map(reference => ({ reference, links: referenceLinks(releasePlan, reference) }));
                    const links = [...new Map(references.flatMap(item => item.links).map(link => [link.href, link])).values()];
                    const relatedPullRequests = links.flatMap(link => {
                        if (link.kind !== 'pr' || link.repository !== repository) return [];
                        const row = relations.get(link.number);
                        return row ? [{
                            link,
                            issues: row.issueNumbers.map(number => githubReference(repository, 'issue', number)).filter(Boolean),
                            workPackages: row.workPackageIds.map(id => wpTitles.get(id)).filter(Boolean)
                        }] : [];
                    });
                    groups.set(key, {
                        key,
                        activityId: activity?.id || '',
                        activityTitle: activity?.title || entry.topicLabel,
                        activityKindLabel: activity?.kindLabel || 'Attività attestata',
                        activityColor: activity?.color || '#64748b',
                        referenceText: deliveryReferences.length
                            ? deliveryReferences.map(referenceLabel).join(' · ')
                            : entry.roleTask,
                        links,
                        unlinkedReferences: references.filter(item => !item.links.length).map(item => referenceLabel(item.reference)),
                        relatedPullRequests,
                        topics: [],
                        descriptions: [],
                        roles: [],
                        workPackages: [],
                        workPackageIds: new Set(),
                        elapsedSeconds: 0,
                        openEntryCount: 0,
                        intervals: [],
                        firstTimingKey: entry.timingSortKey
                    });
                }
                const group = groups.get(key);
                group.topics.push(entry.topicLabel);
                group.descriptions.push(entry.description);
                group.roles.push(entry.roleTask);
                group.workPackages.push(entry.workPackagesText);
                entry.workPackageIds?.forEach(id => group.workPackageIds.add(id));
                group.elapsedSeconds += entry.dayElapsedSeconds;
                if (entry.timingKind === 'open_interval') group.openEntryCount += 1;
                group.intervals.push({
                    id: entry.id,
                    roleTask: entry.roleTask,
                    timingText: entry.dayTimingText,
                    description: entry.description,
                    status: entry.status
                });
            });

            return [...groups.values()].map(group => ({
                ...group,
                topicText: uniqueText(group.topics).join(' · '),
                descriptionText: uniqueText(group.descriptions).join(' '),
                rolesText: uniqueText(group.roles).join(' · '),
                workPackagesText: uniqueText(group.workPackages).join(' · '),
                workPackageIds: [...group.workPackageIds],
                elapsedText: formatElapsedSeconds(group.elapsedSeconds)
            })).sort((left, right) => left.firstTimingKey.localeCompare(right.firstTimingKey));
        }

        function attestedDaySpan(entries) {
            const closed = entries.filter(entry => entry.timingKind === 'clock_interval');
            const first = bounds => bounds.reduce((result, value) => !result || value < result ? value : result, '');
            if (closed.length) {
                const start = first(closed.map(entry => entry.dayClockStartText));
                const end = closed.reduce((result, entry) => entry.dayClockEndText > result ? entry.dayClockEndText : result, '');
                return `Fascia attestata ${start}–${end}`;
            }
            const open = first(entries.filter(entry => entry.timingKind === 'open_interval').map(entry => entry.dayClockStartText));
            return open ? `Avvio attestato ${open} · in corso` : 'Fascia non attestata';
        }

        function buildWeeklyActualWorkPresentation(
            releasePlan,
            weekStart,
            weekEnd,
            locale = 'it-IT',
            outputTimeZone = 'Europe/Rome',
            actual = buildActualWorkLogPresentation(releasePlan, locale, outputTimeZone)
        ) {
            if (!actual) return null;

            const reconciliationActivities = buildReconciliationActivities(releasePlan, locale, weekStart, weekEnd);
            const activityByEntryId = new Map();
            reconciliationActivities.forEach(activity => {
                activity.entryIds.forEach(entryId => activityByEntryId.set(entryId, activity));
            });

            const days = actual.days
                .filter(day => day.date >= weekStart && day.date <= weekEnd)
                .map(day => ({
                    ...day,
                    dayName: formatDayName(parseIsoDate(day.date), locale),
                    clockSpan: attestedDaySpan(day.entries),
                    groups: groupWeeklyEntries(day.entries, activityByEntryId, releasePlan)
                }));
            const taskElapsedSeconds = days.reduce(
                (total, day) => total + day.entries.reduce((dayTotal, entry) => dayTotal + entry.dayElapsedSeconds, 0),
                0
            );
            const dailyUnionElapsedSeconds = days.reduce(
                (total, day) => total + day.dailyUnionElapsedSeconds,
                0
            );
            const unplacedElapsedSeconds = days.reduce(
                (total, day) => total + day.unplacedElapsedSeconds,
                0
            );
            const openEntryCount = days.reduce((total, day) => total + day.openEntryCount, 0);
            const placedTaskElapsedSeconds = Math.max(0, taskElapsedSeconds - unplacedElapsedSeconds);
            const parallelismFactor = dailyUnionElapsedSeconds > 0
                ? placedTaskElapsedSeconds / dailyUnionElapsedSeconds
                : null;
            const calendarOverlapSeconds = Math.max(0, placedTaskElapsedSeconds - dailyUnionElapsedSeconds);

            return {
                empty: days.length === 0,
                displayMode: days.length === 0 ? 'forecast' : 'actual',
                emptyText: 'Nessuna attività attestata in questa settimana. Le attività future restano nel forecast macro e non diventano appuntamenti inventati.',
                coverageText: 'Le attività svolte sono ricondotte al piano: previste, anticipate oppure aggiunte. Gli orari provengono dagli intervalli attestati; le sovrapposizioni parallele sono contate una sola volta nel tempo coperto.',
                activities: reconciliationActivities,
                summary: {
                    dailyUnionText: formatElapsedSeconds(dailyUnionElapsedSeconds),
                    taskElapsedText: formatElapsedSeconds(taskElapsedSeconds),
                    unplacedText: formatElapsedSeconds(unplacedElapsedSeconds),
                    parallelismText: parallelismFactor === null
                        ? 'Non calcolabile'
                        : `${new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(parallelismFactor)}×`,
                    calendarOverlapText: formatElapsedSeconds(calendarOverlapSeconds),
                    openEntryCount
                },
                days,
                replanning: {
                    label: 'Effetto sul piano',
                    text: releasePlan.scheduleReconciliation?.forecastRule
                        || 'Il lavoro previsto riduce il relativo residuo; quello anticipato viene tolto dalla sua collocazione futura; quello aggiunto consuma calendario e sposta le attività successive. Le percentuali funzionali cambiano soltanto per risultati verificati.'
                }
            };
        }

        function buildAllocationClassNames(releasePlan) {
            if (!releasePlan) {
                return {
                    listClassName: 'allocation-list',
                    itemClassName: 'allocation-pill'
                };
            }

            return {
                listClassName: 'allocation-list allocation-list--release',
                itemClassName: 'allocation-pill allocation-pill--release'
            };
        }

        function buildAllocationReleasePresentation(releasePlan, allocation, locale = 'it-IT') {
            const duration = formatDuration(allocation.minutes);
            if (!releasePlan) {
                return {
                    mode: 'legacy',
                    text: `${allocation.title} · ${duration}`
                };
            }

            const workPackages = releaseWorkPackagesForTopic(releasePlan, allocation.topicId);
            const contributors = workPackages.map(workPackage => contributorViewModel(workPackage, locale));
            let snapshotSummary;
            if (contributors.length === 1) {
                snapshotSummary = `${contributors[0].title} · ${contributors[0].completionPercent}% · snapshot ${contributors[0].snapshotDate}`;
            } else if (contributors.length > 1) {
                const completionValues = contributors.map(item => item.completionPercent);
                snapshotSummary = `${contributors.length} WP · intervallo ${Math.min(...completionValues)}-${Math.max(...completionValues)}%`;
            } else {
                snapshotSummary = 'Nessun WP collegato';
            }

            return {
                mode: 'release',
                title: allocation.title,
                plannedHoursText: `Ore pianificate: ${duration}`,
                snapshotSummaryText: `Stato WP oggi: ${snapshotSummary}`,
                contributors,
                emptyContributorsText: 'Questa attività non contribuisce a uno snapshot funzionale.',
                snapshotRule: releasePlan.metricSemantics?.scheduleSnapshot.rule
                    || 'Lo stato WP è uno snapshot corrente: non misura il progresso della settimana e non cresce automaticamente nelle settimane future.'
            };
        }

        function buildModuleWorkPackagePresentation(releasePlan, module, locale = 'it-IT') {
            if (!releasePlan) return null;
            const snapshot = summarizeModuleWorkPackageSnapshot(
                releasePlan.workPackages,
                module.topics.map(topic => topic.id)
            );
            if (snapshot.workPackages.length === 0) return null;

            return {
                averageCompletionPercent: snapshot.averageCompletionPercent,
                summaryText: `Stato medio dei WP collegati: ${snapshot.averageCompletionPercent}%`,
                explanationText: `${releasePlan.metricSemantics?.moduleAggregation.formula || 'Media aritmetica dei WP distinti collegati ai topic.'} ${releasePlan.metricSemantics?.moduleAggregation.interpretation || 'Non è avanzamento del modulo né forecast temporale.'}`,
                contributors: snapshot.workPackages.map(workPackage => contributorViewModel(workPackage, locale))
            };
        }

        return { buildActualWorkLogPresentation, buildAllocationClassNames, buildAllocationReleasePresentation, buildModuleWorkPackagePresentation, buildReleaseComparisonPresentation, buildWorkPackageComparisonPresentation, buildWeeklyActualWorkPresentation, formatElapsedSeconds, releaseComparisonChange, releaseComparisonSection, topicIssueLinks, workPackageIssueLinks };
    })();

    const configurationApi = (() => {
        const DATABASE_CONFIGURATION_KIND = 'learning-planner-db-configuration';
        const DATABASE_CONFIGURATION_VERSION = 1;
        const DATABASE_CONFIGURATION_FILE = 'db-configuration.json';
        const DATABASE_CONFIGURATION_URL = `data/user/${DATABASE_CONFIGURATION_FILE}`;
        const DEFAULT_DATABASE_PATH = 'data/user/organizer-data.json';

        function configurationError(message) {
            return new Error(`Configurazione database non valida: ${message}`);
        }

        function normalizeDatabasePath(value) {
            const path = String(value || '')
                .trim()
                .replace(/\\/g, '/')
                .replace(/^\.\//, '');

            if (!path) throw configurationError('il percorso del file è obbligatorio');
            if (path.startsWith('/') || /^[a-z][a-z0-9+.-]*:/i.test(path)) {
                throw configurationError('il percorso deve essere relativo alla root del progetto');
            }

            const segments = path.split('/');
            if (segments.some(segment => !segment || segment === '.' || segment === '..')) {
                throw configurationError('il percorso contiene segmenti non consentiti');
            }
            if (segments.some(segment => /[<>:"|?*#\u0000-\u001f]/.test(segment))) {
                throw configurationError('il percorso contiene caratteri non consentiti');
            }

            const fileName = segments.at(-1);
            if (!fileName.toLowerCase().endsWith('.json')) {
                throw configurationError('il file deve avere estensione .json');
            }
            if (fileName.toLowerCase() === DATABASE_CONFIGURATION_FILE) {
                throw configurationError(`${DATABASE_CONFIGURATION_FILE} è riservato alla configurazione`);
            }
            return segments.join('/');
        }

        function emptyDatabaseConfiguration() {
            return {
                kind: DATABASE_CONFIGURATION_KIND,
                schemaVersion: DATABASE_CONFIGURATION_VERSION
            };
        }

        function createDatabaseConfiguration(databasePath) {
            const configuration = emptyDatabaseConfiguration();
            if (!String(databasePath || '').trim()) return configuration;
            configuration.defaultDatabase = normalizeDatabasePath(databasePath);
            return configuration;
        }

        function normalizeDatabaseConfiguration(input) {
            if (!input || typeof input !== 'object' || Array.isArray(input)) {
                throw configurationError('il contenuto deve essere un oggetto JSON');
            }
            if (input.kind !== DATABASE_CONFIGURATION_KIND) {
                throw configurationError(`kind deve essere ${DATABASE_CONFIGURATION_KIND}`);
            }
            if (input.schemaVersion !== DATABASE_CONFIGURATION_VERSION) {
                throw configurationError(`schemaVersion deve essere ${DATABASE_CONFIGURATION_VERSION}`);
            }
            if (input.defaultDatabase === undefined || input.defaultDatabase === null || input.defaultDatabase === '') {
                return emptyDatabaseConfiguration();
            }
            if (typeof input.defaultDatabase !== 'string') {
                throw configurationError('defaultDatabase deve essere un percorso testuale');
            }
            return createDatabaseConfiguration(input.defaultDatabase);
        }

        function databaseUrlFromConfiguration(configuration) {
            const normalized = normalizeDatabaseConfiguration(configuration);
            if (!normalized.defaultDatabase) return null;
            return normalized.defaultDatabase
                .split('/')
                .map(segment => encodeURIComponent(segment))
                .join('/');
        }

        function databaseFileNameFromPath(databasePath) {
            return normalizeDatabasePath(databasePath).split('/').at(-1);
        }

        return { DATABASE_CONFIGURATION_KIND, DATABASE_CONFIGURATION_VERSION, DATABASE_CONFIGURATION_FILE, DATABASE_CONFIGURATION_URL, DEFAULT_DATABASE_PATH, normalizeDatabasePath, emptyDatabaseConfiguration, createDatabaseConfiguration, normalizeDatabaseConfiguration, databaseUrlFromConfiguration, databaseFileNameFromPath };
    })();

    const localDatabaseApi = (() => {
        const LOCAL_DATABASE_NAME = 'learning-path-planner';
        const LOCAL_DATABASE_VERSION = 1;
        const LOCAL_DATABASE_STORE = 'application-state';
        const LOCAL_DATABASE_KEY = 'active-database';
        const LOCAL_DATABASE_KIND = 'learning-planner-local-state';
        const LOCAL_DATABASE_SCHEMA_VERSION = 1;

        function storageError(message, cause) {
            return new Error(`Archivio locale non disponibile: ${message}`, { cause });
        }

        function requestResult(request) {
            return new Promise((resolve, reject) => {
                request.onsuccess = () => resolve(request.result);
                request.onerror = () => reject(request.error || storageError('operazione IndexedDB non riuscita'));
            });
        }

        function transactionCompleted(transaction) {
            return new Promise((resolve, reject) => {
                transaction.oncomplete = () => resolve();
                transaction.onabort = () => reject(transaction.error || storageError('transazione IndexedDB annullata'));
                transaction.onerror = () => reject(transaction.error || storageError('transazione IndexedDB non riuscita'));
            });
        }

        function isDirectFileMode() {
            return globalThis.location?.protocol === 'file:';
        }

        function createLocalDatabaseRecord({
            database,
            fileName,
            dirty,
            activeDatabasePath,
            databaseConfiguration
        }) {
            return {
                kind: LOCAL_DATABASE_KIND,
                schemaVersion: LOCAL_DATABASE_SCHEMA_VERSION,
                database,
                fileName,
                dirty: Boolean(dirty),
                activeDatabasePath,
                databaseConfiguration,
                savedAt: new Date().toISOString()
            };
        }

        function normalizeLocalDatabaseRecord(input) {
            if (input === undefined || input === null) return null;
            if (!input || typeof input !== 'object' || Array.isArray(input)) {
                throw storageError('il contenuto salvato non è un oggetto valido');
            }
            if (input.kind !== LOCAL_DATABASE_KIND || input.schemaVersion !== LOCAL_DATABASE_SCHEMA_VERSION) {
                throw storageError('formato della copia locale non supportato');
            }
            if (!input.database || typeof input.database !== 'object' || Array.isArray(input.database)) {
                throw storageError('database salvato mancante o non valido');
            }

            return {
                ...input,
                fileName: String(input.fileName || 'organizer-data.json'),
                dirty: Boolean(input.dirty)
            };
        }

        class IndexedDbDatabaseCache {
            #indexedDb;

            constructor(indexedDb = globalThis.indexedDB) {
                this.#indexedDb = indexedDb;
            }

            async #open() {
                if (!this.#indexedDb?.open) {
                    throw storageError('IndexedDB non è supportato o è stato disabilitato');
                }

                return new Promise((resolve, reject) => {
                    let request;
                    try {
                        request = this.#indexedDb.open(LOCAL_DATABASE_NAME, LOCAL_DATABASE_VERSION);
                    } catch (error) {
                        reject(storageError(error.message, error));
                        return;
                    }

                    request.onupgradeneeded = () => {
                        const database = request.result;
                        if (!database.objectStoreNames.contains(LOCAL_DATABASE_STORE)) {
                            database.createObjectStore(LOCAL_DATABASE_STORE);
                        }
                    };
                    request.onsuccess = () => resolve(request.result);
                    request.onerror = () => reject(storageError(request.error?.message || 'apertura non riuscita', request.error));
                    request.onblocked = () => reject(storageError('aggiornamento bloccato da un’altra scheda aperta'));
                });
            }

            async load() {
                const database = await this.#open();
                try {
                    const transaction = database.transaction(LOCAL_DATABASE_STORE, 'readonly');
                    return await requestResult(transaction.objectStore(LOCAL_DATABASE_STORE).get(LOCAL_DATABASE_KEY));
                } finally {
                    database.close();
                }
            }

            async save(record) {
                const database = await this.#open();
                try {
                    const transaction = database.transaction(LOCAL_DATABASE_STORE, 'readwrite');
                    transaction.objectStore(LOCAL_DATABASE_STORE).put(record, LOCAL_DATABASE_KEY);
                    await transactionCompleted(transaction);
                } finally {
                    database.close();
                }
            }

            async clear() {
                const database = await this.#open();
                try {
                    const transaction = database.transaction(LOCAL_DATABASE_STORE, 'readwrite');
                    transaction.objectStore(LOCAL_DATABASE_STORE).delete(LOCAL_DATABASE_KEY);
                    await transactionCompleted(transaction);
                } finally {
                    database.close();
                }
            }
        }

        return { LOCAL_DATABASE_NAME, LOCAL_DATABASE_VERSION, LOCAL_DATABASE_STORE, LOCAL_DATABASE_KEY, LOCAL_DATABASE_KIND, LOCAL_DATABASE_SCHEMA_VERSION, isDirectFileMode, createLocalDatabaseRecord, normalizeLocalDatabaseRecord, IndexedDbDatabaseCache };
    })();

    const storeApi = (() => {
        const { createEmptyDatabase, normalizeDatabase, replacePlan, snapshotDatabase, updateDatabase } = modelApi;
        const { DATABASE_CONFIGURATION_FILE, DATABASE_CONFIGURATION_URL, DEFAULT_DATABASE_PATH, createDatabaseConfiguration, databaseFileNameFromPath, databaseUrlFromConfiguration, emptyDatabaseConfiguration, normalizeDatabaseConfiguration } = configurationApi;
        const { IndexedDbDatabaseCache, createLocalDatabaseRecord, isDirectFileMode, normalizeLocalDatabaseRecord } = localDatabaseApi;

        const USER_DATABASE_URL = DEFAULT_DATABASE_PATH;
        const EXAMPLE_DATABASE_URL = 'data/examples/organizer-example.json';
        const CONFIGURATION_WARNING_PREFIX = 'Configurazione database:';
        const LOCAL_DATABASE_WARNING_PREFIX = 'Archivio locale:';

        function clone(value) {
            return JSON.parse(JSON.stringify(value));
        }

        function safeFileName(value, fallback = 'learning-planner.json') {
            const name = String(value || '')
                .normalize('NFKD')
                .replace(/[\u0300-\u036f]/g, '')
                .replace(/[^a-zA-Z0-9._-]+/g, '-')
                .replace(/^-+|-+$/g, '')
                .toLowerCase();
            return name ? `${name.replace(/\.json$/i, '')}.json` : fallback;
        }

        function downloadJson(database, fileName) {
            const blob = new Blob([JSON.stringify(database, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const anchor = document.createElement('a');
            anchor.href = url;
            anchor.download = fileName;
            anchor.click();
            URL.revokeObjectURL(url);
        }

        async function readJsonFile(file) {
            const text = await file.text();
            try {
                return JSON.parse(text);
            } catch (error) {
                throw new Error(`JSON non valido in ${file.name}: ${error.message}`);
            }
        }

        async function fetchJson(url) {
            if (globalThis.location?.protocol === 'file:') {
                const error = new Error('lettura automatica non consentita in modalità file locale');
                error.status = 404;
                throw error;
            }

            const response = await fetch(url, { cache: 'no-store' });
            if (!response.ok) {
                const error = new Error(`HTTP ${response.status}`);
                error.status = response.status;
                throw error;
            }

            try {
                return await response.json();
            } catch (error) {
                throw new Error(`JSON non valido in ${url}: ${error.message}`);
            }
        }

        class PlannerStore {
            #database = null;
            #dirty = false;
            #fileName = 'learning-planner.json';
            #isDemo = false;
            #hasActiveDatabase = false;
            #databaseConfiguration = emptyDatabaseConfiguration();
            #activeDatabasePath = USER_DATABASE_URL;
            #listeners = new Set();
            #status = { message: 'Inizializzazione…', level: 'info' };
            #warnings = [];
            #localDatabaseCache;
            #localPersistenceQueue = Promise.resolve();

            constructor({ localDatabaseCache } = {}) {
                this.#localDatabaseCache = localDatabaseCache || new IndexedDbDatabaseCache();
            }

            get database() {
                return this.#database ? clone(this.#database) : null;
            }

            get dirty() {
                return this.#dirty;
            }

            get fileName() {
                return this.#fileName;
            }

            get isDemo() {
                return this.#isDemo;
            }

            get hasActiveDatabase() {
                return this.#hasActiveDatabase;
            }

            get databaseConfiguration() {
                return clone(this.#databaseConfiguration);
            }

            get usesLocalDatabase() {
                return isDirectFileMode();
            }

            get status() {
                return { ...this.#status, dirty: this.#dirty, warnings: [...this.#warnings] };
            }

            subscribe(listener) {
                this.#listeners.add(listener);
                return () => this.#listeners.delete(listener);
            }

            #emit() {
                const snapshot = {
                    database: this.database,
                    dirty: this.#dirty,
                    fileName: this.#fileName,
                    isDemo: this.#isDemo,
                    hasActiveDatabase: this.#hasActiveDatabase,
                    databaseConfiguration: this.databaseConfiguration,
                    status: this.status
                };
                this.#listeners.forEach(listener => listener(snapshot));
            }

            #setStatus(message, level = 'info') {
                this.#status = { message, level };
            }

            #removeLocalDatabaseWarnings() {
                this.#warnings = this.#warnings.filter(warning => !warning.startsWith(LOCAL_DATABASE_WARNING_PREFIX));
            }

            #handleLocalDatabaseError(error) {
                this.#removeLocalDatabaseWarnings();
                this.#warnings.push(`${LOCAL_DATABASE_WARNING_PREFIX} ${error.message || String(error)}`);
                this.#setStatus('Copia locale non aggiornata; esporta un JSON per non perdere le modifiche', 'warning');
                this.#emit();
            }

            #localDatabaseRecord() {
                return createLocalDatabaseRecord({
                    database: this.#database,
                    fileName: this.#fileName,
                    dirty: this.#dirty,
                    activeDatabasePath: this.#activeDatabasePath,
                    databaseConfiguration: this.#databaseConfiguration
                });
            }

            #queueLocalPersistence() {
                if (!this.usesLocalDatabase || !this.#database) return Promise.resolve();
                const record = this.#localDatabaseRecord();
                this.#localPersistenceQueue = this.#localPersistenceQueue
                    .catch(() => undefined)
                    .then(() => this.#localDatabaseCache.save(record))
                    .then(() => {
                        const hadWarnings = this.#warnings.some(warning => warning.startsWith(LOCAL_DATABASE_WARNING_PREFIX));
                        this.#removeLocalDatabaseWarnings();
                        if (hadWarnings) this.#emit();
                    })
                    .catch(error => this.#handleLocalDatabaseError(error));
                return this.#localPersistenceQueue;
            }

            async flushLocalPersistence() {
                await this.#localPersistenceQueue;
            }

            #useEmptyLocalDatabase(extraWarnings = []) {
                this.#database = createEmptyDatabase();
                this.#dirty = false;
                this.#fileName = 'organizer-data.json';
                this.#isDemo = false;
                this.#hasActiveDatabase = false;
                this.#databaseConfiguration = emptyDatabaseConfiguration();
                this.#activeDatabasePath = USER_DATABASE_URL;
                this.#warnings = [...extraWarnings];
                this.#setStatus('Nessun database locale: apri un JSON oppure configura il planner vuoto', extraWarnings.length ? 'warning' : 'info');
                this.#emit();
            }

            async #initializeLocalDatabase() {
                try {
                    const record = normalizeLocalDatabaseRecord(await this.#localDatabaseCache.load());
                    if (!record) {
                        this.#useEmptyLocalDatabase();
                        return;
                    }

                    const startupWarnings = [];
                    let databaseConfiguration = emptyDatabaseConfiguration();
                    try {
                        databaseConfiguration = normalizeDatabaseConfiguration(
                            record.databaseConfiguration || emptyDatabaseConfiguration()
                        );
                    } catch (error) {
                        startupWarnings.push(`${LOCAL_DATABASE_WARNING_PREFIX} configurazione ignorata (${error.message})`);
                    }

                    const activeDatabasePath = databaseConfiguration.defaultDatabase || USER_DATABASE_URL;
                    const result = this.#apply(record.database, {
                        fileName: record.fileName,
                        dirty: record.dirty,
                        message: 'Database locale ripristinato da IndexedDB',
                        level: startupWarnings.length ? 'warning' : (record.dirty ? 'warning' : 'success'),
                        isDemo: false,
                        extraWarnings: startupWarnings,
                        activeDatabasePath,
                        databaseConfiguration
                    });
                    if (result.migrated) await this.#queueLocalPersistence();
                } catch (error) {
                    this.#useEmptyLocalDatabase([`${LOCAL_DATABASE_WARNING_PREFIX} ${error.message || String(error)}`]);
                }
            }

            #apply(input, {
                fileName,
                dirty = false,
                message,
                level,
                isDemo = false,
                extraWarnings = [],
                activeDatabasePath,
                databaseConfiguration
            } = {}) {
                const result = normalizeDatabase(input);
                this.#database = result.database;
                this.#hasActiveDatabase = true;
                this.#warnings = [...(result.warnings || []), ...extraWarnings];
                this.#fileName = fileName || safeFileName(result.database.metadata.name);
                this.#isDemo = isDemo;
                this.#dirty = dirty || result.migrated;
                if (activeDatabasePath) this.#activeDatabasePath = activeDatabasePath;
                if (databaseConfiguration) this.#databaseConfiguration = databaseConfiguration;
                this.#setStatus(
                    message || (result.migrated
                        ? 'Database v1 migrato: salva una copia nel formato v2'
                        : `Aperto ${this.#fileName}`),
                    level || (this.#dirty || this.#warnings.length ? 'warning' : 'success')
                );
                this.#emit();
                return result;
            }

            async initialize() {
                if (this.usesLocalDatabase) {
                    await this.#initializeLocalDatabase();
                    return;
                }

                const startupWarnings = [];
                let configurationPayload = null;

                try {
                    configurationPayload = await fetchJson(DATABASE_CONFIGURATION_URL);
                } catch (error) {
                    this.#databaseConfiguration = emptyDatabaseConfiguration();
                    if (error.status !== 404) {
                        startupWarnings.push(
                            `${CONFIGURATION_WARNING_PREFIX} ${DATABASE_CONFIGURATION_URL} non utilizzabile (${error.message}); caricato il fallback successivo.`
                        );
                    }
                }

                if (configurationPayload) {
                    try {
                        this.#databaseConfiguration = normalizeDatabaseConfiguration(configurationPayload);
                    } catch (error) {
                        this.#databaseConfiguration = emptyDatabaseConfiguration();
                        startupWarnings.push(
                            `${CONFIGURATION_WARNING_PREFIX} ${error.message}; caricato il fallback successivo.`
                        );
                    }
                }

                const configuredDatabaseUrl = databaseUrlFromConfiguration(this.#databaseConfiguration);
                if (configuredDatabaseUrl) {
                    try {
                        const payload = await fetchJson(configuredDatabaseUrl);
                        this.#apply(payload, {
                            fileName: databaseFileNameFromPath(this.#databaseConfiguration.defaultDatabase),
                            message: `Database predefinito caricato: ${configuredDatabaseUrl}`,
                            extraWarnings: startupWarnings,
                            activeDatabasePath: this.#databaseConfiguration.defaultDatabase
                        });
                        return;
                    } catch (error) {
                        startupWarnings.push(
                            `${CONFIGURATION_WARNING_PREFIX} impossibile caricare ${configuredDatabaseUrl} (${error.message}); caricato il fallback successivo.`
                        );
                    }
                }

                await this.#loadFallbackDatabase(startupWarnings);
            }

            async #loadFallbackDatabase(startupWarnings) {
                let userDatabaseError;

                try {
                    const payload = await fetchJson(USER_DATABASE_URL);
                    this.#apply(payload, {
                        fileName: 'organizer-data.json',
                        extraWarnings: startupWarnings,
                        activeDatabasePath: USER_DATABASE_URL
                    });
                    return;
                } catch (error) {
                    userDatabaseError = error;
                }

                try {
                    const payload = await fetchJson(EXAMPLE_DATABASE_URL);
                    this.#apply(payload, {
                        fileName: 'learning-planner-example.json',
                        message: 'Nessun database utente: esempio generico caricato',
                        level: startupWarnings.length === 0 ? 'success' : 'warning',
                        isDemo: true,
                        extraWarnings: startupWarnings,
                        activeDatabasePath: USER_DATABASE_URL
                    });
                } catch (exampleError) {
                    this.#database = createEmptyDatabase();
                    this.#hasActiveDatabase = true;
                    this.#dirty = true;
                    this.#fileName = 'learning-planner.json';
                    this.#isDemo = false;
                    this.#activeDatabasePath = USER_DATABASE_URL;
                    this.#warnings = [
                        ...startupWarnings,
                        `Database fallback non disponibili: ${userDatabaseError.message}; ${exampleError.message}`
                    ];
                    this.#setStatus(
                        `Database utente ed esempio non disponibili: ${exampleError.message}`,
                        'warning'
                    );
                    this.#emit();
                }
            }

            #removeConfigurationWarnings() {
                this.#warnings = this.#warnings.filter(warning => !warning.startsWith(CONFIGURATION_WARNING_PREFIX));
            }

            setDefaultDatabaseConfiguration(databasePath) {
                const configuration = createDatabaseConfiguration(databasePath);
                this.#databaseConfiguration = configuration;
                this.#activeDatabasePath = configuration.defaultDatabase || USER_DATABASE_URL;
                this.#dirty = true;
                this.#removeConfigurationWarnings();
                this.#setStatus(
                    configuration.defaultDatabase
                        ? `Percorso database aggiornato: premi Salva per scaricare ${DATABASE_CONFIGURATION_FILE}`
                        : `Database convenzionale ripristinato: al salvataggio verrà scaricato organizer-data.json`,
                    'warning'
                );
                this.#emit();
                void this.#queueLocalPersistence();
            }

            useConventionalDatabaseFallback(reason) {
                const message = reason?.message || String(reason || 'percorso non valido');
                this.#databaseConfiguration = emptyDatabaseConfiguration();
                this.#activeDatabasePath = USER_DATABASE_URL;
                this.#dirty = true;
                this.#removeConfigurationWarnings();
                this.#warnings.push(
                    `${CONFIGURATION_WARNING_PREFIX} ${message}; verrà usato ${USER_DATABASE_URL}.`
                );
                this.#setStatus(
                    'Impostazioni applicate; percorso database non valido, fallback convenzionale attivo',
                    'warning'
                );
                this.#emit();
                void this.#queueLocalPersistence();
            }

            createNew() {
                this.#database = createEmptyDatabase();
                this.#hasActiveDatabase = true;
                this.#dirty = true;
                this.#fileName = 'organizer-data.json';
                this.#isDemo = false;
                this.#databaseConfiguration = emptyDatabaseConfiguration();
                this.#activeDatabasePath = USER_DATABASE_URL;
                this.#warnings = [];
                this.#setStatus(
                    this.usesLocalDatabase
                        ? 'Nuovo database conservato localmente; premi Salva per esportare il JSON'
                        : 'Nuovo database non ancora salvato',
                    'warning'
                );
                this.#emit();
                void this.#queueLocalPersistence();
            }

            openDatabase(fileInput) {
                fileInput.click();
            }

            async loadDatabaseFile(file) {
                const payload = await readJsonFile(file);
                const activeDatabasePath = file.name.toLowerCase() === 'organizer-data.json'
                    ? USER_DATABASE_URL
                    : `data/user/${file.name}`;
                const databaseConfiguration = activeDatabasePath === USER_DATABASE_URL
                    ? emptyDatabaseConfiguration()
                    : createDatabaseConfiguration(activeDatabasePath);
                this.#apply(payload, {
                    fileName: file.name,
                    message: this.usesLocalDatabase
                        ? `Aperto ${file.name} e impostato come database locale`
                        : undefined,
                    activeDatabasePath,
                    databaseConfiguration
                });
                await this.#queueLocalPersistence();
            }

            update(updater, message = 'Modifiche non salvate') {
                this.#database = updateDatabase(this.#database, updater);
                this.#hasActiveDatabase = true;
                this.#dirty = true;
                this.#warnings = this.#warnings.filter(warning =>
                    warning.startsWith(CONFIGURATION_WARNING_PREFIX)
                    || warning.startsWith(LOCAL_DATABASE_WARNING_PREFIX)
                );
                this.#setStatus(
                    this.usesLocalDatabase ? `${message}; copia locale aggiornata automaticamente` : message,
                    'warning'
                );
                this.#emit();
                void this.#queueLocalPersistence();
            }

            async importPlanFile(file) {
                const payload = await readJsonFile(file);
                this.#database = replacePlan(this.#database, payload);
                this.#hasActiveDatabase = true;
                this.#dirty = true;
                this.#warnings = this.#warnings.filter(warning =>
                    warning.startsWith(CONFIGURATION_WARNING_PREFIX)
                    || warning.startsWith(LOCAL_DATABASE_WARNING_PREFIX)
                );
                this.#setStatus(
                    this.usesLocalDatabase
                        ? `Programma importato da ${file.name} e salvato nella copia locale`
                        : `Programma importato da ${file.name}: salva il database`,
                    'warning'
                );
                this.#emit();
                await this.#queueLocalPersistence();
            }

            async save() {
                const snapshot = snapshotDatabase(this.#database);
                const targetPath = this.#activeDatabasePath || USER_DATABASE_URL;
                const targetName = databaseFileNameFromPath(targetPath);
                const usesConventionalDatabase = targetPath === USER_DATABASE_URL;

                downloadJson(snapshot, targetName);
                this.#databaseConfiguration = usesConventionalDatabase
                    ? emptyDatabaseConfiguration()
                    : createDatabaseConfiguration(targetPath);
                if (!this.usesLocalDatabase && !usesConventionalDatabase) {
                    downloadJson(this.#databaseConfiguration, DATABASE_CONFIGURATION_FILE);
                }

                this.#database = snapshot;
                this.#hasActiveDatabase = true;
                this.#fileName = targetName;
                this.#dirty = false;
                this.#isDemo = false;
                this.#removeConfigurationWarnings();
                this.#setStatus(
                    this.usesLocalDatabase
                        ? `Scaricato ${targetName}; la copia di lavoro resta salvata in IndexedDB`
                        : (usesConventionalDatabase
                            ? 'Scaricato organizer-data.json: copialo in data/user'
                            : `Scaricati ${targetName} e ${DATABASE_CONFIGURATION_FILE}: copiali nei percorsi configurati`),
                    'success'
                );
                this.#emit();
                await this.#queueLocalPersistence();
            }

            async clearLocalDatabase() {
                if (!this.usesLocalDatabase) return;
                await this.#localPersistenceQueue;
                await this.#localDatabaseCache.clear();
                this.#useEmptyLocalDatabase();
            }
        }

        const plannerStore = new PlannerStore();

        return { PlannerStore, plannerStore };
    })();

    const releaseGuideApi = (() => {
        const releaseGuide = {
            plannerOverview: {
                title: 'Riepilogo',
                tooltip: 'Quanto lavoro resta in calendario e fino a dove arriva il Gantt.',
                question: 'Quanto lavoro resta e fino a quando è pianificato?',
                explanation: [
                    'Impegno totale è la somma del lavoro ancora allocato nel Gantt. Per ProfAssistant sono ore-equivalenti di pianificazione, non le ore già osservate e nemmeno le ore di presenza di una persona.',
                    'Capacità settimanale è quanto lavoro il piano può allocare in una settimana. Durata e Conclusione stimata descrivono il calendario risultante. Non dicono quando il prodotto potrà essere rilasciato: per quello contano anche le verifiche e le attese, raccolte in Previsioni e Gate.'
                ],
                example: {
                    title: 'Capire quanto è impegnato il calendario',
                    steps: [
                        'Apri Sezioni → Riepilogo e leggi insieme Impegno totale e Capacità settimanale.',
                        'Guarda Durata e Conclusione stimata, poi apri Gantt per vedere dove cade l’ultimo modulo. Questa è la fine del lavoro schedulato, non la data del lancio.'
                    ]
                }
            },
            releaseDashboardTitle: {
                title: 'Stato del rilascio',
                tooltip: 'Fonte delle informazioni e capacità usata per pianificare.',
                question: 'A quale versione si riferisce il piano che sto leggendo?',
                explanation: [
                    'L’intestazione indica la versione del codice presa come riferimento, la data della verifica e lo stato di pubblicazione del piano. Sono informazioni sulla fonte dei dati: un piano ben verificato o pubblicato non rende da solo il prodotto pronto.',
                    'Le ore lorde indicano la capacità complessiva considerata; la parte pianificata alimenta il calendario e la riserva rimane disponibile per gli imprevisti. Non sommare la riserva alle ore già allocabili.'
                ],
                example: {
                    title: 'Verificare se due persone stanno leggendo la stessa fotografia',
                    steps: [
                        'In Stato del rilascio confronta con l’altra persona la riga del repository, il codice della versione e la data dopo stato verificato.',
                        'Se le fonti coincidono, confronta le ore pianificate e di riserva. Se la fonte è diversa, vai a Che cosa è cambiato prima di discutere una differenza nei numeri.'
                    ]
                }
            },
            releaseScopeCards: {
                title: 'Perimetri',
                tooltip: 'Che cosa comprende ciascun rilascio, quanto è fatto e se si può procedere.',
                question: 'Il pilot e il lancio pubblico misurano la stessa cosa?',
                explanation: [
                    'Il perimetro è l’insieme delle funzioni incluse: Pilot v1 è la prova controllata, MVP pubblico v1 è la prima versione pubblica e Visione completa nota comprende anche le estensioni future già individuate.',
                    'La completezza risponde a «quanto è già fatto di ciò che questo rilascio richiede?». L’ampiezza risponde a «quanta parte della Visione comprende questo rilascio?». L’idoneità al rilascio risponde a una terza domanda: «sono state verificate tutte le condizioni per procedere?». Le tre misure non sono intercambiabili.'
                ],
                example: {
                    title: 'Posso avviare il pilot?',
                    steps: [
                        'In Perimetri confronta Pilot v1 e MVP pubblico v1: leggi sia avanzamento sia ampiezza. Il pubblico include più lavoro, anche ancora da fare, quindi può mostrare un avanzamento più basso senza che sia andato perso alcun risultato.',
                        'Nella scheda Pilot v1 leggi la riga sulla readiness per capire se il pilot è pronto.',
                        'Se la scheda indica che non è pronto, apri Gate e cerca Readiness pilot controllato: i criteri e le evidenze mancanti spiegano che cosa bisogna verificare prima di procedere.'
                    ]
                }
            },
            releaseMetricSemantics: {
                title: 'Come leggere queste misure',
                tooltip: 'Perché percentuali, ore e condizioni di rilascio non sono la stessa misura.',
                question: 'Perché la percentuale non corrisponde alle ore lavorate?',
                explanation: [
                    'Un work package (WP) è un’area di lavoro con un risultato definito. Il suo peso funzionale indica quanto conta quel risultato nel piano. La completezza combina il peso e lo stato dei risultati inclusi; le ore servono invece a programmare il lavoro.',
                    'La percentuale accanto a un’attività settimanale descrive lo stato del suo WP alla data indicata, non quanto si è fatto in quella settimana. Un gate è un insieme di condizioni da verificare prima di procedere: se ne resta aperto uno obbligatorio, una percentuale alta non basta.'
                ],
                example: {
                    title: 'Leggere una scheda in una settimana futura',
                    steps: [
                        'Apri dal Gantt una barra di un modulo futuro e scegli un’attività nel Dettaglio settimanale.',
                        'Leggi Ore pianificate per quella settimana e apri Stato WP oggi per vedere lo stato e la sua data. La seconda misura non è prevista in aumento soltanto perché la settimana è più avanti.'
                    ]
                }
            },
            releaseChangesTitle: {
                title: 'Che cosa è cambiato',
                tooltip: 'Le differenze fra le due versioni indicate, compreso ciò che non è cambiato.',
                question: 'Che cosa è cambiato dall’ultima versione con cui stiamo facendo il confronto?',
                explanation: [
                    'Il periodo all’inizio indica esattamente le due fotografie messe a confronto. La sezione rende esplicito che cosa è variato, che cosa è rimasto uguale e che cosa non può essere confrontato alle stesse condizioni.',
                    'Una variazione di ore non equivale a una variazione della data di lancio: si può togliere dal calendario un lavoro già svolto senza spostare un’attesa o chiudere una verifica. Per ricostruire decisioni più vecchie, usa Storico.'
                ],
                example: {
                    title: 'Spiegare perché il lavoro residuo è sceso ma le finestre no',
                    steps: [
                        'In Che cosa è cambiato leggi prima gli estremi del confronto, poi espandi la voce del Gantt e confronta Prima e Ora.',
                        'Nel piano ProfAssistant, usa il confronto sul residuo per vedere il lavoro tolto dal calendario; nella voce Previsioni verifica se le finestre di rilascio sono rimaste invariate.'
                    ]
                }
            },
            releaseStateTitle: {
                title: 'Che cosa significa oggi',
                tooltip: 'Che cosa si può usare adesso, che cosa manca e qual è il prossimo passo.',
                question: 'Che cosa posso provare oggi e che cosa non posso ancora promettere?',
                explanation: [
                    'Già utilizzabile elenca i risultati osservati, con il loro contesto. Parziale o dormiente raccoglie ciò che esiste solo in parte oppure non è attivo. Una funzione provata nell’ambiente di sviluppo non è automaticamente disponibile in produzione.',
                    'Blocca il prossimo gate e Prossimo passo aiutano a scegliere che cosa verificare adesso. Per conoscere la condizione precisa del via libera, apri la voce corrispondente in Gate.'
                ],
                example: {
                    title: 'Distinguere una prova di sviluppo da un pilot',
                    steps: [
                        'Apri Che cosa significa oggi e cerca la ripresa del colloquio in Già utilizzabile. Leggi in quale ambiente è stata provata.',
                        'Confrontala con Blocca il prossimo gate: un colloquio riprendibile in sviluppo non sostituisce le verifiche per utenti reali. Parti da Prossimo passo per capire che prova chiedere al team.'
                    ]
                }
            },
            criticalPathTitle: {
                title: 'Percorso critico',
                tooltip: 'Le dipendenze che fanno slittare una tappa e i lavori che possono affiancarle.',
                question: 'Che cosa deve succedere prima, e che cosa può andare avanti in parallelo?',
                explanation: [
                    'Il percorso critico evidenzia dipendenze che condizionano le prossime tappe. Non è un elenco di tutto il lavoro e non dice che ogni attività debba aspettare la precedente. Un filone può avanzare in parallelo e dover comunque essere pronto quando confluisce in una verifica comune.',
                    'Per decidere se aspettare o procedere, leggi la sequenza e il punto di convergenza; apri il work package interessato per trovare il suo residuo e le dipendenze decisive. Lo stato percentuale descrive il WP, non il peso del ritardo.'
                ],
                example: {
                    title: 'Capire quale prova è prematura',
                    steps: [
                        'Apri Percorso critico e leggi la sequenza relativa alla ricerca dei percorsi nel prototipo: prima le verifiche tecniche, poi la calibrazione della qualità, infine la prova integrata.',
                        'Confronta la sequenza con i filoni che convergono nei gate. Una verifica operativa può avanzare nel frattempo; una prova integrata non sostituisce la calibrazione che deve precederla.'
                    ]
                }
            },
            forecastTitle: {
                title: 'Previsioni',
                tooltip: 'Finestre possibili per il pilot e il lancio, non date confermate.',
                question: 'Quale finestra posso usare per programmare il pilot?',
                explanation: [
                    'Il minimo teorico è lo scenario più rapido se le condizioni si allineano. La finestra realistica è il riferimento di lavoro; quella prudenziale considera più margine per ritardi o verifiche. Sono previsioni, non un impegno.',
                    'Le finestre tengono distinti il pilot controllato, l’eventuale pilot pagante e il rilascio pubblico. Oltre al lavoro nel Gantt, possono dipendere da approvazioni, reclutamento o dal tempo necessario a osservare gli esiti del pilot.'
                ],
                example: {
                    title: 'Preparare una finestra di lavoro senza promettere una data',
                    steps: [
                        'In Previsioni cerca Avvio pilot controllato. Leggi Realistico e Prudenziale, poi la nota sotto le finestre per sapere se sono approvate o condizionate.',
                        'In Gate controlla che cosa rimane aperto. Usa la finestra realistica per preparare il lavoro; per comunicare un avvio serve una decisione sulla base delle verifiche, non la sola fine del Gantt.'
                    ]
                }
            },
            workPackagesTitle: {
                title: 'Work package',
                tooltip: 'Risultato, prove, lavoro residuo e attività collegate per ogni area.',
                question: 'Quale lavoro manca in questa area, e dove trovo le attività che lo compongono?',
                explanation: [
                    'Ogni WP raccoglie un risultato, lo stato reale, il lavoro che resta, la stima di consegna e le prove disponibili. Leggi prima che cosa è già disponibile e che cosa rimane da fare; la percentuale da sola non distingue un prototipo da una prova completa.',
                    'Attività collegate porta al titolo nell’indice del Gantt e, dove c’è una collocazione, alla settimana o allo storico. Una stessa attività può contribuire a più WP senza valere più volte nel calendario. Un WP futuro può non avere ancora attività nel Gantt.'
                ],
                example: {
                    title: 'Verificare un risultato parziale senza aprire un nuovo lavoro',
                    steps: [
                        'Apri Work package e trova Onboarding riprendibile e profilo base correggibile. Confronta Stato reale e Resta da fare per separare i risultati provati dal lavoro ancora richiesto.',
                        'Espandi Attività collegate. Scegli un titolo per risalire al suo modulo, oppure usa il rimando all’intervallo attestato o alla settimana, se presente.'
                    ]
                }
            },
            releaseActualWorkTitle: {
                title: 'Consuntivo attestato',
                tooltip: 'Che cosa è stato registrato e quanto tempo coprono davvero le attività.',
                question: 'Quanto tempo è stato coperto e che cosa è stato fatto?',
                explanation: [
                    'La fascia attestata va dal primo inizio all’ultima fine e può includere pause. Tempo coperto, chiamato unione nel Consuntivo attestato, conta solo il tempo coperto dalle attività, una sola volta se si sovrappongono. La somma task aggiunge invece tutte le singole durate, anche quelle parallele.',
                    'Per esempio, due attività dalle 9:00 alle 10:00 e dalle 9:30 alle 10:30 coprono un’ora e mezza, ma sommano due ore di task. Una durata non collocata non diventa una fascia oraria. Le registrazioni hanno fonti e prove, ma non ricostruiscono il lavoro non tracciato.'
                ],
                example: {
                    title: 'Leggere una giornata con attività sovrapposte',
                    steps: [
                        'In Consuntivo attestato apri una giornata con più ruoli, come il 10 novembre nel piano ProfAssistant. Confronta Somma task e unione prima di leggere le singole attività.',
                        'Apri Totali per issue, PR e work package per cercare un riferimento specifico. Non sommare queste viste: la stessa registrazione può comparire sotto la sua issue e sotto la sua PR.'
                    ]
                }
            },
            gatesTitle: {
                title: 'Gate',
                tooltip: 'Condizioni da verificare prima di procedere e prove già disponibili.',
                question: 'Perché non possiamo ancora dare il via libera?',
                explanation: [
                    'Un gate elenca le condizioni da verificare prima di un passaggio. Lo stato riassume l’esito; i criteri nell’elenco dicono che cosa deve essere provato. Un WP collegato contribuisce, ma il suo avanzamento o completamento non supera automaticamente il gate.',
                    'Per decidere se procedere occorre guardare i gate applicabili a quella tappa, non solo il primo che risulta chiuso. I requisiti del pilot controllato e del pilot pagante, per esempio, non sono identici.'
                ],
                example: {
                    title: 'Capire quale evidenza serve per il pilot controllato',
                    steps: [
                        'In Gate espandi Readiness pilot controllato e leggi i criteri relativi ad accesso, qualità e operatività.',
                        'Segui un Work package collegato per trovare il lavoro e le prove disponibili. Torna ai criteri del gate per distinguere una consegna utile da un’autorizzazione effettiva.'
                    ]
                }
            },
            milestonesTitle: {
                title: 'Milestone',
                tooltip: 'Tappe del rilascio e verifiche da superare per raggiungerle.',
                question: 'Qual è la prossima tappa e da che cosa dipende?',
                explanation: [
                    'Una milestone è una tappa riconoscibile, come ottenere un candidato pronto o avviare un pilot. Riassume un risultato, non le sue ore di lavoro. La finestra mostrata, quando presente, è quella della previsione collegata.',
                    'Alcune tappe rimandano direttamente a un WP; altre riuniscono più verifiche. In quel caso i gate collegati spiegano meglio il risultato necessario di un semplice elenco di attività.'
                ],
                example: {
                    title: 'Distinguere il candidato pronto dall’avvio effettivo',
                    steps: [
                        'In Milestone confronta Release candidate pilot-ready e Pilot controllato avviato. Leggi le descrizioni: preparare un candidato e far partire il pilot non sono la stessa tappa.',
                        'Apri un collegamento sotto Gate collegati e relativi work package per vedere i criteri della tappa. Confronta l’eventuale finestra con lo stato reale dei gate.'
                    ]
                }
            },
            releaseHistoryTitle: {
                title: 'Storico e variazioni di perimetro',
                tooltip: 'Le decisioni registrate nel tempo e i cambi a ciò che il piano include.',
                question: 'Quando è cambiata questa decisione o il modo di contare le percentuali?',
                explanation: [
                    'Lo storico è il registro delle revisioni e delle scelte. Che cosa è cambiato confronta due versioni indicate; lo storico permette di risalire a passaggi precedenti e capire perché una previsione, un perimetro o un riferimento sia stato aggiornato.',
                    'Se cambia il lavoro incluso in una percentuale o il suo peso, cambia la base del confronto. Un valore più basso dopo quella revisione non prova, da solo, che sia stato perso lavoro.'
                ],
                example: {
                    title: 'Controllare se due percentuali storiche sono confrontabili',
                    steps: [
                        'Apri Storico e variazioni di perimetro e cerca una voce relativa al perimetro del Pilot. Leggi il passaggio Da/A o la nota sul denominatore.',
                        'Confronta con la scheda Pilot v1 in Perimetri. Se la base è cambiata, usa la nota storica per spiegare la differenza, non un semplice confronto in punti percentuali.'
                    ]
                }
            },
            ganttTitle: {
                title: 'Diagramma di Gantt',
                tooltip: 'Vista d’insieme dei moduli e accesso alle singole attività.',
                question: 'Questa attività era già stata fatta o devo ancora cercarla nel futuro?',
                explanation: [
                    'Ogni riga del Gantt è un modulo o un gruppo storico. La barra mostra il suo periodo e apre il dettaglio settimanale. Per trovare un’attività per nome, usa l’indice: una riga di modulo può includerne diverse.',
                    'Nell’indice puoi trovare un rimando alla settimana, allo storico o entrambi, se esistono. Un’attività completata senza registrazione datata non è un’attività ancora da fare: usa i riferimenti e il WP per controllare la prova, senza assegnarle una settimana.'
                ],
                example: {
                    title: 'Controllare se l’attivazione del prototipo è ancora da pianificare',
                    steps: [
                        'In Gantt apri Indice delle attività e dei work package, poi cerca l’attività di attivazione nel modulo Attivazione consapevole e gate LPD.',
                        'Nel piano ProfAssistant è segnata completata, senza registrazione datata associata. Segui il WP o le issue esposte per approfondire. Non confonderla con le attività residue del modulo o con il gate del pilot.'
                    ]
                }
            },
            weekDetail: {
                title: 'Dettaglio settimanale',
                tooltip: 'Allocazioni future oppure attività e intervalli attestati della settimana.',
                question: 'Quale consegna ha chiuso il lavoro, e dove ne vedo le prove?',
                explanation: [
                    'Aprendo una barra del Gantt, il dettaglio mostra le settimane del modulo o dello storico. Nel futuro trovi ore pianificate e WP; non sono appuntamenti a orari definiti. Nello storico trovi giorni, fascia attestata e Tempo coperto, con i singoli intervalli sotto Cosa è stato fatto.',
                    'I collegamenti a issue e PR, quando presenti, permettono di risalire alla richiesta e alla proposta di modifica che l’ha affrontata. Controlla in GitHub che la PR sia stata integrata e che cosa copra: un riferimento da solo non prova che tutto il WP sia concluso.'
                ],
                example: {
                    title: 'Rispondere con una PR, non soltanto con un totale di ore',
                    steps: [
                        'Nel Gantt apri una barra storica. Nel piano ProfAssistant, scegli Ripresa - Esiti misti e recupero selettivo LPD, poi la settimana del 9 novembre e Cosa è stato fatto sotto martedì 10 novembre.',
                        'Leggi il risultato e segui la PR per verificarne lo stato e il perimetro. Usa Torna al Gantt per rientrare alla barra esatta da cui sei partito.'
                    ]
                }
            }
        };

        const releaseGuideCases = {
            title: 'Casi d’uso',
            cases: [
                {
                    title: 'Qual è la prossima attività in piano?',
                    need: 'Vuoi capire da quale lavoro partire, in quale settimana è previsto e se è già possibile avviarlo.',
                    steps: [
                        'In Stato del rilascio leggi la data dopo stato verificato. In Gantt usa la colonna Periodo per trovare, a partire da quella data, il primo modulo con lavoro residuo. Salta le righe storiche e le settimane di solo recupero: la prima riga del Gantt non è necessariamente lavoro futuro.',
                        'Apri la barra del modulo. Nel Dettaglio settimanale controlla le date della settimana e leggi le attività con Ore pianificate. Nel piano ProfAssistant verificato il 9 dicembre, la settimana 14–20 dicembre di Onda 5 - Validazione prodotto e design dei gate live inizia con QA incrociata del pacchetto Word e preparazione del gate PO pilot-ready, stimata in 8 ore-equivalenti. È un’allocazione, non un appuntamento.',
                        'Dalla scheda dell’attività apri il collegamento al Work package. Nell’esempio è Definizione e validazione Documento di Progetto: confronta Risultato concreto, Resta da fare e Dipendenze decisive. Se trovi una issue pertinente, aprila e leggi i criteri di accettazione disponibili.',
                        'Se il lavoro dipende da una decisione, da una prova o da una consegna altrui, controlla il criterio in Gate e, se serve, il suo posto nel Percorso critico. Nell’esempio si può preparare la revisione in parallelo; il via libera è un passaggio distinto, da verificare in Baseline prodotto pilot-ready.'
                    ],
                    result: 'Annota attività, settimana, WP e issue se disponibile, risultato atteso e condizione ancora da soddisfare. Se nell’Indice delle attività e dei work package manca una collocazione, indica «senza settimana pianificata» e chiedi conferma prima di proporre una data.'
                },
                {
                    title: 'Che cosa possiamo fare mentre una dipendenza è bloccata?',
                    need: 'Una verifica è in attesa; vuoi distinguere il lavoro che può avanzare da quello che deve aspettare.',
                    steps: [
                        'In Che cosa significa oggi leggi Blocca il prossimo gate. Apri Gate, trova la verifica citata e individua il criterio mancante: per esempio una prova tecnica, un’approvazione o il reclutamento.',
                        'In Percorso critico distingui ciò che deve succedere in sequenza dai filoni che convergono più avanti. Se una prova integrata della ricerca dei percorsi attende la calibrazione della qualità, controlla se il filone operativo ha lavoro autonomo.',
                        'Apri il Work package del lavoro candidato e leggi Dipendenze decisive e Resta da fare. Usa Attività collegate per cercare una settimana. Se un’attività è indipendente ma prevista più avanti, trattala come proposta di anticipo, non come modifica già approvata.'
                    ],
                    result: 'Porta al team due indicazioni separate: che cosa resta bloccato e quale attività indipendente è pronta, oppure può essere proposta per un anticipo.'
                },
                {
                    title: 'Questa attività è già stata svolta e quale PR la documenta?',
                    need: 'Vuoi evitare di riprogrammare un lavoro già fatto e ritrovare una prova leggibile della consegna.',
                    steps: [
                        'Dal Work package apri Attività collegate oppure cerca il titolo nell’Indice delle attività e dei work package sotto Gantt. Un rimando storico mostra che c’è lavoro attestato; una settimana futura indica il lavoro che il piano prevede ancora.',
                        'Apri il rimando storico. Per esempio, da Ripresa - Esiti misti e recupero selettivo LPD vai alla settimana del 9 novembre e apri Cosa è stato fatto sotto martedì 10 novembre. Da lì puoi distinguere le attività e seguire le PR #273 e #277.',
                        'In GitHub controlla se la PR è stata integrata e quale comportamento documenta. Torna al WP e confronta la prova con Stato reale e Resta da fare: una consegna può chiudere quella parte e lasciare altre prove o attività aperte.'
                    ],
                    result: 'Riporta il risultato riscontrato, la PR e gli eventuali limiti. Se l’attività è marcata completata ma senza registrazione datata, cita il riferimento disponibile e lascia la data come non attestata.'
                },
                {
                    title: 'Come spiego al team che il lavoro o la previsione sono cambiati?',
                    need: 'Devi dare un aggiornamento breve senza confondere un cambio al calendario con una nuova data di rilascio.',
                    steps: [
                        'In Che cosa è cambiato leggi quali due versioni sono confrontate. Cerca la variazione in Gantt o Previsioni e controlla Prima e Ora. Usa Storico e variazioni di perimetro se devi spiegare una decisione anteriore a quel confronto.',
                        'In Gantt apri il modulo interessato e confronta le Ore pianificate del Dettaglio settimanale con ciò che è stato tolto o aggiunto. Se la causa è lavoro già svolto, cerca una conferma nel Consuntivo attestato.',
                        'In Previsioni verifica se è cambiata la finestra della tappa rilevante. In Gate controlla se resta una condizione aperta. Nel piano ProfAssistant il residuo è sceso dopo il controllo delle attività future, mentre le finestre di rilascio sono rimaste invariate.'
                    ],
                    result: 'Comunica quale lavoro è cambiato, quale settimana ne risente e se la finestra è cambiata o no. Indica separatamente i blocchi e le decisioni ancora necessarie.'
                }
            ]
        };

        return { releaseGuide, releaseGuideCases };
    })();

    (() => {
        const { CATEGORY_ROLES, DAY_KEYS, MODULE_MODES, TOPIC_KINDS, calculateReleaseScopeMetrics, createId, databaseHasContent, releaseScopeInversionContributors, summarizeScopeGateReadiness } = modelApi;
        const { buildPlanSchedule, buildGanttChains, buildReleaseTopicNavigation, daysBetween, formatDate, formatDayName, formatDuration, getModuleWeekAllocations, getTimelineMonths, getVisibleGanttModules, getWeekAgenda } = plannerApi;
        const { buildActualWorkLogPresentation, buildAllocationClassNames, buildAllocationReleasePresentation, buildModuleWorkPackagePresentation, buildReleaseComparisonPresentation, buildWorkPackageComparisonPresentation, buildWeeklyActualWorkPresentation, formatElapsedSeconds, releaseComparisonChange, releaseComparisonSection, topicIssueLinks, workPackageIssueLinks } = releasePresentationApi;
        const { normalizeDatabasePath } = configurationApi;
        const { releaseGuide, releaseGuideCases } = releaseGuideApi;
        const { plannerStore } = storeApi;

        const elements = Object.fromEntries([
            'sectionNav',
            'sectionNavToggle',
            'releaseGuideButton',
            'releaseGuideDialog',
            'releaseGuideContent',
            'releaseGuideSection',
            'releaseGuideJump',
            'releaseTopicIndex',
            'releaseTopicIndexContent',
            'ganttTimeline',
            'ganttVariance',
            'ganttTooltip',
            'ganttLegend',
            'ganttTitle',
            'appTitle',
            'appDescription',
            'demoEyebrow',
            'databaseStatus',
            'newDatabaseButton',
            'openDatabaseButton',
            'saveDatabaseButton',
            'importPlanButton',
            'settingsButton',
            'editPlanButton',
            'databaseFileInput',
            'planFileInput',
            'totalDuration',
            'totalWeeks',
            'moduleCount',
            'weeklyCapacity',
            'endDate',
            'plannerWarnings',
            'releaseDashboard',
            'releaseSourceSummary',
            'releaseCapacitySummary',
            'releaseContextComparison',
            'releaseScopeCards',
            'releaseMetricSemantics',
            'releaseChangesPanel',
            'releaseChangesCount',
            'releaseChangesPeriod',
            'releaseChangesSummary',
            'releaseChangesSections',
            'releaseChangesInvariants',
            'releaseStatusPanel',
            'releaseStatusComparison',
            'releaseDeliveryTotals',
            'releaseStatusHeadline',
            'releaseFunctionalNote',
            'releaseStatusDetails',
            'releaseNextStep',
            'releaseCriticalComparison',
            'releaseCriticalSummary',
            'releaseCriticalPath',
            'releaseCriticalBranches',
            'releaseForecasts',
            'releaseForecastComparison',
            'releaseWorkPackages',
            'releaseWorkPackagesComparison',
            'releaseWorkPackagesSummary',
            'releaseActualWorkPanel',
            'releaseActualComparison',
            'releaseActualCoverage',
            'releaseActualSemantics',
            'releaseActualSummary',
            'releaseActualDays',
            'releaseActualTotals',
            'releaseActualTotalsContent',
            'releaseGates',
            'releaseGatesComparison',
            'releaseMilestones',
            'releaseMilestonesComparison',
            'releaseHistory',
            'releaseHistoryComparison',
            'planPeriod',
            'ganttComparison',
            'ganttTable',
            'ganttRows',
            'ganttEmpty',
            'weekDetail',
            'settingsDialog',
            'settingsForm',
            'databaseNameInput',
            'planTitleInput',
            'planDescriptionInput',
            'planStartDateInput',
            'weeklyTargetInput',
            'localeInput',
            'timeZoneInput',
            'databaseStorageTitle',
            'databaseStorageDescription',
            'defaultDatabasePathLabel',
            'defaultDatabasePathInput',
            'defaultDatabasePathHint',
            'clearLocalDatabaseButton',
            'multiplierEditor',
            'categoryEditor',
            'addCategoryButton',
            'weekTemplateEditor',
            'exceptionsInput',
            'settingsError',
            'planDialog',
            'planForm',
            'moduleEditor',
            'addModuleButton',
            'planError'
        ].map(id => [id, document.getElementById(id)]));

        const KIND_LABELS = {
            theory: 'Teoria',
            practice: 'Pratica',
            exercise: 'Esercitazione',
            project: 'Progetto',
            other: 'Altro'
        };

        const ROLE_LABELS = {
            focus: 'Focus / pianificabile',
            busy: 'Impegno',
            neutral: 'Neutra'
        };

        const RELEASE_STATUS_LABELS = {
            complete: 'Completato',
            validation: 'In validazione',
            in_progress: 'In corso',
            partial: 'Parziale',
            config_gated: 'Pronto ma non attivo',
            blocked: 'Bloccato',
            not_started: 'Non iniziato',
            future: 'Futuro',
            superseded: 'Superato'
        };

        const RELEASE_READINESS_LABELS = {
            ready: 'Pronto',
            not_ready: 'Non pronto',
            partially_scheduled: 'Parzialmente schedulato',
            not_assessed: 'Non valutato'
        };

        const DELIVERY_PROFILE_LABELS = {
            documentation_process: 'Documentazione / processo',
            internal_simple: 'Modifica interna semplice',
            ui_user_flow: 'UI / flusso utente',
            api_dto_database: 'API / DTO / database',
            security_ai_concurrency: 'Sicurezza / provider AI / concorrenza',
            cross_cutting_high_risk: 'Trasversale ad alto rischio',
            unscheduled_future: 'Futuro non schedulato'
        };

        const ESTIMATE_BASIS_LABELS = {
            base_technical: 'Base tecnica',
            inclusive: 'Già inclusiva',
            mixed: 'Mista',
            not_scheduled: 'Non schedulata'
        };

        const CONFIDENCE_LABELS = {
            high: 'Alta',
            medium: 'Media',
            low: 'Bassa'
        };

        let currentDatabase = null;
        let currentSchedule = null;
        let currentTopicNavigation = null;
        let currentActualWorkLog = null;
        let ganttOrigin = null;
        const ganttButtons = new Map();
        const releaseHistoryKey = 'releasePlannerNavigation';
        let historyDatabaseId = null;
        let currentDatabaseConfiguration = null;
        let selectedModuleId = null;
        let selectedActualWeekStart = null;
        let selectedActualActivityId = null;
        let selectedWeekIndex = 0;
        let settingsDraft = null;
        let planDraft = null;

        function clone(value) {
            return JSON.parse(JSON.stringify(value));
        }

        function createElement(tag, options = {}, children = []) {
            const node = document.createElement(tag);
            if (options.className) node.className = options.className;
            if (options.text !== undefined) node.textContent = String(options.text);
            if (options.type) node.type = options.type;
            if (options.value !== undefined) node.value = String(options.value);
            if (options.title) node.title = options.title;
            if (options.dataset) Object.assign(node.dataset, options.dataset);
            if (options.attributes) {
                Object.entries(options.attributes).forEach(([name, value]) => {
                    if (value !== null && value !== undefined) node.setAttribute(name, String(value));
                });
            }
            const childList = Array.isArray(children) ? children : [children];
            childList.filter(Boolean).forEach(child => node.append(child));
            return node;
        }

        function clear(node) {
            node.replaceChildren();
        }

        function setHidden(node, hidden) {
            node.classList.toggle('hidden', hidden);
        }

        function showFormError(node, error) {
            node.textContent = error?.message || String(error);
            setHidden(node, false);
        }

        function clearFormError(node) {
            node.textContent = '';
            setHidden(node, true);
        }

        function reportError(error) {
            console.error(error);
            elements.databaseStatus.textContent = error?.message || String(error);
            elements.databaseStatus.dataset.level = 'error';
        }

        function confirmDiscard() {
            return !plannerStore.dirty || window.confirm('Ci sono modifiche non salvate. Continuare senza salvarle?');
        }

        function dayLabels(locale) {
            const monday = new Date(Date.UTC(2026, 0, 5));
            return Object.fromEntries(DAY_KEYS.map((day, index) => [
                day,
                new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' }).format(
                    new Date(monday.getTime() + index * 86_400_000)
                )
            ]));
        }

        function renderStoreState(snapshot) {
            const switchedDatabase = currentDatabase && currentDatabase.metadata.id !== snapshot.database?.metadata.id;
            currentDatabase = snapshot.database;
            currentDatabaseConfiguration = snapshot.databaseConfiguration;
            if (!currentDatabase) return;
            currentSchedule = buildPlanSchedule(currentDatabase);
            currentTopicNavigation = buildReleaseTopicNavigation(currentDatabase, currentSchedule);
            currentActualWorkLog = null;

            elements.databaseStatus.textContent = `${snapshot.dirty ? '● ' : '✓ '}${snapshot.status.message}`;
            elements.databaseStatus.dataset.level = snapshot.status.level;
            setHidden(elements.demoEyebrow, !snapshot.isDemo);
            const newDatabaseDisabled = !snapshot.hasActiveDatabase || !databaseHasContent(currentDatabase);
            elements.newDatabaseButton.disabled = newDatabaseDisabled;
            elements.newDatabaseButton.title = newDatabaseDisabled ? 'Il database è già vuoto' : '';
            elements.saveDatabaseButton.disabled = false;

            renderOverview();
            renderReleaseDashboard();
            renderGantt();
            renderReleaseTopicIndex();
            if (ganttOrigin && (switchedDatabase || !ganttButtons.has(ganttOrigin))) {
                ganttOrigin = null;
                returnToGantt();
            } else {
                renderSelectedWeek();
            }
            refreshSectionNavigation();
            if (historyDatabaseId !== (currentDatabase.releasePlan ? currentDatabase.metadata.id : null)) {
                historyDatabaseId = currentDatabase.releasePlan ? currentDatabase.metadata.id : null;
                if ('scrollRestoration' in history) history.scrollRestoration = historyDatabaseId ? 'manual' : 'auto';
                if (historyDatabaseId && location.hash) restoreReleaseLocation(history.state?.[releaseHistoryKey]);
            }
        }

        function releaseStatusBadge(status) {
            return createElement('span', {
                className: `release-status release-status--${status}`,
                text: RELEASE_STATUS_LABELS[status] || status
            });
        }

        function releaseReadinessBadge(status) {
            return createElement('span', {
                className: `release-status release-status--${status}`,
                text: RELEASE_READINESS_LABELS[status] || status
            });
        }

        function releaseWorkPackageMap() {
            const releasePlan = currentDatabase.releasePlan;
            return new Map((releasePlan?.workPackages || []).map(workPackage => [workPackage.id, workPackage]));
        }

        function releaseDate(value, locale) {
            return value ? formatDate(value, locale, { year: true }) : 'Non definita';
        }

        function releaseHours(value, locale) {
            return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(value)} h`;
        }

        function releaseNumber(value, locale) {
            return new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(value);
        }

        function releaseSummaryList(title, items) {
            const list = createElement('ul');
            items.forEach(item => list.append(createElement('li', { text: item })));
            return createElement('section', {}, [createElement('h4', { text: title }), list]);
        }

        const RELEASE_COMPARISON_STATUS_LABELS = {
            changed: 'Variato',
            unchanged: 'Invariato',
            not_comparable: 'Non confrontabile'
        };

        const RELEASE_COMPARISON_KIND_LABELS = {
            increase: 'Aumento',
            decrease: 'Riduzione',
            changed: 'Modifica',
            added: 'Aggiunta',
            removed: 'Rimozione',
            unchanged: 'Invariato'
        };

        function releaseComparisonChangeNode(change, compact = false) {
            return createElement('article', {
                className: `release-change release-change--${change.kind}${compact ? ' release-change--compact' : ''}`
            }, [
                createElement('div', { className: 'release-change__heading' }, [
                    createElement('strong', { text: change.label }),
                    createElement('span', {
                        className: 'release-change__kind',
                        text: change.delta || RELEASE_COMPARISON_KIND_LABELS[change.kind] || change.kind
                    })
                ]),
                createElement('div', { className: 'release-change__values' }, [
                    createElement('span', { className: 'release-change__before' }, [
                        createElement('small', { text: 'Prima' }),
                        createElement('strong', { text: change.before })
                    ]),
                    createElement('span', { className: 'release-change__arrow', text: '→', attributes: { 'aria-hidden': 'true' } }),
                    createElement('span', { className: 'release-change__after' }, [
                        createElement('small', { text: 'Ora' }),
                        createElement('strong', { text: change.after })
                    ])
                ]),
                change.note ? createElement('p', { className: 'muted', text: change.note }) : null
            ]);
        }

        function renderReleaseSectionComparison(target, releasePlan, sectionId, { showChanges = false } = {}) {
            if (!target) return;
            const section = releaseComparisonSection(releasePlan, sectionId);
            clear(target);
            setHidden(target, !section);
            if (!section) return;
            target.append(createElement('div', { className: 'release-section-comparison__summary' }, [
                createElement('span', {
                    className: `release-section-comparison__status release-section-comparison__status--${section.status}`,
                    text: RELEASE_COMPARISON_STATUS_LABELS[section.status] || section.status
                }),
                createElement('p', { text: section.summary })
            ]));
            if (showChanges && section.changes.length) {
                const list = createElement('div', { className: 'release-section-comparison__changes' });
                section.changes.forEach(change => list.append(releaseComparisonChangeNode(change)));
                target.append(list);
            }
        }

        function itemComparisonNode(releasePlan, sectionId, itemId) {
            const change = releaseComparisonChange(releasePlan, sectionId, itemId);
            return change ? releaseComparisonChangeNode(change, true) : null;
        }

        function renderReleaseChanges(releasePlan, locale) {
            const comparison = buildReleaseComparisonPresentation(releasePlan);
            setHidden(elements.releaseChangesPanel, !comparison);
            if (!comparison) return;
            elements.releaseChangesCount.textContent = `${comparison.changedSectionCount} sezioni variate · ${comparison.unchangedSectionCount} invariate`;
            elements.releaseChangesPeriod.textContent = [
                `${comparison.fromSnapshot.label}: ${releaseDate(comparison.fromSnapshot.assessedAt, locale)}`,
                `${comparison.toSnapshot.label}: ${releaseDate(comparison.toSnapshot.assessedAt, locale)}`
            ].join(' → ');
            elements.releaseChangesPeriod.title = `${comparison.fromSnapshot.reference} → ${comparison.toSnapshot.reference}`;
            elements.releaseChangesSummary.textContent = comparison.summary;

            clear(elements.releaseChangesSections);
            comparison.changedSections.forEach(section => {
                elements.releaseChangesSections.append(createElement('details', {
                    className: 'release-changes__section'
                }, [
                    createElement('summary', {}, [
                        createElement('strong', { text: section.label }),
                        createElement('span', { text: `${section.changes.length} ${section.changes.length === 1 ? 'variazione' : 'variazioni'}` })
                    ]),
                    createElement('p', { text: section.summary }),
                    createElement('div', { className: 'release-section-comparison__changes' },
                        section.changes.map(change => releaseComparisonChangeNode(change)))
                ]));
            });

            clear(elements.releaseChangesInvariants);
            if (comparison.invariants.length) {
                elements.releaseChangesInvariants.append(
                    createElement('strong', { text: 'Che cosa non è cambiato' }),
                    createElement('ul', {}, comparison.invariants.map(item => createElement('li', { text: item })))
                );
            }
        }

        function actualSummaryMetric(label, value, detail = '') {
            return createElement('article', {}, [
                createElement('span', { text: label }),
                createElement('strong', { text: value }),
                detail ? createElement('small', { text: detail }) : null
            ]);
        }

        function renderActualWorkLog(releasePlan, locale) {
            const presentation = buildActualWorkLogPresentation(
                releasePlan,
                locale,
                currentDatabase.metadata.timeZone
            );
            currentActualWorkLog = presentation;
            setHidden(elements.releaseActualWorkPanel, !presentation);
            if (!presentation) return;

            elements.releaseActualCoverage.textContent = presentation.coverageNote;
            clear(elements.releaseActualSemantics);
            presentation.semantics.forEach(item => {
                elements.releaseActualSemantics.append(createElement('article', {}, [
                    createElement('strong', { text: item.label }),
                    createElement('p', { text: item.text })
                ]));
            });

            clear(elements.releaseActualSummary);
            elements.releaseActualSummary.append(
                actualSummaryMetric(
                    'Somma per task',
                    presentation.summary.taskElapsedText,
                    `${presentation.summary.closedEntryCount} intervalli o durate chiusi`
                ),
                actualSummaryMetric(
                    'Unione giornaliera',
                    presentation.summary.dailyUnionText,
                    'Le sovrapposizioni parallele sono contate una sola volta'
                ),
                actualSummaryMetric(
                    'Durate non collocate',
                    presentation.summary.unplacedText,
                    'Non diventano fasce orarie'
                ),
                actualSummaryMetric(
                    'Effort agentico equivalente',
                    presentation.summary.agentEffortText,
                    'Non derivato dal tempo di orologio'
                )
            );

            clear(elements.releaseActualDays);
            if (presentation.empty) {
                elements.releaseActualDays.append(createElement('p', {
                    className: 'muted',
                    text: presentation.emptyText
                }));
            }
            presentation.days.forEach(day => {
                const entries = createElement('div', { className: 'release-actual-day__entries' });
                day.roleGroups.forEach(group => {
                    const sources = createElement('div', { className: 'release-actual-role__sources' }, [
                        createElement('strong', { text: 'Fonte intervalli' })
                    ]);
                    if (group.sources.length === 1) {
                        sources.append(createElement('span', { text: group.sources[0] }));
                    } else {
                        sources.append(createElement('ul', {}, group.sources.map(source => createElement('li', { text: source }))));
                    }

                    const activities = createElement('div', { className: 'release-actual-role__activities' });
                    group.activities.forEach(activity => {
                        const evidenceText = activity.outputEvidence.length
                            ? activity.outputEvidence.join(' · ')
                            : 'Nessun evento GitHub associato; vale la fonte task.';
                        activities.append(createElement('article', { className: 'release-actual-role__activity' }, [
                            createElement('div', { className: 'release-actual-role__activity-heading' }, [
                                createElement('strong', { text: activity.topicLabel }),
                                createElement('span', { text: activity.elapsedText })
                            ]),
                            createElement('p', { text: activity.description }),
                            createElement('small', {
                                text: [activity.referencesText, activity.workPackagesText].filter(Boolean).join(' · ')
                            }),
                            activity.entryCount > 1
                                ? createElement('small', { text: `${activity.entryCount} intervalli con lo stesso contenuto` })
                                : null,
                            createElement('small', { text: evidenceText })
                        ]));
                    });

                    entries.append(createElement('article', { className: 'release-actual-entry' }, [
                        createElement('div', { className: 'release-actual-entry__heading' }, [
                            createElement('strong', { text: group.roleLabel }),
                            ...group.statuses.map(status => releaseStatusBadge(status))
                        ]),
                        createElement('div', { className: 'release-actual-role__timing' }, [
                            createElement('strong', { text: `${group.rangeText} · ${group.elapsedText} totali` }),
                            createElement('small', {
                                text: `${group.entryCount} ${group.entryCount === 1 ? 'intervallo' : 'intervalli'}${group.unplacedText === '0 s' ? '' : ` · ${group.unplacedText} non collocati`}`
                            }),
                            sources
                        ]),
                        activities
                    ]));
                });
                const openText = day.openEntryCount
                    ? ` · ${day.openEntryCount} attività in corso ${day.openEntryCount === 1 ? 'esclusa' : 'escluse'} dai totali`
                    : '';
                elements.releaseActualDays.append(createElement('details', { className: 'release-actual-day' }, [
                    createElement('summary', {}, [
                        createElement('strong', { text: day.dateText }),
                        createElement('span', {
                            text: `Somma task ${day.taskElapsedText} · unione ${day.dailyUnionText}${openText}`
                        })
                    ]),
                    day.unplacedText !== '0 s'
                        ? createElement('p', { className: 'muted', text: `Non collocato: ${day.unplacedText}` })
                        : null,
                    entries
                ]));
            });

            clear(elements.releaseActualTotalsContent);
            elements.releaseActualTotalsContent.append(createElement('p', {
                className: 'muted release-actual-totals__note',
                text: 'Ogni attività può contribuire a più riferimenti: questi totali sono viste indipendenti e non vanno sommati tra loro.'
            }));
            const githubTotals = presentation.referenceTotals.filter(item => item.kind !== 'task');
            const appendTotals = (title, items, labelForItem) => {
                const section = createElement('section', {}, [createElement('h4', { text: title })]);
                if (!items.length) {
                    section.append(createElement('p', { className: 'muted', text: 'Nessun totale disponibile.' }));
                } else {
                    const list = createElement('ul');
                    items.forEach(item => list.append(createElement('li', {
                        text: `${labelForItem(item)}: ${item.elapsedText} osservati · ${item.entryCount} voci`
                    })));
                    section.append(list);
                }
                elements.releaseActualTotalsContent.append(section);
            };
            appendTotals('Issue e PR', githubTotals, item => `${item.kind.toUpperCase()} ${item.reference}`);
            appendTotals('Work package', presentation.workPackageTotals, item => item.label);
            elements.releaseActualTotals.title = presentation.entryRule;
        }

        function renderReleaseDashboard() {
            const releasePlan = currentDatabase.releasePlan;
            setHidden(elements.releaseDashboard, !releasePlan);
            if (!releasePlan) return;

            const locale = currentDatabase.metadata.locale;
            const source = releasePlan.sourceSnapshot;
            elements.releaseSourceSummary.textContent = [
                `${source.repository}@${source.commit}`,
                `stato verificato ${releaseDate(source.assessedAt, locale)}`,
                source.publicationStatus
            ].join(' · ');
            elements.releaseCapacitySummary.textContent = [
                `${formatDuration(releasePlan.capacity.plannedWeeklyMinutes)} pianificate`,
                `${formatDuration(releasePlan.capacity.reserveWeeklyMinutes)} di riserva`,
                `${formatDuration(releasePlan.capacity.grossWeeklyMinutes)} lorde`,
                `calibrazione ${releasePlan.capacity.calibrationWindowWeeks} settimane`
            ].join(' · ');
            elements.releaseCapacitySummary.title = releasePlan.capacity.basis;
            renderReleaseSectionComparison(elements.releaseContextComparison, releasePlan, 'release-context', {
                showChanges: true
            });
            renderReleaseChanges(releasePlan, locale);

            clear(elements.releaseScopeCards);
            releasePlan.scopes.forEach((scope, scopeIndex) => {
                const metrics = calculateReleaseScopeMetrics(releasePlan, scope.id);
                const calculated = metrics.completionPercent;
                const metricLabel = releasePlan.metricSemantics?.functionalCompletion.label
                    || 'Avanzamento funzionale nello scope';
                const readiness = summarizeScopeGateReadiness(releasePlan, scope.id);
                const gateCount = readiness.applicableGateCount
                    ? `${readiness.passedGateCount}/${readiness.applicableGateCount} gate superati`
                    : 'Nessun gate applicabile registrato';
                const progress = createElement('progress', {
                    attributes: {
                        max: 100,
                        value: calculated,
                        'aria-label': `${metricLabel}, ${scope.label}: ${calculated}%`
                    }
                });
                const breadth = metrics.breadthPercent === null
                    ? null
                    : createElement('div', { className: 'release-scope__breadth' }, [
                        createElement('span', {
                            text: releasePlan.metricSemantics.functionalCompletion.breadthLabel
                        }),
                        createElement('strong', { text: `${metrics.breadthPercent.toFixed(1)}%` })
                    ]);
                const previousScope = releasePlan.scopes[scopeIndex - 1];
                const inversionContributors = previousScope
                    ? releaseScopeInversionContributors(releasePlan, scope.id, previousScope.id)
                    : [];
                const inversionDetail = inversionContributors.length
                    ? createElement('details', { className: 'release-scope__contributors' }, [
                        createElement('summary', { text: 'Perché il completamento aumenta' }),
                        createElement('ul', {}, inversionContributors.map(workPackage => createElement('li', {
                            text: `${workPackage.title}: ${workPackage.completionPercent.toFixed(1)}% · peso ${workPackage.functionalWeight}`
                        })))
                    ])
                    : null;
                elements.releaseScopeCards.append(createElement('article', { className: 'release-scope' }, [
                    createElement('div', { className: 'release-scope__heading' }, [
                        createElement('div', {}, [
                            createElement('strong', { text: scope.label }),
                            createElement('span', { className: 'release-scope__version', text: scope.denominatorVersion })
                        ]),
                        createElement('span', { className: 'release-scope__percent', text: `${calculated.toFixed(1)}%` })
                    ]),
                    createElement('span', { className: 'release-scope__metric-label', text: metricLabel }),
                    progress,
                    breadth,
                    inversionDetail,
                    createElement('p', { className: 'muted', text: scope.perimeter }),
                    createElement('small', {
                        text: `${scope.status} · snapshot ${releaseDate(scope.lastReviewedAt, locale)}`
                    }),
                    itemComparisonNode(releasePlan, 'scope-metrics', scope.id),
                    createElement('div', { className: 'release-scope__readiness' }, [
                        createElement('span', { text: releasePlan.metricSemantics?.releaseReadiness.label || 'Readiness di rilascio' }),
                        releaseReadinessBadge(readiness.status),
                        createElement('small', { text: `${gateCount}. ${readiness.summary}` })
                    ])
                ]));
            });

            const metricSemantics = releasePlan.metricSemantics;
            setHidden(elements.releaseMetricSemantics, !metricSemantics);
            clear(elements.releaseMetricSemantics);
            if (metricSemantics) {
                const functionalCompletion = metricSemantics.functionalCompletion;
                const breadthText = functionalCompletion.breadthFormula
                    ? `${functionalCompletion.breadthLabel}: ${functionalCompletion.breadthFormula}`
                    : `Quota della Visione: ${functionalCompletion.visionShareFormula} Stato: ${functionalCompletion.visionShareStatus}.`;
                elements.releaseMetricSemantics.append(
                    createElement('strong', { text: 'Come leggere queste misure' }),
                    createElement('p', {
                        text: `${functionalCompletion.label}: ${functionalCompletion.formula} ${functionalCompletion.comparisonRule}`
                    }),
                    createElement('p', {
                        className: 'muted',
                        text: breadthText
                    }),
                    createElement('p', {
                        className: 'muted',
                        text: `${metricSemantics.releaseReadiness.rule} ${metricSemantics.releaseReadiness.blockingRule}`
                    }),
                    (() => {
                        const comparison = createElement('div', { className: 'release-section-comparison' });
                        renderReleaseSectionComparison(comparison, releasePlan, 'metric-semantics');
                        return comparison;
                    })()
                );
            }

            const releaseStatus = releasePlan.releaseStatus;
            setHidden(elements.releaseStatusPanel, !releaseStatus);
            if (releaseStatus) {
                renderReleaseSectionComparison(elements.releaseStatusComparison, releasePlan, 'release-status', {
                    showChanges: true
                });
                const totals = releasePlan.deliveryTotals?.revisedBaseline;
                elements.releaseStatusHeadline.textContent = releaseStatus.headline;
                elements.releaseFunctionalNote.textContent = releaseStatus.functionalCompletionNote;
                elements.releaseNextStep.textContent = `Prossimo passo: ${releaseStatus.nextStep}`;
                elements.releaseDeliveryTotals.textContent = totals
                    ? `${releaseHours(totals.remainingActiveHours, locale)} residue · ${releaseNumber(totals.remainingOperationalWeeksAtPlannedCapacity, locale)} settimane nette · Gantt ${releaseNumber(totals.ganttCalendarWeeks, locale)} settimane fino al ${releaseDate(totals.ganttEndDate, locale)} · ${releaseHours(totals.weeklyReserveHours, locale)} di riserva/settimana`
                    : '';
                elements.releaseDeliveryTotals.title = totals?.ganttRule || '';
                clear(elements.releaseStatusDetails);
                elements.releaseStatusDetails.append(
                    releaseSummaryList('Già utilizzabile', releaseStatus.availableNow),
                    releaseSummaryList('Parziale o dormiente', releaseStatus.partialOrDormant),
                    releaseSummaryList('Blocca il prossimo gate', releaseStatus.nextGateBlockers)
                );
            }

            const workPackageById = releaseWorkPackageMap();
            renderReleaseSectionComparison(elements.releaseCriticalComparison, releasePlan, 'critical-path', {
                showChanges: true
            });
            clear(elements.releaseCriticalPath);
            elements.releaseCriticalSummary.textContent = releasePlan.criticalPath.summary;
            releasePlan.criticalPath.workPackageIds.forEach(workPackageId => {
                const workPackage = workPackageById.get(workPackageId);
                if (!workPackage) return;
                const comparison = itemComparisonNode(releasePlan, 'work-packages', workPackage.id);
                elements.releaseCriticalPath.append(createElement('li', {
                    className: comparison ? 'critical-path__item critical-path__item--changed' : 'critical-path__item'
                }, [
                    releaseTargetLink(`delivery-${workPackage.id}`, workPackage.title),
                    releaseStatusBadge(workPackage.status),
                    createElement('strong', {
                        text: `Stato WP ${workPackage.completionPercent.toFixed(1)}%`,
                        title: `Snapshot ${releaseDate(workPackage.lastReviewedAt, locale)}`
                    }),
                    comparison
                        ? createElement('div', { className: 'critical-path__comparison' }, [comparison])
                        : null
                ]));
            });
            clear(elements.releaseCriticalBranches);
            (releasePlan.criticalPath.convergingBranches || []).forEach(branch => {
                const titles = branch.workPackageIds
                    .map(workPackageId => workPackageById.get(workPackageId)?.title)
                    .filter(Boolean);
                elements.releaseCriticalBranches.append(createElement('article', {}, [
                    createElement('strong', { text: branch.label }),
                    createElement('span', { text: titles.join(' · ') }),
                    createElement('small', { text: `Converge su ${branch.joinsAt}` })
                ]));
            });

            renderReleaseSectionComparison(elements.releaseForecastComparison, releasePlan, 'forecasts');
            clear(elements.releaseForecasts);
            releasePlan.forecasts.forEach(forecast => {
                elements.releaseForecasts.append(createElement('article', { className: 'forecast' }, [
                    createElement('strong', { text: forecast.label }),
                    createElement('dl', {}, [
                        createElement('dt', { text: 'Minimo teorico' }),
                        createElement('dd', { text: releaseDate(forecast.theoreticalDate, locale) }),
                        createElement('dt', { text: 'Realistico' }),
                        createElement('dd', {
                            text: `${releaseDate(forecast.realisticStart, locale)} – ${releaseDate(forecast.realisticEnd, locale)}`
                        }),
                        createElement('dt', { text: 'Prudenziale' }),
                        createElement('dd', {
                            text: `${releaseDate(forecast.prudentStart, locale)} – ${releaseDate(forecast.prudentEnd, locale)}`
                        })
                    ]),
                    createElement('small', { text: forecast.commitmentStatus }),
                    itemComparisonNode(releasePlan, 'forecasts', forecast.id)
                ]));
            });

            renderReleaseSectionComparison(elements.releaseWorkPackagesComparison, releasePlan, 'work-packages');
            const workPackageComparison = buildWorkPackageComparisonPresentation(releasePlan);
            elements.releaseWorkPackagesSummary.textContent = workPackageComparison?.summaryText
                || 'Un peso funzionale comune; gli scope cambiano per membership';
            clear(elements.releaseWorkPackages);
            releasePlan.workPackages.forEach(workPackage => {
                const comparisonChange = releaseComparisonChange(releasePlan, 'work-packages', workPackage.id);
                const title = createElement('div', { className: 'release-wp__title' }, [
                    createElement('strong', { text: workPackage.title })
                ]);
                if (comparisonChange) {
                    title.append(createElement('span', {
                        className: 'release-tag release-tag--change',
                        text: `Variato · ${comparisonChange.delta || 'stato aggiornato'}`
                    }));
                }
                const isPrimaryChain = (releasePlan.criticalPath.primaryChainWorkPackageIds || [])
                    .includes(workPackage.id);
                if (isPrimaryChain || (!releasePlan.releaseStatus && workPackage.criticalPath)) {
                    title.append(createElement('span', { className: 'release-tag', text: 'Percorso critico' }));
                }
                const refs = linkList(workPackageIssueLinks(releasePlan, workPackage));
                if (refs) title.append(refs);
                else if (workPackage.issueRefs.length) title.append(createElement('small', { text: workPackage.issueRefs.join(' · ') }));

                const progress = createElement('progress', {
                    attributes: {
                        max: 100,
                        value: workPackage.completionPercent,
                        'aria-label': `${workPackage.title}: ${workPackage.completionPercent}%`
                    }
                });
                const progressCell = createElement('div', { className: 'release-wp__progress' }, [
                    releaseStatusBadge(workPackage.status),
                    createElement('strong', { text: `${workPackage.completionPercent.toFixed(1)}%` }),
                    progress
                ]);
                const weights = workPackage.functionalWeight
                    ? [
                        `Peso funzionale: ${workPackage.functionalWeight}`,
                        `Scope: ${releasePlan.scopes
                            .filter(scope => scope.workPackageIds?.includes(workPackage.id))
                            .map(scope => scope.label)
                            .join(', ')}`
                    ].join(' · ')
                    : releasePlan.scopes
                        .filter(scope => workPackage.weights[scope.id] > 0)
                        .map(scope => `Peso interno ${scope.label}: ${workPackage.weights[scope.id]}/100`)
                        .join(' · ') || 'Fuori perimetro';
                const latestEvidence = workPackage.evidence.at(-1);
                const evidence = createElement('div', { className: 'release-wp__evidence' }, [
                    createElement('span', { text: weights }),
                    createElement('span', { text: latestEvidence?.summary || 'Nessuna evidenza registrata' }),
                    createElement('small', {
                        text: `${latestEvidence?.reference || '—'} · revisione ${releaseDate(workPackage.lastReviewedAt, locale)}`
                    })
                ]);

                const stateDetail = createElement('div', { className: 'release-wp__facts' }, [
                    createElement('p', {}, [
                        createElement('strong', { text: 'Stato reale' }),
                        createElement('span', { text: workPackage.currentStateSummary || workPackage.description })
                    ]),
                    workPackage.remainingWorkSummary
                        ? createElement('p', {}, [
                            createElement('strong', { text: 'Resta da fare' }),
                            createElement('span', { text: workPackage.remainingWorkSummary })
                        ])
                        : null,
                    workPackage.dependencySummary
                        ? createElement('p', {}, [
                            createElement('strong', { text: 'Dipendenze decisive' }),
                            createElement('span', { text: workPackage.dependencySummary })
                        ])
                        : null
                ]);

                const estimate = workPackage.deliveryEstimate;
                const estimateDetail = estimate
                    ? createElement('div', { className: 'release-wp__estimate' }, [
                        createElement('dl', {}, [
                            createElement('dt', { text: 'Profilo' }),
                            createElement('dd', { text: DELIVERY_PROFILE_LABELS[estimate.profile] || estimate.profile }),
                            createElement('dt', { text: 'Base' }),
                            createElement('dd', { text: ESTIMATE_BASIS_LABELS[estimate.estimateBasis] || estimate.estimateBasis }),
                            createElement('dt', { text: 'Coefficiente' }),
                            createElement('dd', {
                                text: estimate.initialCoefficient === estimate.appliedCoefficient
                                    ? `${estimate.appliedCoefficient.toFixed(2)}×`
                                    : `${estimate.initialCoefficient.toFixed(2)}× rif. · ${estimate.appliedCoefficient.toFixed(2)}× applicato`
                            }),
                            createElement('dt', { text: 'Confidenza' }),
                            createElement('dd', { text: CONFIDENCE_LABELS[estimate.confidence] || estimate.confidence }),
                            createElement('dt', { text: 'Residuo base' }),
                            createElement('dd', { text: releaseHours(estimate.remainingBaseHours, locale) }),
                            createElement('dt', { text: 'Residuo corretto' }),
                            createElement('dd', { text: releaseHours(estimate.correctedRemainingHours, locale) })
                        ]),
                        estimate.externalLeadTimes.length
                            ? createElement('small', {
                                text: `Lead time: ${estimate.externalLeadTimes.map(item => `${item.phase} ${item.minimumWeeks}/${item.realisticWeeks}/${item.prudentWeeks} sett.`).join(' · ')}`
                            })
                            : createElement('small', { text: 'Nessun lead time esterno separato.' })
                    ])
                    : createElement('span', { className: 'muted', text: 'Stima delivery non disponibile nel formato precedente.' });

                const row = createElement('tr', {
                    className: comparisonChange ? 'release-wp-row--changed' : '',
                    attributes: { id: `delivery-${workPackage.id}` }
                });
                row.append(
                    createElement('td', { attributes: { 'data-label': 'Work package' } }, [
                        title,
                        createElement('p', { text: workPackage.description }),
                        workPackage.productOutcome
                            ? createElement('p', { className: 'release-wp__outcome' }, [
                                createElement('strong', { text: 'Risultato concreto' }),
                                createElement('span', { text: workPackage.productOutcome })
                            ])
                            : null,
                        itemComparisonNode(releasePlan, 'work-packages', workPackage.id),
                        workPackageTopics(workPackage)
                    ]),
                    createElement('td', { attributes: { 'data-label': 'Stato funzionale' } }, [progressCell]),
                    createElement('td', { attributes: { 'data-label': 'Stato reale e residuo' } }, [stateDetail]),
                    createElement('td', { attributes: { 'data-label': 'Stima delivery' } }, [estimateDetail]),
                    createElement('td', { attributes: { 'data-label': 'Peso ed evidenza' } }, [evidence])
                );
                elements.releaseWorkPackages.append(row);
            });

            renderReleaseSectionComparison(elements.releaseActualComparison, releasePlan, 'actual-work', {
                showChanges: true
            });
            renderActualWorkLog(releasePlan, locale);

            renderReleaseSectionComparison(elements.releaseGatesComparison, releasePlan, 'gates');
            clear(elements.releaseGates);
            releasePlan.gates.forEach(gate => {
                const criteria = createElement('ul');
                gate.criteria.forEach(item => criteria.append(createElement('li', { text: item })));
                const details = createElement('details', {
                    className: 'release-detail', attributes: { id: `gate-card-${gate.id}` }
                }, [
                    createElement('summary', { attributes: { id: `delivery-${gate.id}` } }, [
                        createElement('span', { text: gate.title }),
                        releaseStatusBadge(gate.status)
                    ]),
                    criteria,
                    workPackageTargets(gate.workPackageIds),
                    createElement('small', {
                        text: `${gate.owner} · revisione ${releaseDate(gate.lastReviewedAt, locale)}`
                    })
                ]);
                elements.releaseGates.append(details);
            });

            const forecastById = new Map(releasePlan.forecasts.map(forecast => [forecast.id, forecast]));
            const gateById = new Map(releasePlan.gates.map(gate => [gate.id, gate]));
            renderReleaseSectionComparison(elements.releaseMilestonesComparison, releasePlan, 'milestones');
            clear(elements.releaseMilestones);
            releasePlan.milestones.forEach(milestone => {
                const forecast = forecastById.get(milestone.forecastId);
                elements.releaseMilestones.append(createElement('article', {
                    className: 'milestone', attributes: { id: `milestone-card-${milestone.id}` }
                }, [
                    createElement('div', {}, [
                        createElement('strong', { text: milestone.title }),
                        createElement('p', { text: milestone.description }),
                        workPackageTargets(milestone.workPackageIds),
                        milestone.gateIds.length ? createElement('div', { className: 'delivery-links' }, [
                            createElement('strong', { text: 'Gate collegati e relativi work package' }),
                            createElement('ul', {}, milestone.gateIds.map(id => createElement('li', {}, [
                                releaseTargetLink(`delivery-${id}`, gateById.get(id).title)
                            ])))
                        ]) : null
                    ]),
                    releaseStatusBadge(milestone.status),
                    forecast
                        ? createElement('small', {
                            text: `Finestra realistica: ${releaseDate(forecast.realisticStart, locale)} – ${releaseDate(forecast.realisticEnd, locale)}`
                        })
                        : null
                ]));
            });

            renderReleaseSectionComparison(elements.releaseHistoryComparison, releasePlan, 'history', {
                showChanges: true
            });
            clear(elements.releaseHistory);
            const historyEntries = [
                ...releasePlan.changeHistory.map(change => ({
                    date: change.date,
                    title: change.kind,
                    summary: change.summary,
                    detail: [change.from && `Da: ${change.from}`, change.to && `A: ${change.to}`].filter(Boolean).join(' · ')
                })),
                ...releasePlan.scopeChanges.map(change => ({
                    date: change.date,
                    title: `Perimetro ${change.scopeId}`,
                    summary: change.change,
                    detail: `${change.fromVersion} → ${change.toVersion} · ${change.denominatorImpact}`
                }))
            ].sort((left, right) => right.date.localeCompare(left.date));
            historyEntries.forEach(entry => {
                elements.releaseHistory.append(createElement('article', {}, [
                    createElement('time', { text: releaseDate(entry.date, locale), attributes: { datetime: entry.date } }),
                    createElement('div', {}, [
                        createElement('strong', { text: entry.title }),
                        createElement('p', { text: entry.summary }),
                        entry.detail ? createElement('small', { text: entry.detail }) : null
                    ])
                ]));
            });
        }

        function renderOverview() {
            const locale = currentDatabase.metadata.locale;
            elements.appTitle.textContent = currentDatabase.plan.title;
            elements.appDescription.textContent = currentDatabase.plan.description
                || currentDatabase.metadata.description
                || 'Organizza moduli, argomenti e disponibilità in un percorso sostenibile.';
            document.title = `${currentDatabase.plan.title} · Learning Path Planner`;

            elements.totalDuration.textContent = formatDuration(currentSchedule.totalMinutes);
            elements.totalWeeks.textContent = `${currentSchedule.totalWeeks} sett.`;
            elements.moduleCount.textContent = String(currentSchedule.modules.length);
            elements.weeklyCapacity.textContent = formatDuration(currentSchedule.baseCapacityMinutes);
            elements.endDate.textContent = formatDate(currentSchedule.endDate, locale, { year: true });
            elements.planPeriod.textContent = `${formatDate(currentSchedule.startDate, locale, { year: true })} — ${formatDate(currentSchedule.endDate, locale, { year: true })}`;

            const warnings = [...currentSchedule.warnings, ...(plannerStore.status.warnings || [])];
            clear(elements.plannerWarnings);
            setHidden(elements.plannerWarnings, warnings.length === 0);
            if (warnings.length) {
                const list = createElement('ul');
                warnings.forEach(warning => list.append(createElement('li', { text: warning })));
                elements.plannerWarnings.append(list);
            }
        }

        function linkList(links) {
            if (!links.length) return null;
            return createElement('span', { className: 'reference-links' }, links.map(link =>
                createElement('a', {
                    text: link.label,
                    attributes: { href: link.href, target: '_blank', rel: 'noopener noreferrer' }
                })
            ));
        }

        function focusDestination(target, options) {
            if (!target.matches('a, button, summary, [tabindex]')) target.tabIndex = -1;
            target.focus({ preventScroll: true });
            target.scrollIntoView(options);
        }

        function followReleaseTarget(target) {
            for (let parent = target.parentElement; parent; parent = parent.parentElement) {
                if (parent.matches('details')) parent.open = true;
            }
            focusDestination(target, { block: 'start', inline: 'nearest' });
        }

        function currentReleaseAnchor() {
            try { return decodeURIComponent(location.hash.slice(1)); }
            catch { return ''; }
        }

        function captureReleaseLocation(anchor, source) {
            return {
                databaseId: historyDatabaseId, anchor,
                moduleId: selectedModuleId, weekIndex: selectedWeekIndex,
                actualWeek: selectedActualWeekStart, activityId: selectedActualActivityId, ganttOrigin,
                focusId: source?.closest('[id]')?.id,
                focusLink: source?.closest('a[href^="#"]')?.getAttribute('href'),
                navOpen: elements.sectionNavToggle.getAttribute('aria-expanded') === 'true',
                pageScroll: [scrollX, scrollY],
                ganttScroll: [elements.ganttTable.scrollLeft, elements.ganttTable.scrollTop]
            };
        }

        function saveReleaseHistory(locationState, method, hash) {
            try {
                history[method]({ ...history.state, [releaseHistoryKey]: locationState }, '', hash);
            } catch (error) {
                if (error.name !== 'SecurityError') throw error;
            }
        }

        function visitReleaseLocation(anchor, source, reveal) {
            if (!historyDatabaseId) return reveal();
            const origin = captureReleaseLocation(currentReleaseAnchor(), source);
            reveal();
            const destination = captureReleaseLocation(anchor, document.activeElement);
            const sameDestination = ['anchor', 'moduleId', 'weekIndex', 'actualWeek', 'activityId', 'ganttOrigin']
                .every(key => origin[key] === destination[key]);
            if (!sameDestination) saveReleaseHistory(origin, 'replaceState');
            saveReleaseHistory(destination, sameDestination ? 'replaceState' : 'pushState', `#${encodeURIComponent(anchor)}`);
        }

        function updateReleaseWeekHistory() {
            if (historyDatabaseId && history.state?.[releaseHistoryKey]?.databaseId === historyDatabaseId) {
                saveReleaseHistory(captureReleaseLocation(currentReleaseAnchor(), document.activeElement), 'replaceState');
            }
        }

        function restoreReleaseLocation(saved) {
            if (!historyDatabaseId) return;
            if (saved?.databaseId === historyDatabaseId) {
                selectedModuleId = saved.moduleId && currentSchedule.modules.some(module => module.id === saved.moduleId && module.weeks)
                    ? saved.moduleId : null;
                selectedWeekIndex = Number.isSafeInteger(saved.weekIndex) ? Math.max(0, saved.weekIndex) : 0;
                selectedActualWeekStart = currentSchedule.actualWeeks.some(week => week.startDate === saved.actualWeek)
                    ? saved.actualWeek : null;
                selectedActualActivityId = selectedActualWeekStart ? saved.activityId : null;
                ganttOrigin = (selectedModuleId || selectedActualWeekStart) && ganttButtons.has(saved.ganttOrigin)
                    ? saved.ganttOrigin : null;
                renderSelectedWeek();
                refreshSectionNavigation();
                elements.sectionNavToggle.setAttribute('aria-expanded', String(saved.navOpen));
                const container = saved.focusId && document.getElementById(saved.focusId);
                const source = saved.focusLink && container
                    ? [...container.querySelectorAll('a[href^="#"]')].find(link => link.getAttribute('href') === saved.focusLink)
                    : container;
                const target = source && !source.closest('.hidden') ? source : document.getElementById(saved.anchor);
                if (target && !target.closest('.hidden')) {
                    followReleaseTarget(target.closest('summary') || target);
                    elements.ganttTable.scrollTo(...saved.ganttScroll);
                    window.scrollTo(...saved.pageScroll);
                    return;
                }
            }

            // A copied fragment may arrive without a browser-history entry.
            const anchor = currentReleaseAnchor();
            const target = document.getElementById(anchor);
            if (target && !target.closest('.hidden')) {
                followReleaseTarget(target.closest('summary') || target);
                return;
            }
            const topics = currentTopicNavigation.topics;
            const planned = anchor.startsWith('planned-topic-') && topics.get(anchor.slice('planned-topic-'.length));
            if (planned?.planned) {
                openTopicLocation(planned, 'planned');
                return;
            }
            const historical = anchor.startsWith('actual-') && [...topics.values()].find(topic =>
                topic.history && actualTopicTarget(topic.history) === anchor);
            if (historical) openTopicLocation(historical, 'history');
            else if (anchor) focusDestination(elements.ganttTitle, { block: 'start' });
        }

        function releaseTargetLink(id, title, action = null) {
            const link = createElement('a', { text: title, attributes: { href: `#${id}` } });
            link.addEventListener('click', event => {
                if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                const target = document.getElementById(id);
                if (!action && !target) return;
                event.preventDefault();
                visitReleaseLocation(id, link, () => {
                    if (action) action();
                    else followReleaseTarget(target);
                });
            });
            return link;
        }

        function workPackageTargets(ids, label = 'Work package') {
            const workPackages = releaseWorkPackageMap();
            const links = [...new Set(ids || [])].flatMap(id => {
                const wp = workPackages.get(id);
                return wp ? [createElement('li', {}, [releaseTargetLink(`delivery-${id}`, wp.title)])] : [];
            });
            return links.length ? createElement('div', { className: 'delivery-links' }, [
                createElement('strong', { text: label }),
                createElement('ul', {}, links)
            ]) : null;
        }

        function openTopicLocation(topic, type) {
            const location = topic[type];
            if (type === 'planned') {
                selectedModuleId = topic.moduleId;
                selectedWeekIndex = location.weekIndex;
                selectedActualWeekStart = null;
                selectedActualActivityId = null;
                const key = currentDatabase.releasePlan?.ganttHistory
                    ? 'planned:' + topic.id + ':' + location.weekIndex : 'module:' + topic.moduleId;
                openGanttWeek(key, `planned-topic-${topic.id}`);
            } else {
                selectedModuleId = null;
                selectedActualWeekStart = location.weekStart;
                selectedActualActivityId = location.activityId || null;
                const target = actualTopicTarget(location);
                openGanttWeek(location.activityId ? `actual:${location.activityId}` : null, target);
            }
        }

        function actualTopicTarget(history) {
            return history.entryId ? `actual-entry-${history.entryId}-${history.date}` : `actual-activity-${history.activityId}`;
        }

        function topicLocationLinks(topic) {
            const links = [];
            if (topic.planned) links.push(releaseTargetLink(`planned-topic-${topic.id}`,
                `Settimana ${topic.planned.weekIndex + 1} del modulo`, () => openTopicLocation(topic, 'planned')));
            if (topic.history) {
                links.push(releaseTargetLink(actualTopicTarget(topic.history), topic.history.entryId ? 'Intervallo attestato' : 'Attività storica riconciliata',
                    () => openTopicLocation(topic, 'history')));
            }
            return links.length
                ? createElement('ul', { className: 'topic-locations' }, links.map(link => createElement('li', {}, [link])))
                : createElement('small', { text: topic.completed
                    ? 'Completata · nessuna registrazione datata associata'
                    : 'Senza collocazione attestata o futura' });
        }

        function workPackageTopics(wp) {
            const topics = [...new Set(wp.topicIds)].map(id => currentTopicNavigation.topics.get(id)).filter(Boolean);
            if (!topics.length) {
                return createElement('small', { className: 'delivery-topics', text: 'Nessuna attività nel Gantt' });
            }
            return createElement('details', { className: 'delivery-topics' }, [
                createElement('summary', { text: `Attività collegate (${topics.length})` }),
                createElement('ul', {}, topics.map(topic => createElement('li', {}, [
                    releaseTargetLink(`topic-index-${topic.id}`, topic.title),
                    topicLocationLinks(topic)
                ])))
            ]);
        }

        function renderReleaseTopicIndex() {
            const hasRelease = Boolean(currentDatabase.releasePlan);
            setHidden(elements.releaseTopicIndex, !hasRelease);
            clear(elements.releaseTopicIndexContent);
            if (!hasRelease) return;
            for (const module of currentDatabase.plan.modules) {
                if (!module.topics.length) continue;
                const list = createElement('ul', { className: 'release-topic-index__items' });
                for (const t of module.topics) {
                    const topic = currentTopicNavigation.topics.get(t.id);
                    list.append(createElement('li', {
                        attributes: { id: `topic-index-${topic.id}`, 'data-topic-id': topic.id }
                    }, [
                        createElement('strong', { text: topic.title }),
                        workPackageTargets(topic.workPackageIds, topic.workPackageIds.length > 1 ? 'Attività condivisa tra work package' : 'Work package'),
                        topic.workPackageIds.length ? null : createElement('small', { text: 'Nessun work package attestato' }),
                        linkList(topicIssueLinks(currentDatabase.releasePlan, topic.id)),
                        topicLocationLinks(topic)
                    ]));
                }
                elements.releaseTopicIndexContent.append(createElement('details', { className: 'release-topic-index__module' }, [
                    createElement('summary', { text: module.title }), list
                ]));
            }
        }

        function renderReleaseGuideSection(id, section) {
            const content = section.cases ? section.cases.map(story =>
                createElement('div', { className: 'release-guide__example release-guide__case' }, [
                    createElement('h4', { text: story.title }),
                    createElement('p', { text: story.need }),
                    createElement('ol', {}, story.steps.map(step => createElement('li', { text: step }))),
                    createElement('p', {}, [
                        createElement('strong', { text: 'Esito: ' }),
                        createElement('span', { text: story.result })
                    ])
                ])) : [
                createElement('div', { className: 'release-guide__explanation' }, [
                    createElement('p', { className: 'release-guide__question', text: section.question }),
                    ...section.explanation.map(text => createElement('p', { text }))
                ]),
                createElement('div', { className: 'release-guide__example' }, [
                    createElement('h4', { text: `Prova così: ${section.example.title}` }),
                    createElement('ol', {}, section.example.steps.map(step => createElement('li', { text: step })))
                ])
            ];
            const panel = createElement('details', {
                className: 'release-guide__section',
                attributes: { id: `guide-${id}`, name: 'release-guide-sections' }
            }, [
                createElement('summary', {}, [createElement('h3', { text: section.title })]),
                ...content
            ]);
            panel.addEventListener('toggle', () => {
                if (panel.open) elements.releaseGuideSection.value = id;
            });
            return panel;
        }

        function openReleaseGuide() {
            const sectionRows = Object.entries(releaseGuide).filter(([id]) => {
                const section = document.getElementById(id);
                return section && (id === 'weekDetail' || !section.closest('.hidden'));
            });
            sectionRows.push(['useCases', releaseGuideCases]);
            elements.releaseGuideSection.replaceChildren(...sectionRows.map(([id, section]) =>
                createElement('option', { value: id, text: section.title })));
            const panels = sectionRows.map(([id, section]) => renderReleaseGuideSection(id, section));
            if (panels.length) panels[0].open = true;
            elements.releaseGuideContent.replaceChildren(...panels);
            elements.releaseGuideDialog.showModal();
            elements.releaseGuideContent.scrollTop = 0;
        }

        function installReleaseGuide() {
            for (const link of elements.sectionNav.querySelectorAll('a[href^="#"]')) {
                const id = link.hash.slice(1);
                const definition = releaseGuide[id];
                if (!definition) continue;
                const { title, tooltip } = definition;
                const tip = `section-tip-${id}`;
                const info = createElement('button', {
                    className: 'section-nav__info', type: 'button', text: 'ⓘ',
                    attributes: { 'aria-label': `Informazioni: ${title}`, 'aria-describedby': tip, 'aria-expanded': 'false' }
                });
                const row = createElement('div', { className: 'section-nav__item' });
                link.replaceWith(row);
                row.append(link, info, createElement('span', {
                    className: 'section-nav__tip', text: tooltip, attributes: { id: tip, role: 'tooltip' }
                }));
                info.addEventListener('click', () => {
                    info.removeAttribute('data-dismissed');
                    info.setAttribute('aria-expanded', String(info.getAttribute('aria-expanded') !== 'true'));
                });
                const dismiss = () => {
                    info.setAttribute('aria-expanded', 'false');
                    info.setAttribute('data-dismissed', '');
                };
                info.addEventListener('keydown', event => {
                    if (event.key !== 'Escape') return;
                    event.stopPropagation();
                    dismiss();
                });
                for (const event of ['blur', 'pointerleave']) info.addEventListener(event, () => {
                    if (event === 'blur') info.setAttribute('aria-expanded', 'false');
                    info.removeAttribute('data-dismissed');
                });
            }

            elements.releaseGuideButton.addEventListener('click', openReleaseGuide);
            elements.releaseGuideJump.addEventListener('click', () => {
                const panel = document.getElementById(`guide-${elements.releaseGuideSection.value}`);
                if (!panel) return;
                panel.open = true;
                focusDestination(panel.querySelector('summary'), { block: 'start', inline: 'nearest' });
            });
            elements.releaseGuideDialog.addEventListener('close', () => {
                const button = elements.releaseGuideButton;
                (button.offsetParent ? button : elements.sectionNavToggle).focus({ preventScroll: true });
            });
        }

        function refreshSectionNavigation() {
            const hasRelease = Boolean(currentDatabase.releasePlan);
            elements.releaseGuideButton.hidden = !hasRelease;
            for (const link of elements.sectionNav.querySelectorAll('a[href^="#"]')) {
                const target = document.getElementById(link.hash.slice(1));
                (link.closest('.section-nav__item') || link).hidden = !target || Boolean(target.closest('.hidden'));
                const info = link.nextElementSibling;
                if (info) info.hidden = !hasRelease;
            }
        }

        function returnToGantt() {
            const target = ganttButtons.get(ganttOrigin) || elements.ganttTitle;
            ganttOrigin = null;
            selectedModuleId = null;
            selectedActualWeekStart = null;
            selectedActualActivityId = null;
            renderSelectedWeek();
            refreshSectionNavigation();
            focusDestination(target, { block: 'center', inline: 'nearest' });
        }

        function openGanttWeek(key, targetId = null) {
            ganttOrigin = key;
            renderSelectedWeek();
            refreshSectionNavigation();
            const target = (targetId && document.getElementById(targetId)) || elements.weekDetail.querySelector('h2');
            if (target) followReleaseTarget(target);
        }

        function weekDetailActions() {
            const close = createElement('button', {
                className: 'icon-button',
                type: 'button',
                text: '×',
                attributes: { id: 'closeWeekDetail', 'aria-label': 'Chiudi dettaglio' }
            });
            const closeDetail = event => {
                const target = ganttButtons.get(ganttOrigin) || elements.ganttTitle;
                visitReleaseLocation(target.id, event.currentTarget, returnToGantt);
            };
            close.addEventListener('click', closeDetail);
            if (!ganttOrigin) return close;
            const back = createElement('button', {
                className: 'button button--ghost', type: 'button', text: 'Torna al Gantt', attributes: { id: 'returnToGantt' }
            });
            back.addEventListener('click', closeDetail);
            return createElement('div', { className: 'week-detail__actions' }, [back, close]);
        }

        function createGanttTrack(months, totalDays, isAxis = false) {
            const track = createElement('div', {
                className: isAxis ? 'gantt__track gantt__track--axis' : 'gantt__track',
                attributes: isAxis ? {} : { role: 'cell' }
            });
            if (isAxis) months.forEach(month => {
                const label = createElement('span', {
                    className: 'gantt__month-label',
                    title: month.fullLabel,
                    attributes: { role: 'img', 'aria-label': month.fullLabel }
                }, [
                    createElement('span', { className: 'gantt__month-full', text: month.displayLabel, attributes: { 'aria-hidden': 'true' } }),
                    createElement('span', { className: 'gantt__month-compact', text: month.compactLabel, attributes: { 'aria-hidden': 'true' } })
                ]);
                label.style.left = `${month.offsetDays / totalDays * 100}%`;
                label.style.width = `${month.durationDays / totalDays * 100}%`;
                track.append(label);
            });
            months.slice(1).forEach(month => {
                const line = createElement('span', {
                    className: 'gantt__month-line',
                    attributes: { 'aria-hidden': 'true' }
                });
                line.style.left = `${month.offsetDays / totalDays * 100}%`;
                track.append(line);
            });
            return track;
        }

        function reconciliationKindLabel(kind) {
            return {
                planned: 'Attività prevista',
                anticipated: 'Anticipo di attività futura',
                added: 'Attività aggiunta',
                added_and_anticipated: 'Attività aggiunta e anticipo'
            }[kind] || 'Attività svolta';
        }

        function reconciliationEvidenceBadge(activity) {
            return createElement('span', {
                className: `release-evidence-badge${activity.evidenceVerified ? ' release-evidence-badge--verified' : ''}`,
                text: `${activity.evidenceVerified ? '✓ ' : ''}${activity.evidenceLabel}`,
                title: activity.evidenceVerified
                    ? 'Attività conclusa con evidenze finali collegate e verificate.'
                    : 'Manca una prova finale chiusa oppure l’attività non è ancora conclusa.'
            });
        }

        const ganttStates = {
            shared: 'Pianificata su un’altra riga',
            planned: 'Pianificata', rescheduled: 'Attività ripianificata', partial: 'Attività in parte documentata',
            in_progress: 'In corso', complete: 'Completata', unverified: 'Esito non documentato',
            not_executed: 'Non svolta', suspended: 'Sospesa', cancelled: 'Annullata', deferred: 'Rinviata'
        };

        function ganttActivityBadge(activity, chain) {
            if (!activity) return null;
            const completed = chain ? chain.outcome === 'complete' : activity.evidenceVerified;
            const status = activity.status === 'complete' ? 'unverified' : activity.status;
            const label = chain ? reviewLabel(chain.outcome) : ganttStates[status];
            return createElement('span', {
                className: 'release-evidence-badge' + (completed ? ' release-evidence-badge--verified' : ''),
                text: completed ? '✓ Attività completata' : label || ganttStates.unverified
            });
        }

        function reviewLabel(outcome) {
            if (outcome === 'deferred') return 'Da pianificare';
            if (outcome === 'unverified') return 'Chiusura da verificare';
            return outcome === 'partial' ? ganttStates.partial : 'Riesame · ' + ganttStates[outcome];
        }

        function barDates(bar) {
            const date = value => formatDate(value, currentDatabase.metadata.locale, { year: true });
            return date(bar.startDate) + ' – ' + date(bar.endDate);
        }

        function barDescription(row, bar) {
            if (bar.targetKey) {
                return [bar.title, barDates(bar), ganttStates.shared,
                    'Ore conteggiate solo sulla riga ' + bar.ownerTitle, 'Vai a ' + bar.ownerTitle].join('\n');
            }
            const previous = bar.previous;
            const next = row.bars.filter(b => b.previous === bar);
            const activity = bar.activity;
            const lines = [bar.title, barDates(bar), ganttStates[bar.status] || bar.status];
            if (activity) lines.push('Periodo storico · ' + reconciliationKindLabel(activity.kind));
            if (bar.plannedMinutes != null) lines.push('Previste: ' + formatDuration(bar.plannedMinutes));
            if (bar.recognizedMinutes != null) lines.push('Riconosciute: ' + formatDuration(bar.recognizedMinutes));
            if (bar.remainingMinutes != null) lines.push('Residuo a fine periodo: ' + formatDuration(bar.remainingMinutes));
            if (activity) lines.push('Tempo coperto: ' + formatElapsedSeconds(activity.dailyUnionElapsedSeconds));
            if (row.chain) {
                if (activity) lines.push('Stato originario: ' + ganttStates[activity.status]);
                const review = bar.completedInPeriod ? 'Completata in questo periodo'
                    : activity && row.chain.outcome === 'complete' && bar.status !== 'complete'
                        ? 'Attività completata, chiusura non attestata in questo periodo'
                        : ['deferred', 'unverified'].includes(row.chain.outcome)
                            ? reviewLabel(row.chain.outcome) : ganttStates[row.chain.outcome];
                lines.push('Riesame: ' + review, 'Motivo: ' + row.chain.note);
                lines.push('Riferimento del riesame: ' + row.chain.evidence);
            } else if (activity) {
                lines.push(activity.summary);
                if (activity.verificationEvidenceIds.length) {
                    lines.push('Riferimenti: ' + activity.verificationEvidenceIds.join(', '));
                }
            }
            if (previous) lines.push((bar.status === 'rescheduled' ? 'Riprende da ' : 'Periodo precedente: ') + barDates(previous));
            for (const pass of next) lines.push('Periodo successivo: ' + barDates(pass));
            return lines.join('\n');
        }

        function hideGanttTooltip() {
            elements.ganttTooltip.hidden = true;
        }

        function showGanttTooltip(button) {
            const tip = elements.ganttTooltip;
            tip.textContent = button.getAttribute('aria-label');
            tip.hidden = false;
            const rect = button.getBoundingClientRect();
            const left = Math.max(8, Math.min(rect.left, innerWidth - tip.offsetWidth - 8));
            const top = rect.top > tip.offsetHeight + 12 ? rect.top - tip.offsetHeight - 8 : rect.bottom + 8;
            tip.style.left = left + 'px';
            tip.style.top = Math.max(8, Math.min(top, innerHeight - tip.offsetHeight - 8)) + 'px';
        }

        document.addEventListener('keydown', event => {
            if (event.key === 'Escape') hideGanttTooltip();
        });
        window.addEventListener('resize', hideGanttTooltip);
        document.addEventListener('scroll', event => {
            if (event.target !== elements.ganttTooltip) hideGanttTooltip();
        }, true);

        function openChainBar(bar, button) {
            hideGanttTooltip();
            if (bar.targetKey) {
                const target = ganttButtons.get(bar.targetKey);
                visitReleaseLocation(target.id, button, () => followReleaseTarget(target));
                return;
            }
            visitReleaseLocation('weekDetail', button, () => {
                if (bar.topic) {
                    selectedActualWeekStart = selectedActualActivityId = null;
                    selectedModuleId = bar.moduleId;
                    selectedWeekIndex = bar.weekIndex;
                } else {
                    const ids = new Set(bar.activity.entryIds);
                    const first = currentDatabase.releasePlan.actualWorkLog.entries
                        .filter(entry => ids.has(entry.id)).map(entry => entry.date).sort()[0];
                    const week = currentSchedule.actualWeeks.find(w => w.startDate <= first && first <= w.endDate);
                    selectedModuleId = null;
                    selectedActualWeekStart = week?.startDate;
                    selectedActualActivityId = bar.activity.id;
                }
                openGanttWeek(bar.key);
            });
        }

        function createChainTrack(row, months, totalDays, startDate) {
            const track = createGanttTrack(months, totalDays);
            track.classList.add('chain-track');
            // Keep short or coincident periods separately focusable without moving their start date.
            const lanes = [];
            const ends = new Map();
            row.bars.concat(row.references).forEach((bar, index) => {
                const left = daysBetween(startDate, bar.startDate) / totalDays * 100;
                const width = (daysBetween(bar.startDate, bar.endDate) + 1) / totalDays * 100;
                const lastEnd = ends.get(bar.previous);
                let lane = lanes.findIndex(end => end <= left);
                if (lane === -1) lane = lanes.length;
                lanes[lane] = Math.max(left + width, left + 3000 / Math.max(300, Math.min(800, totalDays * 1.52)));
                if (lastEnd != null && left - lastEnd > 3 && !row.bars.slice(0, index).some(b => b.previous === bar.previous)) {
                    const arrow = createElement('span', { className: 'chain-arrow', text: '→', attributes: { 'aria-hidden': 'true' } });
                    arrow.style.left = lastEnd + '%';
                    arrow.style.width = (left - lastEnd) + '%';
                    track.append(arrow);
                }
                ends.set(bar, lanes[lane]);
                const button = createElement('button', {
                    type: 'button', className: 'gantt__bar chain-bar chain-bar--' + bar.status,
                    attributes: { id: 'gantt-origin-' + bar.key, 'aria-label': barDescription(row, bar) }
                });
                button.style.left = 'min(' + left + '%, 100% - 24px)';
                button.style.top = (5 + lane * 32) + 'px';
                button.style.width = width + '%';
                button.addEventListener('mouseenter', () => showGanttTooltip(button));
                button.addEventListener('focus', () => showGanttTooltip(button));
                button.addEventListener('blur', hideGanttTooltip);
                button.addEventListener('mouseleave', hideGanttTooltip);
                button.addEventListener('click', () => openChainBar(bar, button));
                ganttButtons.set(bar.key, button);
                track.append(button);
            });
            track.style.height = (lanes.length * 32 + 3) + 'px';
            return track;
        }

        function renderChainRows(view, months, totalDays) {
            const { comparable } = view;
            const delta = comparable.reduce((n, b) => n + b.recognizedMinutes - b.plannedMinutes, 0);
            const diff = comparable.length
                ? (delta > 0 ? '+' : delta < 0 ? '−' : '') + formatDuration(Math.abs(delta)) + ' su ' + comparable.length + ' periodi confrontabili'
                : 'nessun periodo confrontabile';
            elements.ganttVariance.replaceChildren(
                createElement('strong', { text: 'Scostamenti del Gantt' }),
                createElement('p', { text: 'Parziali: ' + view.partial + ' · Esito non documentato: ' + view.unverified +
                    ' · Residui senza data: ' + view.undated + ' · Attività ripianificate: ' + view.replannedCount +
                    ' (' + formatDuration(view.replannedMinutes) + ' di lavoro futuro, già nel piano).' }),
                createElement('p', { text: 'Ore riconosciute meno previste: ' + diff +
                    '. Ore spostate e ritardo medio non determinabili senza una scadenza e una quota originarie confrontabili. Nessuno slittamento del rilascio dedotto.' })
            );
            elements.ganttLegend.replaceChildren(...['partial', 'complete', 'planned', 'rescheduled', 'shared', 'unverified'].map(status =>
                createElement('span', { className: 'chain-bar--' + status, text: ganttStates[status] })));
            for (const row of view.rows) {
                const { chain, bars } = row;
                const planned = bars.filter(b => b.topic);
                const wpIds = row.topics.flatMap(t => t.workPackageIds);
                for (const b of bars) {
                    if (b.activity) wpIds.push(...currentTopicNavigation.activities.get(b.activity.id).workPackageIds);
                }
                const label = createElement('div', { attributes: { role: 'cell' } }, [
                    createElement('strong', { className: 'gantt__module-title', text: row.title }),
                    ganttActivityBadge(bars[0].activity, chain),
                    workPackageTargets(wpIds),
                    linkList([...new Map(row.topics.flatMap(t => topicIssueLinks(currentDatabase.releasePlan, t.id))
                        .map(link => [link.href, link])).values()])
                ]);
                if (chain) {
                    const review = createElement('details', { className: 'gantt__wp-snapshot' }, [
                        createElement('summary', { text: chain.outcome === 'partial' ? 'Da verificare' : 'Esito e riferimenti' }),
                        createElement('p', { text: chain.note }), createElement('p', { text: chain.evidence })
                    ]);
                    for (const id of chain.relatedActivityIds) {
                        const activity = currentSchedule.actualActivities.find(a => a.id === id);
                        review.append(releaseTargetLink('gantt-origin-actual:' + id, activity.title));
                    }
                    for (const id of chain.relatedTopicIds) {
                        const target = view.byTopic.get(id);
                        if (row.references.some(ref => ref.targetKey === target?.key)) continue;
                        review.append(releaseTargetLink(target ? 'gantt-origin-' + target.key : 'topic-index-' + id,
                            currentTopicNavigation.topics.get(id).title));
                    }
                    for (const ref of row.references) {
                        label.append(createElement('small', { text: 'Ore conteggiate solo sulla riga ' + ref.ownerTitle }),
                            releaseTargetLink('gantt-origin-' + ref.targetKey, 'Vai a ' + ref.ownerTitle + ' · ' + barDates(ref)));
                    }
                    label.append(review);
                }
                const effort = createElement('div', { attributes: { role: 'cell' } });
                const dates = createElement('div', { attributes: { role: 'cell' } });
                if (planned.length) effort.append(createElement('strong', {
                    text: formatDuration(planned.reduce((sum, b) => sum + b.plannedMinutes, 0)) +
                        (chain?.outcome === 'deferred' ? ' solo per perimetro e stima'
                            : chain?.outcome === 'unverified' ? ' solo per verifica' : ' residue')
                }));
                for (const b of bars) {
                    if (b.activity) effort.append(createElement('small', {
                        text: formatElapsedSeconds(b.activity.dailyUnionElapsedSeconds) + ' coperto'
                    }));
                    dates.append(createElement('small', { text: barDates(b) }));
                }
                for (const ref of row.references) dates.append(createElement('small', {
                    text: ganttStates.shared + ' · ' + barDates(ref)
                }));
                elements.ganttRows.append(createElement('div', {
                    className: 'gantt__row chain-row', attributes: { role: 'row', id: 'chain-' + row.id }
                }, [label, effort, dates, createChainTrack(row, months, totalDays, view.startDate)]));
            }
        }

        function renderGantt() {
            hideGanttTooltip();
            const view = buildGanttChains(currentDatabase, currentSchedule, currentTopicNavigation);
            setHidden(elements.ganttVariance, !view);
            setHidden(elements.ganttLegend, !view);
            elements.ganttTable.querySelector('[role="columnheader"]').textContent = view ? 'Attività' : 'Modulo';
            clear(elements.ganttRows);
            ganttButtons.clear();
            renderReleaseSectionComparison(elements.ganttComparison, currentDatabase.releasePlan, 'gantt');
            const modules = getVisibleGanttModules(currentSchedule);
            const empty = modules.length === 0 && currentSchedule.actualActivities.length === 0;
            setHidden(elements.ganttEmpty, !empty);
            setHidden(elements.ganttTable, empty);
            if (empty) return;

            const range = view || currentSchedule;
            const totalDays = Math.max(1, daysBetween(range.startDate, range.endDate) + 1);
            const locale = currentDatabase.metadata.locale;
            const months = getTimelineMonths(range.startDate, range.endDate, locale);
            elements.ganttTable.style.setProperty('--timeline-min', `${Math.max(300, Math.min(800, totalDays * 1.52))}px`);
            elements.ganttTimeline.replaceChildren(createGanttTrack(months, totalDays, true));
            if (view) return renderChainRows(view, months, totalDays);

            currentSchedule.actualActivities.forEach(activity => {
                const track = createGanttTrack(months, totalDays);
                const left = daysBetween(currentSchedule.startDate, activity.startDate) / totalDays * 100;
                const width = (daysBetween(activity.startDate, activity.endDate) + 1) / totalDays * 100;
                const bar = createElement('button', {
                    className: `gantt__bar gantt__bar--actual gantt__bar--${activity.kind}`,
                    type: 'button',
                    title: `Apri ${activity.title}`,
                    attributes: {
                        'aria-label': `Apri le attività svolte per ${activity.title}`
                    }
                });
                bar.style.left = `${left}%`;
                bar.style.width = `${Math.max(width, 1.2)}%`;
                bar.style.background = activity.color;
                const key = `actual:${activity.id}`;
                bar.id = `gantt-origin-${key}`;
                ganttButtons.set(key, bar);
                bar.addEventListener('click', () => visitReleaseLocation('weekDetail', bar, () => {
                    const week = currentSchedule.actualWeeks.find(item => (
                        activity.startDate >= item.startDate && activity.startDate <= item.endDate
                    ));
                    selectedActualWeekStart = week?.startDate || activity.startDate;
                    selectedActualActivityId = activity.id;
                    selectedModuleId = null;
                    openGanttWeek(key);
                }));
                track.append(bar);

                const row = createElement('div', {
                    className: `gantt__row gantt__row--actual gantt__row--${activity.kind}`,
                    attributes: { role: 'row' }
                }, [
                    createElement('div', { attributes: { role: 'cell' } }, [
                        createElement('div', { className: 'gantt__actual-title' }, [
                            createElement('span', { className: 'gantt__module-title', text: activity.title }),
                            ganttActivityBadge(activity)
                        ]),
                        createElement('span', {
                            className: 'gantt__module-meta',
                            text: `${reconciliationKindLabel(activity.kind)} · ${activity.closedEntryCount} intervalli conclusi${activity.openEntryCount ? ` · ${activity.openEntryCount} in corso` : ''}`
                        }),
                        workPackageTargets(currentTopicNavigation.activities.get(activity.id)?.workPackageIds)
                            || createElement('small', { text: 'Solo consuntivo, nessun work package attestato' })
                    ]),
                    createElement('div', { attributes: { role: 'cell' } }, [
                        createElement('strong', { text: formatElapsedSeconds(activity.taskElapsedSeconds) }),
                        createElement('div', {
                            className: 'gantt__module-meta',
                            text: `${formatElapsedSeconds(activity.dailyUnionElapsedSeconds)} tempo coperto${activity.baselinePlannedMinutes === null ? ' · non prevista come blocco autonomo' : ` · stima ${formatDuration(activity.baselinePlannedMinutes)}`}`
                        })
                    ]),
                    createElement('div', { attributes: { role: 'cell' } }, [
                        createElement('span', { text: formatDate(activity.startDate, locale) }),
                        createElement('span', { className: 'gantt__module-meta', text: ` → ${formatDate(activity.endDate, locale)}` })
                    ]),
                    track
                ]);
                elements.ganttRows.append(row);
            });

            modules.forEach(module => {
                const modulePresentation = buildModuleWorkPackagePresentation(currentDatabase.releasePlan, module, locale);
                const isCritical = modulePresentation?.contributors.some(workPackage => workPackage.criticalPath) || false;
                const row = createElement('div', {
                    className: 'gantt__row',
                    attributes: { role: 'row' }
                });

                const moduleSnapshotDetails = modulePresentation
                    ? createElement('details', { className: 'gantt__wp-snapshot' }, [
                        createElement('summary', {
                            text: modulePresentation.summaryText
                        }),
                        createElement('p', {
                            text: modulePresentation.explanationText
                        }),
                        createElement('ul', {}, modulePresentation.contributors.map(workPackage => createElement('li', {
                            text: workPackage.text
                        })))
                    ])
                    : null;
                const identity = createElement('div', { attributes: { role: 'cell' } }, [
                    createElement('span', {
                        className: 'gantt__module-title',
                        text: module.completedTopicCount > 0 ? `${module.title} · residuo` : module.title
                    }),
                    createElement('span', {
                        className: 'gantt__module-meta',
                        text: module.mode === 'buffer'
                            ? 'Pausa / buffer'
                            : module.completedTopicCount > 0
                                ? `${module.remainingTopicCount} argomenti residui · ${module.completedTopicCount} completati${isCritical ? ' · percorso critico' : ''}`
                                : `${module.topics.length} argomenti${isCritical ? ' · percorso critico' : ''}`
                    }),
                    moduleSnapshotDetails,
                    itemComparisonNode(currentDatabase.releasePlan, 'gantt', module.id)
                ]);

                const effort = createElement('div', { attributes: { role: 'cell' } }, [
                    createElement('strong', { text: module.mode === 'buffer' ? `${module.weeks} sett.` : formatDuration(module.totalMinutes) }),
                    createElement('div', {
                        className: 'gantt__module-meta',
                        text: `${module.weeks} ${module.weeks === 1 ? 'settimana' : 'settimane'}${module.completedMinutes > 0 ? ' · effort residuo' : ''}`
                    })
                ]);

                const period = createElement('div', { attributes: { role: 'cell' } }, [
                    createElement('span', { text: formatDate(module.startDate, locale) }),
                    createElement('span', { className: 'gantt__module-meta', text: ` → ${formatDate(module.endDate, locale)}` })
                ]);

                const track = createGanttTrack(months, totalDays);
                if (module.weeks > 0) {
                    const left = daysBetween(currentSchedule.startDate, module.startDate) / totalDays * 100;
                    const width = (daysBetween(module.startDate, module.endDate) + 1) / totalDays * 100;
                    const bar = createElement('button', {
                        className: `gantt__bar${isCritical ? ' gantt__bar--critical' : ''}`,
                        type: 'button',
                        title: `Apri ${module.title}`,
                        attributes: {
                            'aria-label': `Apri il dettaglio settimanale di ${module.title}`
                        }
                    });
                    bar.style.left = `${left}%`;
                    bar.style.width = `${Math.max(width, 1.2)}%`;
                    bar.style.background = module.color;
                    const key = `module:${module.id}`;
                    bar.id = `gantt-origin-${key}`;
                    ganttButtons.set(key, bar);
                    bar.addEventListener('click', () => visitReleaseLocation('weekDetail', bar, () => {
                        selectedModuleId = module.id;
                        selectedActualWeekStart = null;
                        selectedActualActivityId = null;
                        selectedWeekIndex = 0;
                        openGanttWeek(key);
                    }));
                    track.append(bar);
                }

                row.append(identity, effort, period, track);
                elements.ganttRows.append(row);
            });
        }

        function renderSelectedActualWeek() {
            const actualWeeks = currentSchedule.actualWeeks;
            const week = actualWeeks.find(item => item.startDate === selectedActualWeekStart);
            if (!week) {
                selectedActualWeekStart = null;
                selectedActualActivityId = null;
                setHidden(elements.weekDetail, true);
                return;
            }
            const locale = currentDatabase.metadata.locale;
            const presentation = buildWeeklyActualWorkPresentation(
                currentDatabase.releasePlan,
                week.startDate,
                week.endDate,
                locale,
                currentDatabase.metadata.timeZone,
                currentActualWorkLog
            );
            const selectedActivity = currentSchedule.actualActivities
                .find(activity => activity.id === selectedActualActivityId);
            const heading = createElement('div', { className: 'section-heading' }, [
                createElement('div', {}, [
                    createElement('span', {
                        className: 'eyebrow eyebrow--dark',
                        text: `Settimana svolta ${actualWeeks.indexOf(week) + 1} di ${actualWeeks.length}`
                    }),
                    createElement('h2', { text: selectedActivity?.title || 'Attività ProfAssistant della settimana' }),
                    createElement('p', {
                        className: 'muted',
                        text: `${formatDate(week.startDate, locale, { year: true })} — ${formatDate(week.endDate, locale, { year: true })}`
                    })
                ]),
                weekDetailActions()
            ]);

            const tabs = createElement('div', {
                className: 'week-tabs',
                attributes: { 'aria-label': 'Settimane con attività svolte' }
            });
            actualWeeks.forEach((actualWeek, index) => {
                const button = createElement('button', {
                    className: 'week-tab',
                    type: 'button',
                    text: `${index + 1} · ${formatDate(actualWeek.startDate, locale)}`,
                    attributes: { 'aria-pressed': actualWeek.startDate === week.startDate }
                });
                button.addEventListener('click', () => {
                    selectedActualWeekStart = actualWeek.startDate;
                    selectedActualActivityId = null;
                    renderSelectedWeek();
                    elements.weekDetail.querySelector('.week-tab[aria-pressed="true"]')?.focus({ preventScroll: true });
                    updateReleaseWeekHistory();
                });
                tabs.append(button);
            });

            elements.weekDetail.append(heading, tabs, renderWeeklyActualWork(presentation, selectedActualActivityId));
            setHidden(elements.weekDetail, false);
        }

        function renderSelectedWeek() {
            clear(elements.weekDetail);
            if (ganttOrigin && currentDatabase.releasePlan?.ganttHistory && ganttButtons.has(ganttOrigin)) {
                elements.weekDetail.append(createElement('details', { className: 'chain-origin' }, [
                    createElement('summary', { text: 'Periodo selezionato nel Gantt' }),
                    createElement('p', { text: ganttButtons.get(ganttOrigin).getAttribute('aria-label') })
                ]));
            }
            if (ganttOrigin && !ganttButtons.has(ganttOrigin)) {
                returnToGantt();
                return;
            }
            if (selectedActualWeekStart) {
                renderSelectedActualWeek();
                return;
            }
            if (!selectedModuleId) {
                setHidden(elements.weekDetail, true);
                return;
            }

            const module = currentSchedule.modules.find(item => item.id === selectedModuleId);
            if (!module || module.weeks === 0) {
                selectedModuleId = null;
                setHidden(elements.weekDetail, true);
                return;
            }
            selectedWeekIndex = Math.min(selectedWeekIndex, module.weeks - 1);
            const agenda = getWeekAgenda(currentDatabase, selectedModuleId, selectedWeekIndex, currentSchedule);
            const locale = currentDatabase.metadata.locale;

            const heading = createElement('div', { className: 'section-heading' }, [
                createElement('div', {}, [
                    createElement('span', { className: 'eyebrow eyebrow--dark', text: `Settimana ${agenda.weekNumber} di ${module.weeks}` }),
                    createElement('h2', { text: module.title }),
                    createElement('p', {
                        className: 'muted',
                        text: `${formatDate(agenda.weekStart, locale, { year: true })} — ${formatDate(agenda.weekEnd, locale, { year: true })}`
                    })
                ]),
                weekDetailActions()
            ]);

            const tabs = createElement('div', { className: 'week-tabs', attributes: { 'aria-label': 'Settimane del modulo' } });
            for (let index = 0; index < module.weeks; index += 1) {
                const weekStart = new Date(Date.UTC(
                    Number(module.startDate.slice(0, 4)),
                    Number(module.startDate.slice(5, 7)) - 1,
                    Number(module.startDate.slice(8, 10)) + index * 7
                ));
                const button = createElement('button', {
                    className: 'week-tab',
                    type: 'button',
                    text: `${index + 1} · ${new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(weekStart)}`,
                    attributes: { 'aria-pressed': index === selectedWeekIndex }
                });
                button.addEventListener('click', () => {
                    selectedWeekIndex = index;
                    renderSelectedWeek();
                    elements.weekDetail.querySelector('.week-tab[aria-pressed="true"]')?.focus({ preventScroll: true });
                    updateReleaseWeekHistory();
                });
                tabs.append(button);
            }

            const allocationClassNames = buildAllocationClassNames(currentDatabase.releasePlan);
            const allocations = createElement('div', { className: allocationClassNames.listClassName });
            if (module.mode === 'buffer') {
                allocations.append(createElement('span', { className: allocationClassNames.itemClassName, text: 'Settimana di recupero e consolidamento' }));
            } else if (agenda.allocations.length === 0) {
                allocations.append(createElement('span', { className: allocationClassNames.itemClassName, text: 'Nessuna attività pianificata' }));
            } else {
                agenda.allocations.forEach(allocation => {
                    const presentation = buildAllocationReleasePresentation(
                        currentDatabase.releasePlan,
                        allocation,
                        locale
                    );
                    if (presentation.mode === 'legacy') {
                        allocations.append(createElement('span', {
                            className: allocationClassNames.itemClassName,
                            text: presentation.text
                        }));
                        return;
                    }
                    const snapshotDetails = createElement('details', { className: 'allocation-pill__snapshot' }, [
                        createElement('summary', { text: presentation.snapshotSummaryText }),
                        presentation.contributors.length
                            ? createElement('ul', {}, presentation.contributors.map(workPackage => createElement('li', {
                                text: workPackage.text
                            })))
                            : createElement('p', { text: presentation.emptyContributorsText })
                    ]);
                    allocations.append(createElement('article', {
                        className: allocationClassNames.itemClassName,
                        attributes: { id: `planned-topic-${allocation.topicId}`, 'data-topic-id': allocation.topicId }
                    }, [
                        createElement('strong', { text: presentation.title }),
                        createElement('span', {
                            className: 'allocation-pill__hours',
                            text: presentation.plannedHoursText
                        }),
                        linkList(topicIssueLinks(currentDatabase.releasePlan, allocation.topicId)),
                        workPackageTargets(currentTopicNavigation.topics.get(allocation.topicId)?.workPackageIds),
                        snapshotDetails
                    ]));
                });
            }

            const snapshotNote = currentDatabase.releasePlan
                ? createElement('p', {
                    className: 'release-snapshot-note',
                    text: currentDatabase.releasePlan.metricSemantics?.scheduleSnapshot.rule
                        || 'Lo stato WP è uno snapshot corrente: non misura il progresso della settimana e non cresce automaticamente nelle settimane future.'
                })
                : null;

            const agendaGrid = createElement('div', {
                className: agenda.placementMode === 'abstract_weekly_capacity'
                    ? 'agenda agenda--abstract'
                    : 'agenda'
            });
            if (agenda.placementMode === 'abstract_weekly_capacity') {
                agendaGrid.append(createElement('p', {
                    text: 'Le schede sopra rappresentano il forecast macro e non generano fasce orarie future. Sotto compaiono soltanto le attività realmente svolte o in corso con tempo attestato.'
                }));
            }
            if (agenda.placementMode !== 'abstract_weekly_capacity') agenda.days.forEach(day => {
                const dayCard = createElement('article', { className: 'agenda-day' }, [
                    createElement('h3', { text: formatDayName(day.date, locale) })
                ]);
                if (day.sessions.length === 0) {
                    dayCard.append(createElement('p', { className: 'muted', text: 'Nessuna attività ricorrente.' }));
                }
                day.sessions.forEach(session => {
                    const sessionNode = createElement('div', {
                        className: `session${session.blocked ? ' session--blocked' : ''}`
                    });
                    sessionNode.style.setProperty('--session-color', session.category?.color || '#64748b');
                    sessionNode.append(createElement('div', {
                        className: 'session__time',
                        text: `${session.start}–${session.end}`
                    }));

                    const content = createElement('div');
                    const title = session.blocked
                        ? `⛔ ${session.exceptionLabel}`
                        : session.buffer
                            ? '↻ Recupero / pausa'
                            : `${session.category?.icon || '📌'} ${session.category?.label || 'Attività'}`;
                    content.append(createElement('div', { className: 'session__title', text: title }));
                    if (session.label && !session.blocked && !session.buffer) {
                        content.append(createElement('div', {
                            className: 'session__description',
                            text: session.label
                        }));
                    }
                    if (session.assignments?.length) {
                        const list = createElement('ul', { className: 'session__assignments' });
                        session.assignments.forEach(assignment => {
                            list.append(createElement('li', {
                                text: `${assignment.title} · ${formatDuration(assignment.minutes)}`
                            }));
                        });
                        content.append(list);
                    }
                    if (session.isFocus && !session.blocked && !session.buffer && session.freeMinutes > 0) {
                        content.append(createElement('div', {
                            className: 'session__free',
                            text: `Spazio focus libero · ${formatDuration(session.freeMinutes)}`
                        }));
                    }
                    sessionNode.append(content);
                    dayCard.append(sessionNode);
                });
                agendaGrid.append(dayCard);
            });

            // Scheduled modules start after the last attested week, selected above in its own view.
            elements.weekDetail.append(heading, tabs);
            if (snapshotNote) elements.weekDetail.append(snapshotNote);
            elements.weekDetail.append(allocations, agendaGrid);
            setHidden(elements.weekDetail, false);
        }

        function renderWeeklyActualWork(presentation, selectedActivityId = null) {
            const summary = createElement('div', { className: 'weekly-actual__summary' }, [
                actualSummaryMetric(
                    'Totale ore della settimana',
                    presentation.summary.dailyUnionText,
                    'Tempo di calendario senza contare due volte le sovrapposizioni'
                ),
                actualSummaryMetric(
                    'Somma durate task',
                    presentation.summary.taskElapsedText,
                    'Può essere maggiore del totale per il lavoro in parallelo'
                ),
                actualSummaryMetric(
                    'Parallelismo osservato',
                    presentation.summary.parallelismText,
                    `${presentation.summary.calendarOverlapText} sovrapposti rispetto all’esecuzione seriale`
                ),
                actualSummaryMetric(
                    'Durate non collocate',
                    presentation.summary.unplacedText,
                    'Attestate, ma senza una fascia oraria inventata'
                ),
                actualSummaryMetric(
                    'Attività in corso',
                    presentation.summary.openEntryCount,
                    'Escluse dai totali finché non hanno una fine attestata'
                )
            ]);
            const activities = createElement('div', {
                className: 'allocation-list allocation-list--release weekly-actual__activities'
            });
            presentation.activities.forEach(activity => {
                const comparison = createElement('details', { className: 'allocation-pill__snapshot' }, [
                    createElement('summary', { text: 'Confronto con il piano' }),
                    createElement('p', { text: activity.comparisonText }),
                    createElement('p', { text: activity.planImpact })
                ]);
                const activityNode = createElement('article', {
                    className: `allocation-pill allocation-pill--release weekly-actual-activity${activity.id === selectedActivityId ? ' weekly-actual-activity--selected' : ''}`,
                    attributes: { id: `actual-activity-${activity.id}` }
                }, [
                    createElement('strong', { text: activity.title }),
                    createElement('span', { className: 'weekly-actual-activity__kind', text: activity.kindLabel }),
                    reconciliationEvidenceBadge(activity),
                    createElement('span', {
                        className: 'allocation-pill__hours',
                        text: `Task attestati: ${activity.taskElapsedText} · tempo coperto: ${activity.dailyUnionText}`
                    }),
                    createElement('p', { text: activity.summary }),
                    workPackageTargets(currentTopicNavigation.activities.get(activity.id)?.workPackageIds),
                    comparison
                ]);
                activityNode.style.setProperty('--actual-activity-color', activity.color);
                activities.append(activityNode);
            });
            const days = createElement('div', { className: 'weekly-actual__days' });

            if (presentation.empty) {
                days.append(createElement('p', { className: 'muted', text: presentation.emptyText }));
            } else {
                presentation.days.forEach(day => {
                    const groups = createElement('div', { className: 'actual-agenda' });
                    day.groups.forEach(group => {
                        const intervalDetails = createElement('ul', { className: 'actual-session__details-list' });
                        group.intervals.forEach(interval => {
                            intervalDetails.append(createElement('li', { attributes: { id: `actual-entry-${interval.id}-${day.date}` } }, [
                                createElement('strong', { text: interval.timingText }),
                                createElement('span', { text: `${interval.roleTask}: ${interval.description}` })
                            ]));
                        });
                        const related = group.relatedPullRequests.length
                            ? createElement('ul', { className: 'actual-session__details-list' }, group.relatedPullRequests.map(row =>
                                createElement('li', {}, [
                                    linkList([row.link, ...row.issues]),
                                    row.workPackages.length ? createElement('small', { text: `Work package: ${row.workPackages.join(' · ')}` }) : null
                                ])))
                            : null;
                        const content = createElement('div', {}, [
                            createElement('div', { className: 'session__title', text: group.activityTitle }),
                            createElement('div', {
                                className: 'session__description',
                                text: [...(group.links.length ? group.unlinkedReferences : [group.referenceText]), group.elapsedText].join(' · ')
                            }, [linkList(group.links)]),
                            group.topicText
                                ? createElement('p', { className: 'actual-session__summary', text: group.topicText })
                                : null,
                            workPackageTargets(group.workPackageIds),
                            createElement('details', { className: 'actual-session__details' }, [
                                createElement('summary', {
                                    text: `Cosa è stato fatto · ${group.intervals.length} ${group.intervals.length === 1 ? 'intervallo' : 'intervalli'}`
                                }),
                                createElement('p', { text: group.descriptionText }),
                                related,
                                intervalDetails,
                                group.workPackagesText
                                    ? createElement('small', { text: `Work package: ${group.workPackagesText}` })
                                    : null
                            ])
                        ]);
                        const session = createElement('article', {
                            className: `session actual-session${group.activityId === selectedActivityId ? ' actual-session--selected' : ''}`,
                            attributes: { id: `actual-group-${group.intervals[0].id}-${day.date}` }
                        }, [content]);
                        session.style.setProperty('--session-color', group.activityColor);
                        groups.append(session);
                    });
                    const openText = day.openEntryCount ? ` · ${day.openEntryCount} attività in corso` : '';
                    days.append(createElement('section', { className: 'weekly-actual-day' }, [
                        createElement('div', { className: 'weekly-actual-day__heading' }, [
                            createElement('h4', { text: day.dayName }),
                            createElement('span', { className: 'weekly-actual-day__clock', text: day.clockSpan }),
                            createElement('span', {
                                text: `Tempo coperto ${day.dailyUnionText} · somma task ${day.taskElapsedText}${openText}`
                            })
                        ]),
                        groups
                    ]));
                });
            }

            return createElement('section', { className: 'weekly-actual', attributes: { 'aria-labelledby': 'weeklyActualTitle' } }, [
                createElement('div', { className: 'weekly-actual__heading' }, [
                    createElement('div', {}, [
                        createElement('span', { className: 'eyebrow eyebrow--dark', text: 'Piano riconciliato' }),
                        createElement('h3', { text: 'Attività svolte e collocazione nel piano', attributes: { id: 'weeklyActualTitle' } })
                    ]),
                    createElement('p', { text: presentation.coverageText })
                ]),
                activities,
                summary,
                days,
                createElement('aside', { className: 'weekly-actual__replan' }, [
                    createElement('strong', { text: presentation.replanning.label }),
                    createElement('p', { text: presentation.replanning.text })
                ])
            ]);
        }

        function createInputLabel(labelText, input) {
            return createElement('label', {}, [document.createTextNode(labelText), input]);
        }

        function option(value, label, selectedValue) {
            const node = createElement('option', { text: label, value });
            node.selected = value === selectedValue;
            return node;
        }

        function openSettingsDialog() {
            settingsDraft = clone(currentDatabase);
            clearFormError(elements.settingsError);
            const isDirectFileMode = globalThis.location?.protocol === 'file:';
            elements.databaseNameInput.value = settingsDraft.metadata.name;
            elements.planTitleInput.value = settingsDraft.plan.title;
            elements.planDescriptionInput.value = settingsDraft.plan.description;
            elements.planStartDateInput.value = settingsDraft.plan.startDate;
            elements.weeklyTargetInput.value = settingsDraft.plan.weeklyTargetMinutes
                ? String(settingsDraft.plan.weeklyTargetMinutes / 60)
                : '';
            elements.localeInput.value = settingsDraft.metadata.locale;
            elements.timeZoneInput.value = settingsDraft.metadata.timeZone;
            elements.defaultDatabasePathInput.value = currentDatabaseConfiguration?.defaultDatabase || '';
            elements.defaultDatabasePathInput.disabled = isDirectFileMode;
            elements.defaultDatabasePathLabel.classList.toggle('field-disabled', isDirectFileMode);
            elements.databaseStorageTitle.textContent = isDirectFileMode ? 'Database locale' : 'Database predefinito';
            elements.databaseStorageDescription.textContent = isDirectFileMode
                ? 'La copia di lavoro viene salvata automaticamente in IndexedDB.'
                : 'Indica il percorso relativo da scrivere in db-configuration.json.';
            elements.defaultDatabasePathHint.textContent = isDirectFileMode
                ? 'Apri database importa un JSON nella copia locale. Salva esporta un backup JSON, ma non è necessario per conservare le modifiche nel browser.'
                : 'Lascia vuoto per usare il fallback convenzionale data/user/organizer-data.json. Il file di configurazione viene scaricato soltanto premendo Salva.';
            setHidden(elements.clearLocalDatabaseButton, !isDirectFileMode);
            elements.exceptionsInput.value = settingsDraft.settings.calendarExceptions
                .map(exception => `${exception.date} | ${exception.label}`)
                .join('\n');
            renderMultiplierEditor();
            renderCategoryEditor();
            renderWeekTemplateEditor();
            elements.settingsDialog.showModal();
        }

        function renderMultiplierEditor() {
            clear(elements.multiplierEditor);
            TOPIC_KINDS.forEach(kind => {
                const input = createElement('input', {
                    type: 'number',
                    value: settingsDraft.settings.estimationMultipliers[kind],
                    attributes: { min: '0.1', step: '0.1' }
                });
                input.addEventListener('input', () => {
                    settingsDraft.settings.estimationMultipliers[kind] = Number(input.value);
                });
                elements.multiplierEditor.append(createInputLabel(KIND_LABELS[kind], input));
            });
        }

        function renderCategoryEditor() {
            clear(elements.categoryEditor);
            settingsDraft.categories.forEach((category, index) => {
                const idInput = createElement('input', { value: category.id, attributes: { 'aria-label': 'ID categoria' } });
                const labelInput = createElement('input', { value: category.label, attributes: { 'aria-label': 'Nome categoria' } });
                const iconInput = createElement('input', { value: category.icon, className: 'compact', attributes: { 'aria-label': 'Icona categoria', maxlength: '16' } });
                const colorInput = createElement('input', { type: 'color', value: category.color, className: 'compact', attributes: { 'aria-label': 'Colore categoria' } });
                const roleSelect = createElement('select', { attributes: { 'aria-label': 'Ruolo categoria' } });
                CATEGORY_ROLES.forEach(role => roleSelect.append(option(role, ROLE_LABELS[role], category.role)));
                const remove = createElement('button', {
                    className: 'icon-button',
                    type: 'button',
                    text: '×',
                    attributes: { 'aria-label': `Elimina ${category.label}` }
                });

                idInput.addEventListener('change', () => {
                    const previous = category.id;
                    category.id = idInput.value.trim();
                    DAY_KEYS.forEach(day => settingsDraft.weekTemplate[day].forEach(session => {
                        if (session.categoryId === previous) session.categoryId = category.id;
                    }));
                    renderWeekTemplateEditor();
                });
                labelInput.addEventListener('input', () => { category.label = labelInput.value; });
                iconInput.addEventListener('input', () => { category.icon = iconInput.value; });
                colorInput.addEventListener('input', () => { category.color = colorInput.value; });
                roleSelect.addEventListener('change', () => { category.role = roleSelect.value; });
                remove.addEventListener('click', () => {
                    if (settingsDraft.categories.length === 1) return;
                    settingsDraft.categories.splice(index, 1);
                    const fallbackId = settingsDraft.categories[0].id;
                    DAY_KEYS.forEach(day => settingsDraft.weekTemplate[day].forEach(session => {
                        if (session.categoryId === category.id) session.categoryId = fallbackId;
                    }));
                    renderCategoryEditor();
                    renderWeekTemplateEditor();
                });

                elements.categoryEditor.append(createElement('div', { className: 'editor-row' }, [
                    createInputLabel('ID', idInput),
                    createInputLabel('Nome', labelInput),
                    createInputLabel('Icona', iconInput),
                    createInputLabel('Colore', colorInput),
                    createInputLabel('Ruolo', roleSelect),
                    remove
                ]));
            });
        }

        function renderWeekTemplateEditor() {
            clear(elements.weekTemplateEditor);
            const labels = dayLabels(settingsDraft.metadata.locale || 'it-IT');

            DAY_KEYS.forEach(day => {
                const sessionContainer = createElement('div');
                settingsDraft.weekTemplate[day].forEach((session, sessionIndex) => {
                    const start = createElement('input', { type: 'time', value: session.start, attributes: { 'aria-label': 'Inizio' } });
                    const end = createElement('input', { type: 'time', value: session.end, attributes: { 'aria-label': 'Fine' } });
                    const label = createElement('input', { value: session.label, attributes: { 'aria-label': 'Descrizione', placeholder: 'Descrizione' } });
                    const category = createElement('select', { attributes: { 'aria-label': 'Categoria' } });
                    settingsDraft.categories.forEach(item => category.append(option(item.id, `${item.icon} ${item.label}`, session.categoryId)));
                    const remove = createElement('button', {
                        className: 'icon-button',
                        type: 'button',
                        text: '×',
                        attributes: { 'aria-label': 'Elimina slot' }
                    });
                    start.addEventListener('input', () => { session.start = start.value; });
                    end.addEventListener('input', () => { session.end = end.value; });
                    label.addEventListener('input', () => { session.label = label.value; });
                    category.addEventListener('change', () => { session.categoryId = category.value; });
                    remove.addEventListener('click', () => {
                        settingsDraft.weekTemplate[day].splice(sessionIndex, 1);
                        renderWeekTemplateEditor();
                    });
                    sessionContainer.append(createElement('div', { className: 'slot-row' }, [start, end, label, category, remove]));
                });

                const add = createElement('button', {
                    className: 'button button--small button--ghost',
                    type: 'button',
                    text: 'Aggiungi slot'
                });
                add.addEventListener('click', () => {
                    settingsDraft.weekTemplate[day].push({
                        id: createId('slot'),
                        start: '18:00',
                        end: '19:00',
                        label: '',
                        categoryId: settingsDraft.categories[0]?.id || 'focus'
                    });
                    renderWeekTemplateEditor();
                });

                elements.weekTemplateEditor.append(createElement('section', { className: 'week-editor__day' }, [
                    createElement('div', { className: 'week-editor__day-header' }, [
                        createElement('h3', { text: labels[day] }),
                        add
                    ]),
                    sessionContainer
                ]));
            });
        }

        function parseExceptions(value) {
            return String(value || '')
                .split(/\r?\n/)
                .map(line => line.trim())
                .filter(Boolean)
                .map((line, index) => {
                    const [date, ...labelParts] = line.split('|');
                    return {
                        id: `exception-${index + 1}-${date.trim()}`,
                        date: date.trim(),
                        label: labelParts.join('|').trim() || 'Indisponibile',
                        focusAvailable: false
                    };
                });
        }

        async function applySettings(event) {
            event.preventDefault();
            clearFormError(elements.settingsError);
            try {
                settingsDraft.metadata.name = elements.databaseNameInput.value;
                settingsDraft.metadata.locale = elements.localeInput.value;
                settingsDraft.metadata.timeZone = elements.timeZoneInput.value;
                settingsDraft.plan.title = elements.planTitleInput.value;
                settingsDraft.plan.description = elements.planDescriptionInput.value;
                settingsDraft.plan.startDate = elements.planStartDateInput.value;
                settingsDraft.plan.weeklyTargetMinutes = elements.weeklyTargetInput.value
                    ? Math.round(Number(elements.weeklyTargetInput.value) * 60)
                    : null;
                settingsDraft.settings.calendarExceptions = parseExceptions(elements.exceptionsInput.value);

                const isDirectFileMode = globalThis.location?.protocol === 'file:';
                const currentDefaultDatabase = currentDatabaseConfiguration?.defaultDatabase || '';
                const nextDefaultDatabase = isDirectFileMode
                    ? currentDefaultDatabase
                    : elements.defaultDatabasePathInput.value.trim();
                let databaseConfigurationError = null;
                if (!isDirectFileMode && nextDefaultDatabase) {
                    try {
                        normalizeDatabasePath(nextDefaultDatabase);
                    } catch (error) {
                        databaseConfigurationError = error;
                    }
                }

                plannerStore.update(draft => {
                    draft.metadata = settingsDraft.metadata;
                    draft.settings = settingsDraft.settings;
                    draft.categories = settingsDraft.categories;
                    draft.weekTemplate = settingsDraft.weekTemplate;
                    draft.plan.title = settingsDraft.plan.title;
                    draft.plan.description = settingsDraft.plan.description;
                    draft.plan.startDate = settingsDraft.plan.startDate;
                    draft.plan.weeklyTargetMinutes = settingsDraft.plan.weeklyTargetMinutes;
                }, 'Impostazioni aggiornate');
                if (databaseConfigurationError) {
                    plannerStore.useConventionalDatabaseFallback(databaseConfigurationError);
                } else if (!isDirectFileMode && nextDefaultDatabase !== currentDefaultDatabase) {
                    plannerStore.setDefaultDatabaseConfiguration(nextDefaultDatabase);
                }
                elements.settingsDialog.close();
            } catch (error) {
                showFormError(elements.settingsError, error);
            }
        }

        function openPlanDialog() {
            planDraft = clone(currentDatabase.plan);
            clearFormError(elements.planError);
            renderModuleEditor();
            elements.planDialog.showModal();
        }

        function renderModuleEditor() {
            clear(elements.moduleEditor);
            planDraft.modules.forEach((module, moduleIndex) => {
                const title = createElement('input', { value: module.title, attributes: { 'aria-label': 'Titolo modulo' } });
                const color = createElement('input', { type: 'color', value: module.color, attributes: { 'aria-label': 'Colore modulo' } });
                const mode = createElement('select', { attributes: { 'aria-label': 'Tipo modulo' } });
                MODULE_MODES.forEach(value => mode.append(option(value, value === 'work' ? 'Attivo' : 'Pausa / buffer', module.mode)));
                const fixedWeeks = createElement('input', {
                    type: 'number',
                    value: module.fixedWeeks || 1,
                    attributes: { min: '1', step: '1', 'aria-label': 'Settimane fisse' }
                });
                fixedWeeks.disabled = module.mode !== 'buffer';
                title.addEventListener('input', () => { module.title = title.value; });
                color.addEventListener('input', () => { module.color = color.value; });
                mode.addEventListener('change', () => {
                    module.mode = mode.value;
                    if (module.mode === 'buffer') {
                        module.fixedWeeks = module.fixedWeeks || 1;
                        module.topics = [];
                    } else {
                        delete module.fixedWeeks;
                    }
                    renderModuleEditor();
                });
                fixedWeeks.addEventListener('input', () => { module.fixedWeeks = Number(fixedWeeks.value); });

                const moveUp = createElement('button', { className: 'button button--small button--ghost', type: 'button', text: '↑', attributes: { 'aria-label': 'Sposta su' } });
                const moveDown = createElement('button', { className: 'button button--small button--ghost', type: 'button', text: '↓', attributes: { 'aria-label': 'Sposta giù' } });
                const removeModule = createElement('button', { className: 'button button--small button--danger', type: 'button', text: 'Elimina' });
                moveUp.disabled = moduleIndex === 0;
                moveDown.disabled = moduleIndex === planDraft.modules.length - 1;
                moveUp.addEventListener('click', () => {
                    [planDraft.modules[moduleIndex - 1], planDraft.modules[moduleIndex]] = [module, planDraft.modules[moduleIndex - 1]];
                    renderModuleEditor();
                });
                moveDown.addEventListener('click', () => {
                    [planDraft.modules[moduleIndex + 1], planDraft.modules[moduleIndex]] = [module, planDraft.modules[moduleIndex + 1]];
                    renderModuleEditor();
                });
                removeModule.addEventListener('click', () => {
                    planDraft.modules.splice(moduleIndex, 1);
                    renderModuleEditor();
                });

                const topicList = createElement('div', { className: 'topic-list' });
                if (module.mode === 'work') {
                    module.topics.forEach((topic, topicIndex) => {
                        const topicTitle = createElement('input', { value: topic.title, attributes: { 'aria-label': 'Titolo argomento' } });
                        const kind = createElement('select', { attributes: { 'aria-label': 'Tipo argomento' } });
                        TOPIC_KINDS.forEach(value => kind.append(option(value, KIND_LABELS[value], topic.kind)));
                        const minutes = createElement('input', {
                            type: 'number',
                            value: topic.estimatedMinutes,
                            attributes: { min: '1', step: '15', 'aria-label': 'Minuti stimati' }
                        });
                        const removeTopic = createElement('button', {
                            className: 'icon-button',
                            type: 'button',
                            text: '×',
                            attributes: { 'aria-label': `Elimina ${topic.title}` }
                        });
                        topicTitle.addEventListener('input', () => { topic.title = topicTitle.value; });
                        kind.addEventListener('change', () => { topic.kind = kind.value; });
                        minutes.addEventListener('input', () => { topic.estimatedMinutes = Number(minutes.value); });
                        removeTopic.addEventListener('click', () => {
                            module.topics.splice(topicIndex, 1);
                            renderModuleEditor();
                        });
                        topicList.append(createElement('div', { className: 'topic-row' }, [
                            createElement('div', { className: 'topic-row__title' }, [createInputLabel('Argomento', topicTitle)]),
                            createElement('div', { className: 'topic-row__kind' }, [createInputLabel('Tipo', kind)]),
                            createElement('div', { className: 'topic-row__minutes' }, [createInputLabel('Minuti', minutes)]),
                            removeTopic
                        ]));
                    });
                }

                const addTopic = createElement('button', {
                    className: 'button button--small button--secondary',
                    type: 'button',
                    text: 'Aggiungi argomento'
                });
                addTopic.disabled = module.mode === 'buffer';
                addTopic.addEventListener('click', () => {
                    module.topics.push({
                        id: createId('topic'),
                        title: 'Nuovo argomento',
                        kind: 'other',
                        estimatedMinutes: 60
                    });
                    renderModuleEditor();
                });

                const fields = createElement('div', { className: 'module-card__fields' }, [
                    createInputLabel('Titolo', title),
                    createInputLabel('Colore', color),
                    createInputLabel('Tipo', mode),
                    createInputLabel('Settimane', fixedWeeks)
                ]);
                const actions = createElement('div', { className: 'module-card__actions' }, [moveUp, moveDown, removeModule]);
                elements.moduleEditor.append(createElement('section', { className: 'module-card' }, [
                    createElement('div', { className: 'module-card__header' }, [fields, actions]),
                    topicList,
                    addTopic
                ]));
            });
        }

        function applyPlan(event) {
            event.preventDefault();
            clearFormError(elements.planError);
            try {
                plannerStore.update(draft => {
                    draft.plan = planDraft;
                    draft.state.progress = {};
                }, 'Piano aggiornato');
                selectedModuleId = null;
                selectedActualWeekStart = null;
                selectedActualActivityId = null;
                elements.planDialog.close();
            } catch (error) {
                showFormError(elements.planError, error);
            }
        }

        function bindEvents() {
            elements.newDatabaseButton.addEventListener('click', () => {
                const message = plannerStore.usesLocalDatabase
                    ? 'Creare un nuovo database? Il database locale attivo verrà sostituito. Esporta prima un JSON se vuoi conservarne una copia.'
                    : 'Creare un nuovo database? Le eventuali modifiche non salvate verranno perse.';
                if (!window.confirm(message)) return;
                selectedModuleId = null;
                selectedActualWeekStart = null;
                selectedActualActivityId = null;
                plannerStore.createNew();
            });

            elements.openDatabaseButton.addEventListener('click', async () => {
                if (!confirmDiscard()) return;
                try {
                    await plannerStore.openDatabase(elements.databaseFileInput);
                } catch (error) {
                    reportError(error);
                }
            });

            elements.databaseFileInput.addEventListener('change', async () => {
                const file = elements.databaseFileInput.files?.[0];
                elements.databaseFileInput.value = '';
                if (!file) return;
                try {
                    await plannerStore.loadDatabaseFile(file);
                } catch (error) {
                    reportError(error);
                }
            });

            elements.saveDatabaseButton.addEventListener('click', async () => {
                try {
                    await plannerStore.save();
                } catch (error) {
                    reportError(error);
                }
            });

            elements.importPlanButton.addEventListener('click', () => {
                if (window.confirm('Il programma importato sostituirà moduli, argomenti e progresso correnti. Continuare?')) {
                    elements.planFileInput.click();
                }
            });

            elements.planFileInput.addEventListener('change', async () => {
                const file = elements.planFileInput.files?.[0];
                elements.planFileInput.value = '';
                if (!file) return;
                try {
                    await plannerStore.importPlanFile(file);
                    selectedModuleId = null;
                } catch (error) {
                    reportError(error);
                }
            });

            elements.settingsButton.addEventListener('click', openSettingsDialog);
            elements.editPlanButton.addEventListener('click', openPlanDialog);
            installReleaseGuide();
            elements.sectionNavToggle.addEventListener('click', () => {
                const isOpen = elements.sectionNavToggle.getAttribute('aria-expanded') === 'true';
                elements.sectionNavToggle.setAttribute('aria-expanded', String(!isOpen));
            });
            elements.sectionNav.addEventListener('click', event => {
                const link = event.target.closest('a[href^="#"]');
                if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                const target = document.getElementById(link.hash.slice(1));
                if (!target || target.closest('.hidden')) return;
                event.preventDefault();
                visitReleaseLocation(target.id, link, () => {
                    elements.sectionNavToggle.setAttribute('aria-expanded', 'false');
                    followReleaseTarget(target.closest('summary') || target);
                });
            });
            window.addEventListener('popstate', event => restoreReleaseLocation(event.state?.[releaseHistoryKey]));
            elements.sectionNav.addEventListener('keydown', event => {
                if (event.key === 'Escape' && elements.sectionNavToggle.getAttribute('aria-expanded') === 'true') {
                    elements.sectionNavToggle.setAttribute('aria-expanded', 'false');
                    elements.sectionNavToggle.focus();
                }
            });
            elements.settingsForm.addEventListener('submit', applySettings);
            elements.planForm.addEventListener('submit', applyPlan);

            elements.clearLocalDatabaseButton.addEventListener('click', async () => {
                if (!window.confirm('Rimuovere il database locale? Esporta prima un JSON se vuoi conservarne una copia.')) return;
                try {
                    await plannerStore.clearLocalDatabase();
                    elements.settingsDialog.close();
                } catch (error) {
                    showFormError(elements.settingsError, error);
                }
            });

            elements.addCategoryButton.addEventListener('click', () => {
                settingsDraft.categories.push({
                    id: `category-${settingsDraft.categories.length + 1}`,
                    label: 'Nuova categoria',
                    icon: '📌',
                    color: '#64748b',
                    role: 'neutral'
                });
                renderCategoryEditor();
                renderWeekTemplateEditor();
            });

            elements.addModuleButton.addEventListener('click', () => {
                planDraft.modules.push({
                    id: createId('module'),
                    title: 'Nuovo modulo',
                    color: '#2563eb',
                    mode: 'work',
                    topics: []
                });
                renderModuleEditor();
            });

            document.querySelectorAll('[data-close-dialog]').forEach(button => {
                button.addEventListener('click', () => {
                    document.getElementById(button.dataset.closeDialog)?.close();
                });
            });

            window.addEventListener('beforeunload', event => {
                if (!plannerStore.dirty || plannerStore.usesLocalDatabase) return;
                event.preventDefault();
                event.returnValue = '';
            });
        }

        async function init() {
            bindEvents();
            plannerStore.subscribe(renderStoreState);
            await plannerStore.initialize();
        }

        init().catch(reportError);
    })();
})();
