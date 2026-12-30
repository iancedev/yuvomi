/**
 * CORE-006: a personal Web Push notice for a newly assigned task.
 * Call after the assignment transaction commits. Delivery is best effort,
 * never part of the task write; the notice contains no task title or notes.
 */
import { rowVisible } from '../authorize/index.ts';
import { createLogger } from '../logger.js';
import { readSetting } from '../settings/registry.ts';
import { resolveHouseholdLocale, translate } from '../utils/i18n.js';
import { runExternalJob } from '../utils/restore-state.js';
import { sendPersonalNotice } from './notifications.js';

const log = createLogger('TaskAssignmentNotices');

/**
 * @param {any} database
 * @param {number} taskId
 * @param {number} actorId
 * @param {number[]} before
 * @param {number[]} after
 */
export function notifyTaskAssignments(database, taskId, actorId, before, after) {
  const previous = new Set(before.map(Number));
  const recipients = [...new Set(after.map(Number))]
    .filter((id) => id !== actorId && !previous.has(id));
  if (!recipients.length) return;

  void runExternalJob(async () => {
    const locale = resolveHouseholdLocale(database);
    const payload = {
      title: translate(locale, 'nav.tasks'),
      body: translate(locale, 'settings.taskAssignmentNoticeBody'),
      url: `/tasks?open=${taskId}`,
      tag: `task-assignment-${taskId}`,
      priority: 'default',
      renotify: true,
    };
    await Promise.all(recipients.map(async (id) => {
      if (readSetting(database, 'task_assignment_notifications', id) !== true) return;
      const task = database.prepare('SELECT * FROM tasks WHERE id = ? AND status != ? AND archived_at IS NULL')
        .get(taskId, 'done');
      if (!task || !rowVisible(database, 'tasks', task, id)) return;
      if (!database.prepare('SELECT 1 FROM task_assignments WHERE task_id = ? AND user_id = ?').get(taskId, id)) return;
      // The shared sender checks active membership, module permission and
      // household module state. Unlike reminders, only Web Push is requested.
      await sendPersonalNotice(database, id, { module: 'tasks', payload, pushOnly: true });
    }));
  }).catch((err) => log.warn('Could not send a task assignment notice:', err?.message || err));
}
