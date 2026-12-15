export const outcomes = {
  approved: 'Confermata', rejected: 'Rifiutata', withdrawn: 'Ritirata', deleted: 'Scheda eliminata',
};

const format = (value, options) => new Date(value).toLocaleString('it-IT', { timeZone: 'Europe/Rome', ...options });
export const shortDate = (value, year = false) => format(value, {
  day: '2-digit', month: '2-digit', year: year ? 'numeric' : undefined,
});
const day = (value, brief = false) => format(value, {
  weekday: brief ? 'short' : 'long', day: 'numeric', month: brief ? 'short' : 'long',
});
const time = value => format(value, { hour: '2-digit', minute: '2-digit' });
export const stamp = value => format(value, { day: 'numeric', month: 'short' }) + ' · ' + time(value);
export const knownDate = value => day(value) + ', ' + time(value);
export const booked = (value, brief) => day(value, brief) + ' alle ' + time(value);
const slot = ({ date, time }) => day(date) + (time ? ' alle ' + time.slice(0, 5) : '');

export function requested(state, brief = false) {
  const period = {
    morning: brief ? 'mattina' : 'mattina (9–13)',
    afternoon: brief ? 'pomeriggio' : 'pomeriggio (13–19)',
    flexible: 'mattina o pomeriggio',
  }[state.time_preference];
  return [day(state.desired_date, brief), period].filter(Boolean).join(', ');
}

export function describeEvent(event, row) {
  const { action, before_state: before, after_state: after } = event;
  if (action === 'DELETE') {
    return { text: `La scheda di ${row.pet_name} è stata eliminata, e la richiesta con lei. Questa storia resta.` };
  }
  const alternatives = (after.proposed_alternatives || []).map(slot);
  const appointment = row.scheduled_at && after.status === 'approved' ? booked(row.scheduled_at) : '';
  if (action === 'SNAPSHOT') {
    const status = outcomes[after.status]?.toLowerCase() || 'in attesa';
    return {
      text: `Inizio del registro. La richiesta in quel momento era ${status}${appointment ? ', con appuntamento ' + appointment : ''}.`,
      last: alternatives.length ? 'Alternative proposte per ultime: ' + alternatives.join(' · ') : '',
    };
  }
  if (action === 'INSERT') {
    const service = row.service_name ? ' · ' + row.service_name : '';
    const note = after.has_coat_notes ? ' Ha lasciato una nota sul manto.' : '';
    return { text: `Richiesta inviata per ${requested(after)}${service}.${note}` };
  }
  if (after.status !== before.status) {
    if (after.status === 'approved') {
      return { text: `Il salone ha confermato la richiesta${appointment ? ': appuntamento ' + appointment : ''}.` };
    }
    if (after.status === 'rejected') return { text: 'Il salone ha rifiutato la richiesta.' };
    if (after.status === 'withdrawn') return { text: 'Il cliente ha ritirato la richiesta.' };
  }
  if (after.alternatives_round > before.alternatives_round) {
    const round = after.alternatives_round;
    const count = alternatives.length;
    const quantity = ['', 'una', 'due', 'tre'][count] || count;
    const options = count === 1 ? (round > 1 ? 'un’altra alternativa' : 'un’alternativa')
      : (round > 1 ? 'altre ' : '') + quantity + ' alternative';
    return {
      text: `Il salone ha proposto ${options}${round > 1 ? ' (giro ' + round + ')' : ''}:`,
      alternatives,
    };
  }
  if (before.customer_response !== after.customer_response || before.customer_responded_at !== after.customer_responded_at) {
    if (after.customer_response === 'accepted') {
      const choice = { date: after.chosen_date, time: after.chosen_time };
      const index = (before.proposed_alternatives || []).findIndex(item =>
        item.date === choice.date && item.time?.slice(0, 5) === choice.time?.slice(0, 5));
      const ordinal = ['la prima', 'la seconda', 'la terza'][index];
      return { text: `Il cliente ha scelto${ordinal ? ' ' + ordinal + ':' : ''} ${slot(choice)}.` };
    }
    if (after.customer_response === 'declined') {
      const change = after.desired_date && after.desired_date !== before.desired_date;
      return { text: 'Il cliente ha rifiutato le alternative' + (change
        ? " e ha indicato un'altra data: " + requested(after) + '.'
        : ", senza indicare un'altra data.") };
    }
  }
  return { text: 'Il salone ha aggiornato la richiesta.' };
}
