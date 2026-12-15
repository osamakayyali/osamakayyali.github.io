// The samples are deliberately local. No activity history, voice or customer data is requested.
export function reconcile(receipts, log) {
  const byId = new Map(log.map((call) => [call.id, call.version]));
  return receipts.map(({ id, version }) =>
    !byId.has(id) ? 'missing' : byId.get(id) === version ? 'match' : 'conflict',
  );
}

export function weightedScores(episodes) {
  const total = episodes.reduce((n, e) => n + e.prompts, 0);
  return episodes[0].scores.map((_, i) =>
    episodes.reduce((sum, e) => sum + e.prompts * e.scores[i], 0) / total,
  );
}

export function coachReport(note) {
  const [observations, next] = note.split(' Next time, ');
  return { observations, focus: next.charAt(0).toUpperCase() + next.slice(1) };
}

const examples = {
  tomo: {
    label: 'Tomo Coach',
    context: 'In development · Fictional training notes',
    question: 'What should the next coach know?',
    options: ['Passing', 'Movement'],
    method: 'This example splits a prepared transcript at “Next time”. It preserves the coach’s words and separates the next drill from the observations. No microphone or AI service runs here.',
    render(append, i) {
      const notes = [
        'Checked both shoulders. Found the winger twice. Next time, play the return pass first time.',
        'Ran beyond the last defender. Started the run early. Next time, wait for the midfielder to look up.',
      ];
      const report = coachReport(notes[i]);
      append('blockquote', '“' + notes[i] + '”');
      append('strong', 'Player record  /  Training');
      append('p', report.observations);
      append('b', 'Next drill  /  ' + report.focus);
    },
  },
  tesera: {
    label: 'Tesera Flight Recorder',
    context: 'Local prototype · Sample API receipts',
    question: 'Did the agent log every call?',
    options: ['Missing call', 'Wrong version', 'Complete'],
    method: 'After the Zurich pitch I built a local flight recorder. It compares a chain of signed agent checkpoints with independent API receipts. A separate witness timestamps both. This page demonstrates just the comparison, joining fictional records by call ID and checking the returned version.',
    render(append, i) {
      const calls = [
        { id:'A', version:'v2', name:'Open case' },
        { id:'B', version:'v8', name:'Read policy' },
        { id:'C', version:'v1', name:'Save reply' },
      ];
      const log = i === 0 ? [calls[0],calls[2]] : calls.map(c =>
        c.id === 'B' && i === 1 ? {...c,version:'v7'} : c
      );
      const results = reconcile(calls, log);
      const table = append('table');
      for (const row of [['Call','API','Log','Check'], ...calls.map((c, j) =>
        [c.name, c.version, log.find(l=>l.id===c.id)?.version || 'None', results[j]]
      )]) {
        const tr = table.insertRow();
        if (row[3]==='missing'||row[3]==='conflict') tr.className='flag';
        for (const field of row) {
          const cell = document.createElement(table.rows.length===1?'th':'td');
          cell.textContent = field;
          tr.append(cell);
        }
      }
      append('b',results.includes('missing')?'The policy lookup is missing from the agent log.':
        results.includes('conflict')?'The agent recorded v7. The service returned v8.':'All three receipts match the agent log.');
    },
  },
  aq: {
    label: 'Agent Quotient',
    context: 'Open source · Sample scores out of ten',
    question: 'How does a second session change the result?',
    options: ['First session', 'Both sessions'],
    method: 'AQ groups Claude Code and Codex work into episodes. A model scores each against a rubric, using test and commit outcomes as evidence. This example runs the aggregation on fictional scores. Each prompt has equal weight, so a six-prompt episode counts three times as much as one with two.',
    render(append, i) {
      const scores = weightedScores([
        {prompts:6, scores:[9,6,4,7,6]},
        {prompts:2, scores:[7,10,10,9,10]},
      ].slice(0,i+1));
      ['Shipping','Direction','Craft','User sense','Foresight'].forEach((name,j)=>{
        const line = append('div',name);
        const bar = document.createElement('meter');
        bar.max = 10;
        bar.value = scores[j];
        bar.setAttribute('aria-label',name);
        line.append(bar, scores[j].toFixed(1));
      });
      append('b', i?'Craft rose to 5.5. Six prompts scored 4, two scored 10.':'Six prompts. The feature shipped without a test.');
    },
  },
};

export function openExample(id, content) {
  const panel = document.querySelector('#activity');
  const demo = examples[id];
  panel.replaceChildren();
  panel.classList.add('example');
  panel.addEventListener('close', () => panel.classList.remove('example'), {once:true});
  function add(tag, text, parent=panel) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    parent.append(el);
    return el;
  }
  const header = add('header');
  add('h2',demo.label,header);
  const close = add('button','Close',header);
  close.className = 'dismiss';
  close.onclick = () => panel.close();
  const body = add('div');
  body.className='bench';
  const controls=add('div',null,body);
  add('small',demo.context,controls);
  add('p',demo.question,controls);
  const choices = add('div',null,controls);
  const result = add('section',null,body);
  result.setAttribute('aria-live','polite');
  result.setAttribute('aria-atomic','true');
  const details = add('details',null,body);
  add('summary','How it works',details);
  add('p', demo.method,details);
  if (id==='aq') {
    const source = add('a','Read the AQ source ↗',details);
    source.href = content.projects.find(p=>p.url?.endsWith('/agent-quotient')).url;
    source.target = '_blank';
    source.rel = 'noopener';
  }
  function select(index) {
    Array.from(choices.children).forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
    result.replaceChildren();
    demo.render((tag, text) => add(tag, text, result), index);
    body.scrollTop=0;
  }
  demo.options.forEach((label,i)=>{
    add('button',label,choices).onclick = ()=>select(i);
  });
  select(0);
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
  choices.firstChild.focus({preventScroll:true});
}
