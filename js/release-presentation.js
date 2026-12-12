import {
    calculateActualEntriesMetrics,
    calculateActualWorkMetrics,
    releaseWorkPackagesForTopic,
    summarizeModuleWorkPackageSnapshot,
    summarizeReconciliationEvidence
} from './model.js';
import { formatDate, formatDayName, formatDuration, parseIsoDate } from './planner.js';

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

export function formatElapsedSeconds(value) {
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

export function releaseComparisonSection(releasePlan, sectionId) {
    return releasePlan?.latestComparison?.sections.find(section => section.id === sectionId) || null;
}

export function releaseComparisonChange(releasePlan, sectionId, itemId) {
    return releaseComparisonSection(releasePlan, sectionId)?.changes
        .find(change => change.itemId === itemId) || null;
}

export function buildReleaseComparisonPresentation(releasePlan) {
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

export function buildWorkPackageComparisonPresentation(releasePlan) {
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

export function buildActualWorkLogPresentation(releasePlan, locale = 'it-IT', outputTimeZone = 'Europe/Rome') {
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

export function topicIssueLinks(releasePlan, topicId) {
    const numbers = releasePlan?.issueTrace?.topicIssues.find(row => row.topicId === topicId)?.issueNumbers ?? [];
    return numbers.map(number => githubReference(releasePlan.sourceSnapshot.repository, 'issue', number)).filter(Boolean);
}

export function workPackageIssueLinks(releasePlan, workPackage) {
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

export function buildWeeklyActualWorkPresentation(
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

export function buildAllocationClassNames(releasePlan) {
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

export function buildAllocationReleasePresentation(releasePlan, allocation, locale = 'it-IT') {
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

export function buildModuleWorkPackagePresentation(releasePlan, module, locale = 'it-IT') {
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
