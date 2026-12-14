import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Activity,
  ArrowDownRight,
  BarChart3,
  Beaker,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  Clock3,
  Database,
  ExternalLink,
  FlaskConical,
  Gauge,
  Layers3,
  LineChart,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingDown,
  XCircle
} from 'lucide-react';
import './styles.css';

const instruments = [
  { symbol: 'XAU/USD', name: 'Oro', focus: 'Tasas reales, dólar y riesgo', state: 'Próximo estudio', tone: 'next' },
  { symbol: 'EUR/USD', name: 'Euro / dólar', focus: 'Fed, BCE y sorpresas macro', state: 'M01 analizado', tone: 'tested' },
  { symbol: 'GBP/USD', name: 'Libra / dólar', focus: 'Fed, BoE e inflación', state: 'Pendiente', tone: 'pending' },
  { symbol: 'USD/JPY', name: 'Dólar / yen', focus: 'Diferencial de tasas y carry', state: 'Pendiente', tone: 'pending' },
  { symbol: 'AUD/USD', name: 'Dólar australiano', focus: 'China, commodities y riesgo', state: 'Pendiente', tone: 'pending' },
  { symbol: 'USD/CAD', name: 'Dólar / dólar canadiense', focus: 'Petróleo, Fed y BoC', state: 'Pendiente', tone: 'pending' }
];

const roadmap = [
  { id: 'M01-C-P', title: 'Seguimiento prospectivo', detail: 'Registrar futuras reuniones sin modificar M01-C y resolver una fuente disponible al terminar cada evento.', state: 'Siguiente' },
  { id: 'M01-C', title: 'Trayectoria esperada de tasas', detail: 'La reserva dio +26,51 pb a cinco sesiones, pero su intervalo cruzó cero por 1,28 pb.', state: 'Candidata' },
  { id: 'M04', title: 'Oro, tasas reales y dólar', detail: 'Dos variantes evaluadas. Ninguna mostró ventaja en desarrollo y la reserva quedó cerrada.', state: 'Analizado' },
  { id: 'M05', title: 'Divergencia monetaria', detail: 'Comparar cambios relativos de política y expectativas entre economías.', state: 'Pendiente' }
];

const fmt = (value, digits = 2) => `${value > 0 ? '+' : ''}${value.toLocaleString('es-AR', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;

function StatusPill({ children, tone = 'neutral' }) {
  return <span className={`status-pill status-${tone}`}>{children}</span>;
}

function Metric({ label, value, note, tone }) {
  return <article className={`metric ${tone ? `metric-${tone}` : ''}`}>
    <span>{label}</span>
    <strong>{value}</strong>
    <small>{note}</small>
  </article>;
}

function EmptyForecasts() {
  return <section className="empty-forecast">
    <div className="empty-icon"><SearchCheck size={25} /></div>
    <div>
      <StatusPill tone="research">Investigación en curso</StatusPill>
      <h2>Aún no hay proyecciones activas</h2>
      <p>La app publicará una dirección diaria, semanal o mensual únicamente cuando exista una regla cerrada, un backtest reproducible y una validación fuera de muestra.</p>
    </div>
    <div className="forecast-horizons" aria-label="Horizontes previstos">
      <span><Clock3 size={15} /> Diario</span>
      <span><CalendarDays size={15} /> Semanal</span>
      <span><Layers3 size={15} /> Mensual</span>
    </div>
  </section>;
}

function Overview({ data, m01c, m04, setPage }) {
  return <>
    <header className="page-heading">
      <div><span className="eyebrow">LABORATORIO MACRO CUANTITATIVO</span><h1>El sistema todavía está aprendiendo<span>.</span></h1></div>
      <StatusPill tone="research"><span className="live-dot" /> Fase de investigación</StatusPill>
    </header>

    <div className="metrics-grid">
      <Metric label="MODELOS VALIDADOS" value="0" note="Ninguna señal operable" tone="warning" />
      <Metric label="INSTRUMENTOS" value="6" note="Universo inicial acotado" />
      <Metric label="BACKTESTS" value="4" note="Una candidata inconclusa" tone="warning" />
      <Metric label="DATOS" value="USD 0" note="Fuentes oficiales gratuitas" tone="positive" />
    </div>

    <EmptyForecasts />

    <div className="section-title">
      <div><span className="eyebrow">UNIVERSO INICIAL</span><h2>Mercados bajo estudio</h2></div>
      <small>Sin señales en tiempo real</small>
    </div>
    <div className="instrument-grid">
      {instruments.map(item => <article className="instrument-card" key={item.symbol}>
        <div className="instrument-top"><strong>{item.symbol}</strong><StatusPill tone={item.tone}>{item.state}</StatusPill></div>
        <h3>{item.name}</h3>
        <p>{item.focus}</p>
        <div className="projection-row"><span>Diario <b>—</b></span><span>Semanal <b>—</b></span><span>Mensual <b>—</b></span></div>
      </article>)}
    </div>

    <section className="finding-card finding-candidate">
      <div className="finding-icon"><Target size={25} /></div>
      <div className="finding-main">
        <div className="finding-title"><StatusPill tone="warning">M01-C inconcluso</StatusPill><span>EUR/USD · TRAYECTORIA DE TASAS</span></div>
        <h2>La primera reserva real quedó positiva</h2>
        <p>Las 28 operaciones completas dieron <strong>{fmt(m01c.validation.meanBp)} pb</strong> a cinco sesiones. El intervalo fue {fmt(m01c.validation.ciLow)} a {fmt(m01c.validation.ciHigh)} pb y no superó el criterio previo.</p>
      </div>
      <button type="button" className="text-button" onClick={() => setPage('backtest')}>Ver validación <ChevronRight size={16} /></button>
    </section>
    <section className="finding-card finding-gold">
      <div className="finding-icon"><Beaker size={25} /></div>
      <div className="finding-main">
        <div className="finding-title"><StatusPill tone="warning">M04 inconcluso</StatusPill><span>XAU/USD · TASAS REALES</span></div>
        <h2>Los fundamentos explican el oro, pero esta regla no lo anticipó</h2>
        <p>A cinco sesiones, M04-A produjo <strong>{fmt(m04.models[0].horizons.find(x => x.sessions === 5).meanBp)} pb</strong> y M04-B <strong>{fmt(m04.models[1].horizons.find(x => x.sessions === 5).meanBp)} pb</strong>. Ambos intervalos incluyen cero.</p>
      </div>
      <button type="button" className="text-button" onClick={() => setPage('backtest')}>Comparar modelos <ChevronRight size={16} /></button>
    </section>
  </>;
}

function RangeChart({ rows }) {
  const max = 120;
  return <div className="range-chart" role="img" aria-label="Media e intervalo de confianza por horizonte">
    <div className="axis"><span>−120 pb</span><span>0</span><span>+120 pb</span></div>
    {rows.map(row => {
      const left = ((row.ciLow + max) / (max * 2)) * 100;
      const width = ((row.ciHigh - row.ciLow) / (max * 2)) * 100;
      const point = ((row.meanBp + max) / (max * 2)) * 100;
      return <div className="range-row" key={row.sessions}>
        <strong>{row.sessions}D</strong>
        <div className="range-track">
          <span className="zero-line" />
          <span className="confidence" style={{ left: `${left}%`, width: `${width}%` }} />
          <span className="mean-point" style={{ left: `${point}%` }} />
        </div>
        <b>{fmt(row.meanBp)} pb</b>
      </div>;
    })}
  </div>;
}

const experiments = [
  ['M01-C', 'M01-C', 'EUR/USD · path factor'],
  ['M01', 'M01', 'EUR/USD · FOMC'],
  ['M04-A', 'M04-A', 'Oro · tasas reales'],
  ['M04-B', 'M04-B', 'Oro · tasas + dólar']
];

function ExperimentTabs({ active, onSelect }) {
  return <div className="experiment-switcher" aria-label="Seleccionar experimento">
    {experiments.map(([id, code, label]) => <button type="button" className={active === id ? 'active' : ''} onClick={() => onSelect(id)} key={id}><strong>{code}</strong><span>{label}</span></button>)}
  </div>;
}

function M01CBacktest({ data, onSelect }) {
  return <>
    <ExperimentTabs active="M01-C" onSelect={onSelect} />
    <header className="page-heading compact-heading">
      <div><span className="eyebrow">M01-C · VALIDACIÓN TEMPORAL</span><h1>Trayectoria esperada de tasas<span>.</span></h1><p>EUR/USD · reuniones programadas de la Fed · cinco sesiones</p></div>
      <StatusPill tone="warning"><CircleAlert size={14} /> Validación inconclusa</StatusPill>
    </header>
    <section className="verdict verdict-candidate">
      <Target size={22} />
      <div><strong>La reserva fue positiva, pero no superó el criterio previo.</strong><p>La media fue +26,51 pb y el límite inferior del intervalo quedó en −1,28 pb. La señal merece seguimiento prospectivo, aunque todavía no es operable.</p></div>
    </section>
    <div className="backtest-layout">
      <section className="panel">
        <div className="panel-head"><div><span className="eyebrow">DESARROLLO</span><h2>Comportamiento por horizonte</h2></div><small>Bruto · puntos básicos</small></div>
        <RangeChart rows={data.development} />
        <p className="chart-note">El horizonte de cinco sesiones fue registrado como principal antes de abrir la reserva.</p>
      </section>
      <section className="panel sample-panel">
        <span className="eyebrow">MUESTRA</span>
        <dl>
          <div><dt>Reuniones completas</dt><dd>{data.sample.events}</dd></div>
          <div><dt>Desarrollo</dt><dd>{data.sample.developmentEvents}</dd></div>
          <div><dt>Reserva original</dt><dd>{data.sample.reservedEvents}</dd></div>
          <div><dt>Reserva completada</dt><dd>{data.sample.completedReservedEvents}</dd></div>
          <div><dt>Inicio de reserva</dt><dd>{data.sample.reserveStart}</dd></div>
        </dl>
        <div className="reserve-note reserve-opened"><CheckCircle2 size={17} /><span>Abierta una vez tras el protocolo.</span></div>
      </section>
    </div>
    <section className="panel detail-panel validation-panel">
      <div className="panel-head"><div><span className="eyebrow">RESULTADO PRINCIPAL</span><h2>Reserva · cinco sesiones</h2></div><StatusPill tone="warning">No pasó por 1,28 pb</StatusPill></div>
      <div className="detail-grid">
        <div><span>Media bruta</span><strong className="candidate-number">{fmt(data.validation.meanBp)} pb</strong></div>
        <div><span>Mediana</span><strong>{fmt(data.validation.medianBp)} pb</strong></div>
        <div><span>Operaciones positivas</span><strong>{data.validation.winRate.toLocaleString('es-AR', { maximumFractionDigits: 1 })}%</strong></div>
        <div><span>IC 95 %</span><strong>{fmt(data.validation.ciLow)} a {fmt(data.validation.ciHigh)}</strong></div>
        <div><span>Sin la mejor operación</span><strong>{fmt(data.validation.withoutBest)} pb</strong></div>
      </div>
      <div className="benchmark-grid benchmark-three">
        <div><span>Desarrollo</span><strong>{fmt(data.development.find(item => item.sessions === 5).meanBp)} pb</strong></div>
        <div><span>Reserva</span><strong>{fmt(data.validation.meanBp)} pb</strong></div>
        <div><span>Muestra completa descriptiva</span><strong>{fmt(data.combinedDescriptive.meanBp)} pb</strong></div>
      </div>
      <p className="experiment-warning"><ShieldCheck size={16} /> El protocolo quedó registrado en GitHub antes de consultar la reserva. El resultado combinado es descriptivo y no reemplaza el criterio de validación.</p>
    </section>
    <section className="two-column">
      <div className="panel"><div className="panel-head"><div><span className="eyebrow">LÍMITES</span><h2>Por qué aún no genera operaciones</h2></div></div><ul className="limit-list">{data.limitations.map(item => <li key={item}><CircleAlert size={15} />{item}</li>)}</ul></div>
      <div className="panel"><div className="panel-head"><div><span className="eyebrow">AUDITORÍA</span><h2>Protocolo, datos y resultado</h2></div></div><div className="source-list">{data.sources.map(source => <a href={source.url} target="_blank" rel="noreferrer" key={source.url}><Database size={16} /><span>{source.label}</span><ExternalLink size={14} /></a>)}</div></div>
    </section>
  </>;
}

function M04Backtest({ data, activeId, onSelect }) {
  const [selected, setSelected] = useState(5);
  const model = data.models.find(item => item.id === activeId);
  const row = useMemo(() => model.horizons.find(item => item.sessions === selected), [model, selected]);
  const decisions = activeId === 'M04-A' ? data.sample.realYieldDecisions : data.sample.combinedDecisions;
  return <>
    <ExperimentTabs active={activeId} onSelect={onSelect} />
    <header className="page-heading compact-heading">
      <div><span className="eyebrow">{activeId} · BACKTEST DE DESARROLLO</span><h1>{model.name}<span>.</span></h1><p>{model.description}</p></div>
      <StatusPill tone="warning"><CircleAlert size={14} /> Inconcluso</StatusPill>
    </header>
    <section className="verdict verdict-warning">
      <CircleAlert size={22} />
      <div><strong>No apareció una ventaja estadística.</strong><p>Todos los intervalos incluyen cero. La muestra reservada permanece cerrada y los costes no están descontados.</p></div>
    </section>
    <div className="backtest-layout">
      <section className="panel">
        <div className="panel-head"><div><span className="eyebrow">RESULTADO POR HORIZONTE</span><h2>Retorno medio e incertidumbre</h2></div><small>Bruto · puntos básicos</small></div>
        <RangeChart rows={model.horizons} />
        <p className="chart-note">La línea clara marca cero. La banda representa el intervalo de confianza del 95 % estimado mediante remuestreo de decisiones semanales.</p>
      </section>
      <section className="panel sample-panel">
        <span className="eyebrow">MUESTRA</span>
        <dl>
          <div><dt>Decisiones de desarrollo</dt><dd>{decisions}</dd></div>
          <div><dt>Decisiones reservadas</dt><dd>{data.sample.reservedDecisions}</dd></div>
          <div><dt>Inicio de precios</dt><dd>{data.sample.priceStart}</dd></div>
          <div><dt>Inicio de reserva</dt><dd>{data.sample.reserveStart}</dd></div>
          <div><dt>Último precio disponible</dt><dd>{data.sample.priceEnd}</dd></div>
        </dl>
        <div className="reserve-note"><ShieldCheck size={17} /><span>La reserva no fue consultada.</span></div>
      </section>
    </div>
    <section className="panel detail-panel">
      <div className="panel-head horizon-head"><div><span className="eyebrow">DETALLE</span><h2>Comparación por horizonte</h2></div><div className="horizon-tabs">{model.horizons.map(item => <button className={selected === item.sessions ? 'active' : ''} onClick={() => setSelected(item.sessions)} key={item.sessions}>{item.sessions}D</button>)}</div></div>
      <div className="detail-grid">
        <div><span>Media de la señal</span><strong className={row.meanBp < 0 ? 'negative-number' : ''}>{fmt(row.meanBp)} pb</strong></div>
        <div><span>Mediana</span><strong>{fmt(row.medianBp)} pb</strong></div>
        <div><span>Operaciones positivas</span><strong>{row.winRate.toLocaleString('es-AR', { maximumFractionDigits: 1 })}%</strong></div>
        <div><span>IC 95 %</span><strong>{fmt(row.ciLow)} a {fmt(row.ciHigh)}</strong></div>
        <div><span>Sin la mejor decisión</span><strong>{fmt(row.withoutBest)} pb</strong></div>
      </div>
      <div className="benchmark-grid benchmark-two">
        <div><span>Siempre largo en oro</span><strong>{fmt(row.alwaysLong)} pb</strong></div>
        <div><span>Momentum previo del oro</span><strong>{fmt(row.goldMomentum)} pb</strong></div>
      </div>
      <p className="experiment-warning"><Beaker size={16} /> El +18,04 pb de M04-A a veinte sesiones no supera al largo pasivo en las mismas fechas y su intervalo incluye cero.</p>
    </section>
    <section className="two-column">
      <div className="panel"><div className="panel-head"><div><span className="eyebrow">LÍMITES</span><h2>Qué impide usarlo como señal</h2></div></div><ul className="limit-list">{data.limitations.map(item => <li key={item}><CircleAlert size={15} />{item}</li>)}</ul></div>
      <div className="panel"><div className="panel-head"><div><span className="eyebrow">FUENTES</span><h2>Datos y reproducción</h2></div></div><div className="source-list">{data.sources.map(source => <a href={source.url} target="_blank" rel="noreferrer" key={source.url}><Database size={16} /><span>{source.label}</span><ExternalLink size={14} /></a>)}</div></div>
    </section>
  </>;
}

function Backtest({ data, m01c, m04 }) {
  const [experiment, setExperiment] = useState('M01-C');
  const [selected, setSelected] = useState(5);
  const row = useMemo(() => data.horizons.find(item => item.sessions === selected), [data, selected]);
  if (experiment === 'M01-C') return <M01CBacktest data={m01c} onSelect={setExperiment} />;
  if (experiment !== 'M01') return <M04Backtest data={m04} activeId={experiment} onSelect={setExperiment} />;
  return <>
    <ExperimentTabs active={experiment} onSelect={setExperiment} />
    <header className="page-heading compact-heading">
      <div><span className="eyebrow">BACKTEST 01</span><h1>M01 · Continuación FOMC<span>.</span></h1><p>EUR/USD, entrada aproximada al mediodía de Nueva York</p></div>
      <StatusPill tone="negative"><XCircle size={14} /> Descartado en desarrollo</StatusPill>
    </header>

    <section className="verdict">
      <CircleAlert size={22} />
      <div><strong>La hipótesis no avanzó a validación.</strong><p>Fue negativa en los cinco horizontes. El intervalo del horizonte de cinco sesiones incluye cero y los costes empeorarían el resultado.</p></div>
    </section>

    <div className="backtest-layout">
      <section className="panel">
        <div className="panel-head"><div><span className="eyebrow">RESULTADO POR HORIZONTE</span><h2>Retorno medio e incertidumbre</h2></div><small>Bruto · puntos básicos</small></div>
        <RangeChart rows={data.horizons} />
        <p className="chart-note">La línea clara marca cero. La banda representa el intervalo de confianza del 95 % estimado mediante remuestreo de reuniones.</p>
      </section>
      <section className="panel sample-panel">
        <span className="eyebrow">MUESTRA</span>
        <dl>
          <div><dt>Reuniones disponibles</dt><dd>{data.sample.availableMeetings}</dd></div>
          <div><dt>Reuniones de desarrollo</dt><dd>{data.sample.developmentMeetings}</dd></div>
          <div><dt>Operaciones válidas</dt><dd>{data.sample.validOperations}</dd></div>
          <div><dt>Reserva cerrada</dt><dd>{data.sample.reservedMeetings}</dd></div>
          <div><dt>Período</dt><dd>{data.sample.developmentPeriod}</dd></div>
        </dl>
        <div className="reserve-note"><ShieldCheck size={17} /><span>La reserva no fue consultada.</span></div>
      </section>
    </div>

    <section className="panel detail-panel">
      <div className="panel-head horizon-head"><div><span className="eyebrow">DETALLE</span><h2>Comparación limpia por horizonte</h2></div><div className="horizon-tabs">{data.horizons.map(item => <button className={selected === item.sessions ? 'active' : ''} onClick={() => setSelected(item.sessions)} key={item.sessions}>{item.sessions}D</button>)}</div></div>
      <div className="detail-grid">
        <div><span>Media de la señal</span><strong className="negative-number">{fmt(row.meanBp)} pb</strong></div>
        <div><span>Mediana</span><strong>{fmt(row.medianBp)} pb</strong></div>
        <div><span>Operaciones positivas</span><strong>{row.winRate.toLocaleString('es-AR', { maximumFractionDigits: 1 })}%</strong></div>
        <div><span>IC 95 %</span><strong>{fmt(row.ciLow)} a {fmt(row.ciHigh)}</strong></div>
        <div><span>Sin la mejor reunión</span><strong>{fmt(row.withoutBest)} pb</strong></div>
      </div>
      <div className="benchmark-grid">
        <div><span>Siempre largo</span><strong>{fmt(row.alwaysLong)} pb</strong></div>
        <div><span>Siempre corto</span><strong>{fmt(row.alwaysShort)} pb</strong></div>
        <div><span>Momentum del evento</span><strong>{fmt(row.eventMomentum)} pb</strong></div>
      </div>
      <p className="experiment-warning"><Beaker size={16} /> Invertir la regla después de observar estos resultados es una hipótesis nueva. Su ganancia aparente no es evidencia validada.</p>
    </section>

    <section className="two-column">
      <div className="panel"><div className="panel-head"><div><span className="eyebrow">LÍMITES</span><h2>Qué falta para una prueba más fiel</h2></div></div><ul className="limit-list">{data.limitations.map(item => <li key={item}><CircleAlert size={15} />{item}</li>)}</ul></div>
      <div className="panel"><div className="panel-head"><div><span className="eyebrow">FUENTES</span><h2>Datos y reproducción</h2></div></div><div className="source-list">{data.sources.map(source => <a href={source.url} target="_blank" rel="noreferrer" key={source.url}><Database size={16} /><span>{source.label}</span><ExternalLink size={14} /></a>)}</div></div>
    </section>
  </>;
}

function Research() {
  return <>
    <header className="page-heading compact-heading"><div><span className="eyebrow">INVESTIGACIÓN</span><h1>Próximas hipótesis<span>.</span></h1><p>Cada estudio debe poder fallar antes de convertirse en una señal.</p></div></header>
    <section className="research-intro"><FlaskConical size={28} /><div><h2>El próximo foco será seguir M01-C en tiempo real</h2><p>La reserva fue favorable pero inconclusa. Ahora importa registrar nuevas reuniones sin cambiar la regla y resolver cómo calcular el factor al finalizar cada evento.</p></div><StatusPill tone="next">Siguiente</StatusPill></section>
    <div className="roadmap-list">{roadmap.map((item, index) => <article key={item.id}><span className="roadmap-index">{String(index + 1).padStart(2, '0')}</span><div><div className="roadmap-title"><strong>{item.id}</strong><h2>{item.title}</h2></div><p>{item.detail}</p></div><StatusPill tone={item.state === 'Siguiente' ? 'next' : item.state === 'Candidata' ? 'warning' : item.state === 'Analizado' ? 'tested' : 'pending'}>{item.state}</StatusPill></article>)}</div>
    <section className="principles">
      <span className="eyebrow">REGLAS DEL LABORATORIO</span>
      <div className="principle-grid">
        <div><Target size={20} /><strong>Hipótesis cerrada</strong><p>Dirección, entrada, salida y costes definidos antes de ver resultados.</p></div>
        <div><ShieldCheck size={20} /><strong>Reserva temporal</strong><p>Una parte de la muestra permanece cerrada hasta congelar la regla.</p></div>
        <div><Gauge size={20} /><strong>Probabilidad calibrada</strong><p>Un porcentaje histórico no se publica como probabilidad individual sin comprobarlo.</p></div>
        <div><BookOpen size={20} /><strong>Fuente auditable</strong><p>Cada dato conserva origen, versión y momento real de disponibilidad.</p></div>
      </div>
    </section>
  </>;
}

function App() {
  const [page, setPage] = useState('overview');
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    Promise.all(['/data/m01.json', '/data/m01c.json', '/data/m04.json'].map(path => fetch(path).then(response => {
      if (!response.ok) throw new Error(`No se pudo cargar ${path}`);
      return response.json();
    }))).then(([m01, m01c, m04]) => setData({ m01, m01c, m04 })).catch(() => setError(true));
  }, []);

  const nav = [
    ['overview', Activity, 'Resumen'],
    ['backtest', BarChart3, 'Backtesting'],
    ['research', FlaskConical, 'Investigación']
  ];

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><LineChart size={21} /></div><div><strong>Macro</strong><span>Opportunities</span></div></div>
      <nav>{nav.map(([id, Icon, label]) => <button type="button" className={page === id ? 'active' : ''} onClick={() => setPage(id)} key={id}><Icon size={17} /><span>{label}</span>{id === 'backtest' && <b>4</b>}</button>)}</nav>
      <div className="sidebar-note"><Sparkles size={16} /><div><strong>Etapa 1</strong><span>Descubrimiento y validación</span></div></div>
      <a className="repo-link" href="https://github.com/igng11/macro-oportunities" target="_blank" rel="noreferrer">Repositorio <ExternalLink size={13} /></a>
    </aside>
    <div className="main-column">
      <div className="topbar"><span><span className="live-dot" /> Datos experimentales</span><span>Actualizado 14/12/2026</span></div>
      <main>
        {error && <div className="load-error"><CircleAlert size={18} />No se pudieron cargar los informes.</div>}
        {!data && !error && <div className="loading"><span /> Cargando investigación…</div>}
        {data && page === 'overview' && <Overview data={data.m01} m01c={data.m01c} m04={data.m04} setPage={setPage} />}
        {data && page === 'backtest' && <Backtest data={data.m01} m01c={data.m01c} m04={data.m04} />}
        {data && page === 'research' && <Research />}
      </main>
      <footer><span>Macro Opportunities · Investigación experimental</span><span>No constituye asesoramiento financiero</span></footer>
    </div>
  </div>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
