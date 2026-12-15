import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getRequestHistory } from '../lib/database';
import { booked, describeEvent, knownDate, outcomes, requested, shortDate, stamp } from '../lib/requestHistory';
import { ErrorState } from './StaffKit';
import Icon from '../../../shared/ui/Icon';

export function Outcome({ row, detail = false }) {
  const deleted = row.outcome === 'deleted';
  return (
    <span className="gh-archive-status">
      <span className={'gh-state-tag gh-state-tag--' + (row.outcome === 'approved' ? 'success' : 'neutral')}>
        {outcomes[row.outcome]}
      </span>
      {row.closed_at && <span>{deleted ? 'eliminata' : 'chiusa'} il {shortDate(row.closed_at, detail)}</span>}
      {!detail && row.snapshot_at && <span>· storia dal {shortDate(row.snapshot_at)}</span>}
    </span>
  );
}

function BeforeRegister({ row, snapshot }) {
  const dates = [
    ['Arrivata', row.arrived_at],
    ['Ultima risposta del salone', snapshot.staff_responded_at],
    ['Ultima risposta del cliente', snapshot.customer_responded_at],
    ['Ritirata', snapshot.withdrawn_at],
  ];
  return (
    <div className="gh-archive-before">
      <strong>Prima del registro</strong>
      <p>Il registro delle richieste è attivo dal {new Date(row.snapshot_at).toLocaleDateString('it-IT', {
        dateStyle: 'long', timeZone: 'Europe/Rome',
      })}. Di questa richiesta conosciamo solo queste date, non i passaggi in mezzo.</p>
      <dl>{dates.map(([label, date]) => date && (
        <div key={label}><dt>{label}</dt><dd>{knownDate(date)}</dd></div>
      ))}</dl>
    </div>
  );
}

function Timeline({ events, row }) {
  const snapshot = events.find(event => event.action === 'SNAPSHOT');
  return (
    <>
      {snapshot && <BeforeRegister row={row} snapshot={snapshot.after_state} />}
      <h3 className="gh-eyebrow gh-eyebrow--staff">Storia</h3>
      <ol className="gh-archive-events">
        {events.map(event => {
          const { text, last, alternatives } = describeEvent(event, row);
          const actor = { staff: 'Salone', customer: 'Cliente', system: 'Sistema' }[event.actor_kind];
          return (
            <li key={event.id} data-actor={event.actor_kind}>
              <div><strong>{actor || 'Sistema'}</strong> · {stamp(event.occurred_at)}</div>
              <p>{text}</p>
              {alternatives && <ul>{alternatives.map((item, index) => <li key={index}>{item}</li>)}</ul>}
              {last && <ul><li>{last}</li></ul>}
            </li>
          );
        })}
      </ol>
    </>
  );
}

export default function RequestStory({ row, onClose }) {
  const [events, setEvents] = useState(null);
  const [error, setError] = useState('');
  const story = useRef(null);
  useEffect(() => {
    let active = true;
    const node = story.current;
    node.focus({ preventScroll: true });
    if (node.getBoundingClientRect().top < 0 || window.matchMedia('(max-width: 979px)').matches) {
      node.scrollIntoView({ block: 'start' });
    }
    getRequestHistory(row.request_id)
      .then(data => { if (active) setEvents(data); })
      .catch(err => { if (active) setError(err.message); });
    return () => { active = false; };
  }, [row.request_id]);

  return (
    <section ref={story} tabIndex={-1} aria-label="Storia richiesta" className="gh-archive-story gh-panel">
      <button type="button" onClick={onClose} className="gh-archive-control gh-archive-back">
        <Icon name="chevron-left" size={16} />Archivio
      </button>
      <header>
        <Outcome row={row} detail />
        <h2>{row.pet_name}</h2>
        <p>{row.owner_name || 'Proprietario non più disponibile'}{row.owner_phone && ' · ' + row.owner_phone}</p>
      </header>
      <dl className="gh-archive-info">
        {[
          ['Indicazione', row.service_name],
          ['Chiesta per', requested(row)],
          ['Appuntamento', row.outcome === 'approved' && row.scheduled_at && booked(row.scheduled_at)],
        ].map(([label, value]) => value && (
          <div key={label}><dt className="gh-eyebrow gh-eyebrow--staff">{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      {error ? <ErrorState title="Storia non disponibile" body={error} />
        : events ? <Timeline events={events} row={row} /> : <p role="status">Caricamento…</p>}
      {row.pet_available ? (
        <Link className="gh-archive-control" to={'/client/' + row.pet_id} state={{ fromRequestArchive: true }}>
          Apri la scheda di {row.pet_name}
        </Link>
      ) : <p>La scheda di {row.pet_name} non esiste più: da qui non si apre.</p>}
    </section>
  );
}
