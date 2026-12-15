import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getArchivePetLabel, getRequestArchive, getRomeDate, getRomeDayStart } from '../lib/database';
import { booked, outcomes, requested, shortDate } from '../lib/requestHistory';
import Icon from '../../../shared/ui/Icon';
import { EmptyState, ErrorState, Panel } from './StaffKit';
import RequestStory, { Outcome } from './RequestStory';
import '../styles/request-archive.css';

const PAGE_SIZE = 6;
const filters = { '': 'Tutte', approved: 'Confermate', rejected: 'Rifiutate', withdrawn: 'Ritirate' };

function periods(today) {
  const [year, month, day] = today.split('-').map(Number);
  const date = (delta, d) => new Date(Date.UTC(year, month - 1 + delta, d, 12));
  const until = getRomeDayStart(date(0, day + 1));
  const choices = {
    '30g': { label: 'Ultimi 30 giorni', from: getRomeDayStart(date(0, day - 29)), until },
    '3m': { label: 'Ultimi 3 mesi', from: getRomeDayStart(date(-3, Math.min(day, date(-2, 0).getUTCDate()))), until },
  };
  // Include all months since the introduction of structured requests, even empty ones.
  for (let i = 0; date(i, 1) >= new Date('2026-08-01'); i--) {
    const start = date(i, 1);
    choices[start.toISOString().slice(0, 7)] = {
      label: start.toLocaleString('it-IT', { month: 'long', year: 'numeric', timeZone: 'Europe/Rome' }),
      from: getRomeDayStart(start), until: getRomeDayStart(date(i + 1, 1)),
    };
  }
  return choices;
}

function usePetData(petId, read) {
  const [data, setData] = useState(null);
  useEffect(() => {
    let active = true;
    if (petId) read(petId)
      .then(result => { if (active) setData({ petId, ...result }); })
      .catch(() => { if (active) setData({ petId, error: true }); });
    return () => { active = false; };
  }, [petId, read]);
  return data?.petId === petId ? data : null;
}

const readPetSummary = petId => getRequestArchive({ petId, limit: 1 });

function total(count, outcome) {
  const word = outcome ? outcomes[outcome].toLowerCase() : 'chiusa';
  return count === 1 ? 'richiesta ' + word : 'richieste ' + word.slice(0, -1) + 'e';
}

export function PetRequestHistoryLink({ petId }) {
  const summary = usePetData(petId, readPetSummary);
  const last = summary?.rows?.[0];
  return (
    <Link className="gh-archive-entry" to={'/requests?vista=archivio&cane=' + petId}>
      <span>
        <strong>Storico delle richieste</strong>
        {summary && <span>{summary.error ? 'Conteggio non disponibile' : summary.count + ' ' + total(summary.count)}
          {last?.closed_at && ` · l'ultima ${outcomes[last.outcome].toLowerCase()} il ${shortDate(last.closed_at)}`}
        </span>}
      </span>
      <Icon name="chevron" size={18} />
    </Link>
  );
}

function ArchiveRow({ row, selected, onOpen }) {
  return (
    <button type="button" className="gh-archive-row gh-panel" aria-pressed={selected} onClick={onOpen}>
      <Outcome row={row} />
      <strong className="gh-panel-title">{row.pet_name}</strong>
      <span>{row.owner_name || 'Proprietario non più disponibile'}{row.service_name && ' · ' + row.service_name}</span>
      <span className="gh-archive-date">Chiesta per {requested(row, true)}</span>
      {row.outcome === 'approved' && row.scheduled_at && <strong>Appuntamento {booked(row.scheduled_at, true)}</strong>}
      <Icon name="chevron" size={16} />
    </button>
  );
}

// A filter change remounts this list. Back navigation replays only the previously opened pages.
function ArchiveResults({ query, pet, pages, opened, change, clear }) {
  const [result, setResult] = useState({ rows: [], count: null });
  const [error, setError] = useState('');
  const { rows, count } = result;
  const { search, outcome, petId, period } = query;
  const pending = count === null || rows.length < Math.min(pages * PAGE_SIZE, count);
  useEffect(() => {
    if (!pending) return;
    let active = true;
    setError('');
    const timer = setTimeout(() => {
      getRequestArchive({ ...query, offset: rows.length, limit: PAGE_SIZE }).then(next => {
        if (!active) return;
        // A new closure can shift the offset while the list is open.
        if (rows.length && (count !== next.count || next.rows.some(item => rows.some(r => r.request_id === item.request_id)))) {
          setResult({ rows: [], count: null });
        } else {
          setResult({ rows: [...rows, ...next.rows], count: next.count });
        }
      }).catch(err => { if (active) setError(err.message); });
    }, search && !rows.length ? 220 : 0);
    return () => { active = false; clearTimeout(timer); };
  }, [query, pending, rows, count]);

  if (error) return <ErrorState title="Archivio non disponibile" body={error} />;
  if (count === null) return <p role="status">Caricamento…</p>;
  const name = pet?.pet_name || rows[0]?.pet_name;
  const subject = (petId && name ? ' di ' + name : '') + (search ? ' per «' + search + '»' : '');
  if (!count) {
    const empty = !search && !outcome && !period && !petId;
    const when = period ? (period.label.startsWith('Ultimi') ? ' negli ' + period.label.toLowerCase() : ' a ' + period.label) : '';
    return <Panel><EmptyState
      title={empty ? 'Ancora nessuna richiesta chiusa' : 'Nessuna richiesta' + subject + when}
      body={empty ? 'Quando il salone conferma o rifiuta una richiesta, o il cliente la ritira, la ritrovi qui con la sua storia.'
        : 'Il filtro sul periodo guarda il giorno in cui la richiesta è arrivata.'}
      action={!empty && <button className="gh-archive-control" onClick={clear}>Togli i filtri</button>}
    /></Panel>;
  }
  const current = rows.find(row => row.request_id === opened);
  return (
    <>
      <p className="gh-archive-total" role="status">
        <strong>{count}</strong> {total(count, outcome)}{subject}{period && ' · ' + period.label}{count > 1 && ', dalla più recente'}
      </p>
      <div className="gh-archive-columns">
        <div className="gh-archive-list">
          {rows.map(row => (
            <ArchiveRow key={row.request_id} row={row} selected={row === current}
              onOpen={() => change({ aperta: row.request_id })} />
          ))}
          {pending ? <p role="status">Caricamento…</p> : count > rows.length && (
            <button className="gh-archive-control" onClick={() => change({ pagine: pages + 1 }, true)}>
              Mostra le altre {count - rows.length}
            </button>
          )}
        </div>
        {current && <RequestStory key={opened} row={current} onClose={() => change({ aperta: '' }, true)} />}
      </div>
    </>
  );
}

export default function RequestArchive() {
  const [params, setParams] = useSearchParams();
  const today = getRomeDate();
  const choices = useMemo(() => periods(today), [today]);
  const term = params.get('q') || '';
  const search = term.trim();
  const petId = params.get('cane');
  const pet = usePetData(petId, getArchivePetLabel);
  const outcome = Object.hasOwn(filters, params.get('esito')) ? params.get('esito') : '';
  const key = Object.hasOwn(choices, params.get('periodo')) ? params.get('periodo') : '';
  const period = choices[key];
  const query = useMemo(() => ({ search, outcome, period, petId }), [search, outcome, period, petId]);
  const pages = Math.max(1, parseInt(params.get('pagine'), 10) || 1);

  function change(values, replace = false) {
    const next = new URLSearchParams(params);
    if (!('aperta' in values || 'pagine' in values)) {
      next.delete('aperta');
      next.delete('pagine');
    }
    for (const [field, value] of Object.entries(values)) {
      if (value) next.set(field, value);
      else next.delete(field);
    }
    setParams(next, { replace });
  }

  return (
    <div className="gh-archive">
      {petId && <div className="gh-archive-pet">
        <span>Solo <strong>{pet?.pet_name || 'questa scheda'}</strong>{pet?.owner_name && ' · ' + pet.owner_name}</span>
        <button type="button" className="gh-archive-control" onClick={() => change({ cane: '' })}>Togli</button>
      </div>}
      <div className="gh-archive-filters">
        <label className="gh-archive-search">
          <Icon name="search" size={16} />
          <input type="search" aria-label="Cerca cane o proprietario" placeholder="Cerca cane o proprietario"
            value={term} onChange={event => change({ q: event.target.value }, true)} />
        </label>
        <div className="gh-archive-outcomes" role="group" aria-label="Esito">
          {Object.entries(filters).map(([value, label]) => (
            <button key={value} type="button" aria-pressed={outcome === value}
              onClick={() => change({ esito: value })}>{label}</button>
          ))}
        </div>
        <label className="gh-archive-period" data-active={!!key}>
          Periodo
          <select aria-label="Periodo" value={key} onChange={event => change({ periodo: event.target.value })}>
            <option value="">Tutto il periodo</option>
            {Object.entries(choices).map(([value, item]) => <option key={value} value={value}>{item.label}</option>)}
          </select>
        </label>
      </div>
      <ArchiveResults key={JSON.stringify(query)} query={query} pet={pet} opened={params.get('aperta')}
        pages={pages} change={change} clear={() => setParams({ vista: 'archivio' })} />
    </div>
  );
}
