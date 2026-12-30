/**
 * CORE-006: personal Web Push for new assignments and meaningful edits by
 * another user. Call after the assignment transaction commits. The notice
 * contains no title, time, location or notes and never breaks a write.
 */
import { rowVisible, visibleWhere } from '../authorize/index.ts';
import { createLogger } from '../logger.js';
import { readSetting } from '../settings/registry.ts';
import { resolveHouseholdLocale, translate } from '../utils/i18n.js';
import { runExternalJob } from '../utils/restore-state.js';
import { parseOverrideFields } from './calendar-occurrence-overrides.js';
import { sendPersonalNotice } from './notifications.js';

const log = createLogger('AssignmentNotices');
const TASK_FIELDS = ['title', 'description', 'start_date', 'due_date', 'due_time', 'priority', 'recurrence_rule', 'visibility'];
const EVENT_FIELDS = ['title', 'description', 'start_datetime', 'end_datetime', 'all_day', 'location', 'recurrence_rule', 'visibility'];

/** @param {any} before @param {any} after @param {string[]} fields */
function changed(before, after, fields) {
  return !!before && !!after && fields.some((key) => (before[key] ?? null) !== (after[key] ?? null));
}

/** @param {any} before @param {any} after */
export function taskNoticeChanged(before, after) {
  return changed(before, after, TASK_FIELDS);
}

/** @param {any} before @param {any} after */
export function eventNoticeChanged(before, after) {
  return changed(before, after, EVENT_FIELDS);
}

/** @param {any} database @param {number} entityId @param {number} id */
function canReceiveTask(database, entityId, id) {
  const task = database.prepare('SELECT * FROM tasks WHERE id = ? AND status != ? AND archived_at IS NULL')
    .get(entityId, 'done');
  return !!task && rowVisible(database, 'tasks', task, id)
    && !!database.prepare('SELECT 1 FROM task_assignments WHERE task_id = ? AND user_id = ?').get(entityId, id);
}

/** @param {any} database @param {number} entityId @param {number} id */
function canReceiveEvent(database, entityId, id) {
  // Same visibility and subscription checks as the native event read route.
  const event = database.prepare(`
    SELECT e.* FROM calendar_events e WHERE e.id = ?
      AND ${visibleWhere('ics_subscriptions', 'e', '?')}
      AND ${visibleWhere('events', 'e', '?')}
  `).get(entityId, id, id, id);
  if (!event) return false;
  const ownerId = event.recurrence_parent_id && !parseOverrideFields(event.overridden_fields).includes('assignments')
    ? event.recurrence_parent_id : entityId;
  return !!database.prepare('SELECT 1 FROM event_assignments WHERE event_id = ? AND user_id = ?').get(ownerId, id);
}

/**
 * @param {any} database
 * @param {'tasks' | 'calendar'} module
 * @param {number} entityId
 * @param {number} actorId
 * @param {number[]} before
 * @param {number[]} after
 * @param {boolean} [meaningfulEdit]
 */
export function notifyAssignments(database, module, entityId, actorId, before, after, meaningfulEdit = false) {
  const previous = new Set(before.map(Number));
  const recipients = [...new Set(after.map(Number))]
    .filter((id) => id !== actorId && (!previous.has(id) || meaningfulEdit));
  if (!recipients.length) return;
  const tasks = module === 'tasks';
  void runExternalJob(async () => {
    const locale = resolveHouseholdLocale(database);
    await Promise.all(recipients.map(async (id) => {
      if (readSetting(database, tasks ? 'task_assignment_notifications' : 'calendar_assignment_notifications', id) !== true) return;
      if (!(tasks ? canReceiveTask(database, entityId, id) : canReceiveEvent(database, entityId, id))) return;
      const isNew = !previous.has(id);
      const payload = {
        title: translate(locale, tasks ? 'nav.tasks' : 'nav.calendar'),
        body: translate(locale, isNew ? 'settings.taskAssignmentNoticeBody' : 'settings.assignmentUpdatedNoticeBody'),
        url: `/${module}?open=${entityId}`,
        tag: `${tasks ? 'task' : 'event'}-assignment-${entityId}`,
        priority: 'default',
        renotify: true,
      };
      // The shared sender checks active membership, module permission and
      // household module state. Unlike reminders, only Web Push is requested.
      await sendPersonalNotice(database, id, { module, payload, pushOnly: true });
    }));
  }).catch((err) => log.warn('Could not send an assignment notice:', err?.message || err));
}
