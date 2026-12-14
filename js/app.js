import {
    CATEGORY_ROLES,
    DAY_KEYS,
    MODULE_MODES,
    TOPIC_KINDS,
    calculateReleaseScopeMetrics,
    createId,
    databaseHasContent,
    releaseScopeInversionContributors,
    summarizeScopeGateReadiness
} from './model.js';
import {
    buildPlanSchedule,
    buildGanttChains,
    buildReleaseTopicNavigation,
    daysBetween,
    formatDate,
    formatDayName,
    formatDuration,
    getTimelineMonths,
    getVisibleGanttModules,
    getWeekAgenda
} from './planner.js';
import { normalizeDatabasePath } from './db-configuration.js';
import { releaseGuide, releaseGuideCases } from './release-guide.js';
import {
    buildActualWorkLogPresentation,
    buildAllocationClassNames,
    buildAllocationReleasePresentation,
    buildModuleWorkPackagePresentation,
    buildReleaseComparisonPresentation,
    buildWorkPackageComparisonPresentation,
    buildWeeklyActualWorkPresentation,
    formatElapsedSeconds,
    releaseComparisonChange,
    releaseComparisonSection,
    topicIssueLinks,
    workPackageIssueLinks
} from './release-presentation.js';
import { plannerStore } from './store.js';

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
