'use strict';

const supportCases = [
  {id: 'SUP-101', subject: 'Where is my parcel?', channel: 'Storefront', status: 'New', order: 'DEMO-401', delivery: 'Out for delivery', events: ['Storefront delivery question received']},
  {id: 'SUP-102', subject: 'How do I return a lamp?', channel: 'Marketplace', status: 'New', order: 'DEMO-402', delivery: 'Delivered', events: ['Marketplace return question received']},
  {id: 'SUP-103', subject: 'Can I change my address?', channel: 'Email', status: 'Assigned', order: 'DEMO-403', delivery: 'Preparing to dispatch', events: ['Address change assigned to support']},
];

const responseTemplates = {
  Storefront: 'Thanks for your message. Your demo parcel is out for delivery. Check your tracking page for the latest update.',
  Marketplace: 'Thanks for reaching out. Please start a return from your marketplace order page and follow the packing instructions there.',
  Email: 'Thanks for contacting us. A team member will check whether your delivery address can still be changed.',
};

let supportSelection = supportCases[0].id;
let channelFilter = 'All channels';

function renderSupport() {
  const active = supportCases.find((item) => item.id === supportSelection);
  const visible = supportCases.filter((item) => channelFilter === 'All channels' || item.channel === channelFilter);
  Demo.metrics([
    ['New cases', supportCases.filter((item) => item.status === 'New').length],
    ['Assigned', supportCases.filter((item) => item.status === 'Assigned').length],
    ['Resolved', supportCases.filter((item) => item.status === 'Resolved').length],
  ]);
  Demo.toolbar(Demo.field('Channel', Demo.select(['All channels', 'Storefront', 'Marketplace', 'Email'], channelFilter, (value) => {
    channelFilter = value;
    supportSelection = supportCases.find((item) => value === 'All channels' || item.channel === value).id;
    Demo.notice('');
    renderSupport();
  })));
  Demo.table({
    caption: 'Support cases',
    headers: ['Case', 'Subject', 'Channel', 'Status'],
    rows: visible.map((item) => ({id: item.id, values: [item.id, item.subject, item.channel, Demo.badge(item.status)]})),
    active: supportSelection,
    onSelect: (id) => { supportSelection = id; Demo.notice(''); renderSupport(); },
  });

  const order = active.verified
    ? Demo.element('p', `${active.order} · ${active.delivery}`, 'note')
    : Demo.button('Verify demo customer', () => {
      active.verified = true;
      active.events.push('Demo customer verified');
      renderSupport();
    }, true);
  const draft = Demo.element('textarea');
  draft.rows = 4;
  draft.value = active.draft ?? responseTemplates[active.channel];
  const controls = [Demo.button('Save draft', () => {
    if (!draft.value.trim()) {
      Demo.notice('Enter a reply before saving.');
      return;
    }
    active.draft = draft.value.trim();
    active.events.push('Reply draft saved');
    Demo.notice('Draft saved in the demo.');
    renderSupport();
  })];
  if (active.status === 'New') controls.push(Demo.button('Assign to support', () => {
    active.status = 'Assigned';
    active.events.push('Assigned to the support queue');
    Demo.notice('Case assigned.');
    renderSupport();
  }, true));
  if (active.status === 'Assigned') controls.push(Demo.button('Resolve case', () => {
    active.status = 'Resolved';
    active.events.push('Case marked resolved');
    Demo.notice('Case resolved in the demo.');
    renderSupport();
  }, true));

  Demo.detail(active.subject,
    Demo.element('p', `${active.id} · ${active.channel}`, 'muted'),
    order, Demo.field('Reply draft', draft), Demo.actions(...controls),
    Demo.element('h3', 'Case activity'), Demo.timeline(active.events));
}

renderSupport();
