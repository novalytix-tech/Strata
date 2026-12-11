// Sample data for the frontend. Shapes match the planned MongoDB documents:
//   Household  { _id, lot, unit, name, type, mobile, pin }
//   Request    { _id, number, lot, residentName, category, scenario, priority, suggested, location,
//                description, access, enter, waOptIn, status, assignee, createdAt, acknowledgedAt,
//                resolvedAt, rating, events: [{ type, by, text, internal, at }] }
//   Alert      { _id, at, rule, requestId, reqNumber, to, toLabel, message, status }
// Times are generated relative to "now" so the dashboard always looks live.

const H = 3600e3;

export const HOUSEHOLDS = [
  { _id: 'L01', lot: 1, unit: 'Unit 1, 83 Vasanta Glade', name: 'Priya Bathla', type: 'Owner-occupier', mobile: '0412 345 001', pin: '1001' },
  { _id: 'L02', lot: 2, unit: 'Unit 2, 83 Vasanta Glade', name: 'James O’Connor', type: 'Owner', mobile: '0412 345 002', pin: '1002' },
  { _id: 'L03', lot: 3, unit: 'Unit 3, 83 Vasanta Glade', name: 'Mei Lin Tan', type: 'Tenant', mobile: '', pin: '1003' },
  { _id: 'L04', lot: 4, unit: 'Unit 4, 83 Vasanta Glade', name: 'Arjun Mehta', type: 'Owner-occupier', mobile: '0412 345 004', pin: '1004' },
  { _id: 'L05', lot: 5, unit: 'Unit 5, 83 Vasanta Glade', name: 'Sophie Nguyen', type: 'Tenant', mobile: '0412 345 005', pin: '1005' },
  { _id: 'L06', lot: 6, unit: 'Unit 6, 83 Vasanta Glade', name: 'Daniel Rossi', type: 'Owner', mobile: '', pin: '1006' },
  { _id: 'L07', lot: 7, unit: 'Unit 7, 83 Vasanta Glade', name: 'Fatima Hassan', type: 'Owner-occupier', mobile: '0412 345 007', pin: '1007' },
  { _id: 'L08', lot: 8, unit: 'Unit 8, 83 Vasanta Glade', name: 'Liam Walker', type: 'Tenant', mobile: '0412 345 008', pin: '1008' },
  { _id: 'L09', lot: 9, unit: 'Unit 9, 83 Vasanta Glade', name: 'Ananya Iyer', type: 'Owner', mobile: '0412 345 009', pin: '1009' },
  { _id: 'L10', lot: 10, unit: 'Unit 10, 83 Vasanta Glade', name: 'Chloe Martin', type: 'Owner-occupier', mobile: '0412 345 010', pin: '1010' },
];

// [lot, category, scenario, priority, location, description, status, assignee, hoursAgo, ackAfterH, resolveAfterH, rating]
const ROWS = [
  ['L04', 'plumbing', 'Water leaking into my lot from above or next door', 'Critical', 'Inside my lot', 'Water dripping through the bathroom ceiling light fitting. Towels down, power to bathroom off.', 'In progress', 'Woodcroft Plumbing (on call)', 6, 1, null],
  ['L07', 'security', 'Main gate or garage door stuck open (security risk)', 'Critical', 'Entry, mailboxes & gates', 'Front vehicle gate has been stuck open since this morning – motor hums but gate will not close.', 'Submitted', '', 5, null, null],
  ['L02', 'grounds', 'Lawn mowing or garden maintenance overdue', 'Non-critical', 'Gardens & grounds', 'Front lawns and nature strip have not been mowed for about four weeks.', 'Acknowledged', '', 50, 20, null],
  ['L09', 'waste', 'Missed council bin collection', 'Non-critical', 'Bin area', 'Yellow recycling bins were not collected on Tuesday.', 'Resolved', 'Strata manager', 96, 3, 48, 5],
  ['L04', 'electrical', 'Common area light globe out', 'Non-critical', 'Driveway / car park', 'Light above visitor bay 2 is out.', 'Assigned', 'Sparky Bros Electrical', 30, 6, null],
  ['L01', 'roof', 'Blocked or overflowing gutters / downpipes', 'Non-critical', 'Building exterior / roof', 'Gutter above Unit 1 entry overflows in heavy rain and splashes the front door.', 'On hold', 'Glade Roofing', 140, 10, null],
  ['L05', 'pests', 'Wasp or bee nest near a walkway', 'Critical', 'Gardens & grounds', 'Wasp nest under the letterbox canopy – kids walk past it to school.', 'Resolved', 'PestAway Adelaide', 200, 1.5, 20, 5],
  ['L08', 'parking', 'Visitor parking misuse', 'Non-critical', 'Driveway / car park', 'Same silver hatchback parked in visitor bay 1 for 9 days.', 'In progress', 'Strata manager', 72, 12, null],
  ['L03', 'plumbing', 'Low water pressure', 'Non-critical', 'Inside my lot', 'Shower pressure has dropped noticeably over the past week, kitchen tap fine.', 'Resolved', 'Woodcroft Plumbing (on call)', 320, 30, 190, 4],
  ['L10', 'fire', 'Emergency or exit light not working', 'Critical', 'Other common property', 'Exit sign at the rear stair is not lit.', 'Closed', 'FireSafe SA', 410, 2, 22, 5],
  ['L06', 'bylaw', 'Ongoing excessive noise', 'Non-critical', 'Other common property', 'Loud music after 11pm most weekends from the rear courtyard.', 'Acknowledged', '', 26, 9, null],
  ['L02', 'security', 'Intercom not working', 'Non-critical', 'Entry, mailboxes & gates', 'Intercom panel for Unit 2 does not ring inside.', 'Resolved', 'Sparky Bros Electrical', 500, 20, 260, 3],
  ['L09', 'grounds', 'Trip hazard on path or driveway', 'Critical', 'Gardens & grounds', 'Lifted paver on the main path near Unit 9 – my neighbour tripped last night.', 'Resolved', 'Glade Landscaping', 260, 2, 30, 4],
  ['L07', 'admin', 'Request strata records or by-laws', 'Non-critical', 'Other common property', 'Please email a copy of the current by-laws and last AGM minutes.', 'Closed', 'Strata manager', 600, 8, 40, 5],
  ['L05', 'waste', 'Illegal dumping or bulky waste on common property', 'Non-critical', 'Bin area', 'Old mattress and a broken chair dumped next to the bin bay.', 'Submitted', '', 60, null, null],
  ['L01', 'electrical', 'Car park, path or stairwell lighting out (safety risk at night)', 'Critical', 'Driveway / car park', 'Half the driveway lights are off – very dark coming home after 7pm.', 'Resolved', 'Sparky Bros Electrical', 380, 1, 18, 5],
  ['L10', 'admin', 'Renovation / alteration approval request', 'Non-critical', 'Inside my lot', 'Seeking approval to replace carpet with timber flooring (acoustic underlay included).', 'In progress', 'Committee', 170, 20, null],
  ['L08', 'plumbing', 'Dripping tap or minor leak on common property', 'Non-critical', 'Gardens & grounds', 'Garden tap near Unit 8 drips constantly.', 'Withdrawn', '', 230, null, null],
];

const addEv = (type, by, text, at, internal = false) => ({ type, by, text, at, internal });

export function buildSampleRequests(now = Date.now()) {
  const year = new Date(now).getFullYear();
  return ROWS.map((row, i) => {
    const [lot, category, scenario, priority, location, description, status, assignee, ago, ack, res, rating] = row;
    const hh = HOUSEHOLDS.find((h) => h._id === lot);
    const createdAt = now - ago * H;
    const acknowledgedAt = ack != null ? createdAt + ack * H : null;
    const resolvedAt = res != null ? createdAt + res * H : null;
    const events = [addEv('created', `Lot ${hh.lot}`, `Request raised: ${scenario}`, createdAt)];
    if (acknowledgedAt) events.push(addEv('status', 'Strata team', 'Status changed to Acknowledged', acknowledgedAt));
    if (assignee) events.push(addEv('assign', 'Strata team', `Assigned to ${assignee}`, (acknowledgedAt || createdAt) + 60e3));
    if (status === 'In progress') events.push(addEv('comment', 'Strata team', 'Contractor attending today between 2–4pm.', (acknowledgedAt || createdAt) + 2 * H));
    if (status === 'On hold') events.push(addEv('comment', 'Strata team', 'Waiting on a second quote before committee approval.', (acknowledgedAt || createdAt) + 30 * H),
      addEv('note', 'Strata team', 'Quote 1: $1,480 incl GST. Chair wants two quotes.', (acknowledgedAt || createdAt) + 31 * H, true));
    if (status === 'Withdrawn') events.push(addEv('status', `Lot ${hh.lot}`, 'Request withdrawn by household', createdAt + 5 * H));
    if (resolvedAt) events.push(addEv('status', 'Strata team', 'Status changed to Resolved', resolvedAt));
    if (status === 'Closed') events.push(addEv('status', 'Strata team', 'Status changed to Closed', resolvedAt + 24 * H));
    return {
      _id: `req-sample-${i + 1}`,
      number: `${'BSW'}-${year}-${String(i + 1).padStart(4, '0')}`,
      lot, residentName: hh.name, mobile: hh.mobile, category, scenario, priority, suggested: priority,
      location, description, access: 'Weekdays after 4pm', enter: i % 2 === 0, waOptIn: !!hh.mobile,
      status, assignee, createdAt, acknowledgedAt, resolvedAt, rating: rating || null, events, sample: true,
    };
  });
}

export function buildSampleAlerts(requests) {
  const out = [];
  requests.slice(0, 8).forEach((r, i) => {
    const crit = r.priority === 'Critical';
    out.push({
      _id: `a-sample-${i}`, at: r.createdAt + 30e3, rule: crit ? 'Critical raised' : 'New request',
      requestId: r._id, reqNumber: r.number, priority: r.priority,
      to: i === 3 ? '' : '0400 111 222', toLabel: crit ? 'After-hours on-call' : 'Strata manager',
      message: `${crit ? '🚨 CRITICAL' : '🛠 New'} strata request – Bathla Society\n${r.number} · Lot ${+r.lot.slice(1)}\n${r.scenario}`,
      status: i === 3 ? 'No number' : r.acknowledgedAt ? 'Sent' : 'Queued',
    });
  });
  return out;
}
