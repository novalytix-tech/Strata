// Reference data — mirrors the mockup. In the MERN build this can live in
// MongoDB (a `categories` collection) or stay as a shared constants module.

export const SCHEME = {
  name: 'Bathla Society',
  address: '83 Vasanta Glade, Woodcroft',
  prefix: 'BSW',
};

export const CATEGORIES = [
  { id: 'plumbing', name: 'Plumbing & water', icon: 'Droplets', scenarios: [
    ['Burst pipe or major water leak', 'C'], ['Water leaking into my lot from above or next door', 'C'],
    ['Blocked or overflowing toilet (only toilet in the lot)', 'C'], ['Sewage overflow or strong drain smell', 'C'],
    ['No water supply to the lot', 'C'], ['Shared hot water system failed', 'C'],
    ['Dripping tap or minor leak on common property', 'N'], ['Low water pressure', 'N'], ['Blocked stormwater drain or pit', 'N']] },
  { id: 'electrical', name: 'Electrical & lighting', icon: 'Zap', scenarios: [
    ['Sparking, burning smell or exposed wiring', 'C'], ['Power outage to common property or several lots', 'C'],
    ['Car park, path or stairwell lighting out (safety risk at night)', 'C'], ['Common area light globe out', 'N'],
    ['Faulty common area power point', 'N'], ['EV charger or meter box issue', 'N']] },
  { id: 'gas', name: 'Gas', icon: 'Flame', scenarios: [
    ['Smell of gas / suspected gas leak', 'C'], ['Gas supply interrupted', 'C'], ['Gas meter damaged or cover missing', 'N']] },
  { id: 'roof', name: 'Roof, storm & structure', icon: 'Home', scenarios: [
    ['Serious roof leak during rain', 'C'], ['Storm, flood or fallen tree damage', 'C'],
    ['Structural crack, sagging ceiling or falling render', 'C'], ['Blocked or overflowing gutters / downpipes', 'N'],
    ['Minor crack or peeling paint on common property', 'N'], ['Damaged boundary fence or retaining wall', 'N']] },
  { id: 'fire', name: 'Fire & life safety', icon: 'FireExtinguisher', scenarios: [
    ['Fire alarm or smoke detector faulty / sounding (common area)', 'C'], ['Fire door damaged or not closing', 'C'],
    ['Emergency or exit light not working', 'C'], ['Fire extinguisher or hose reel missing / out of date', 'N'],
    ['Annual fire safety statement query', 'N']] },
  { id: 'security', name: 'Security & access', icon: 'ShieldCheck', scenarios: [
    ['Main gate or garage door stuck open (security risk)', 'C'], ['Garage door stuck closed – cars trapped', 'C'],
    ['Break-in, vandalism or broken common door lock', 'C'], ['Intercom not working', 'N'],
    ['Lost fob / new remote or key request', 'N'], ['CCTV footage request', 'N']] },
  { id: 'grounds', name: 'Gardens & grounds', icon: 'Trees', scenarios: [
    ['Dangerous tree or branch at risk of falling', 'C'], ['Trip hazard on path or driveway', 'C'],
    ['Lawn mowing or garden maintenance overdue', 'N'], ['Irrigation leak or sprinkler fault', 'N'],
    ['Tree trimming or overhanging branches', 'N'], ['BBQ, play area or outdoor furniture repair', 'N']] },
  { id: 'waste', name: 'Waste & bins', icon: 'Trash2', scenarios: [
    ['Missed council bin collection', 'N'], ['Bin bay overflowing or unhygienic', 'N'],
    ['Illegal dumping or bulky waste on common property', 'N'], ['Damaged or missing bin', 'N']] },
  { id: 'pests', name: 'Pests & wildlife', icon: 'Bug', scenarios: [
    ['Wasp or bee nest near a walkway', 'C'], ['Snake sighting on the grounds', 'C'],
    ['Suspected termites in common property', 'N'], ['Rodents or cockroaches in common areas', 'N'], ['Possums in roof space', 'N']] },
  { id: 'parking', name: 'Parking & vehicles', icon: 'Car', scenarios: [
    ['Vehicle blocking driveway or emergency access', 'C'], ['Unauthorised car in my allocated space', 'N'],
    ['Visitor parking misuse', 'N'], ['Abandoned vehicle', 'N'], ['Oil spill or damaged driveway surface', 'N']] },
  { id: 'bylaw', name: 'Noise, neighbours & by-laws', icon: 'Megaphone', scenarios: [
    ['Threatening behaviour (police already contacted)', 'C'], ['Ongoing excessive noise', 'N'],
    ['Pet nuisance – barking, waste, off-lead', 'N'], ['Smoke drifting into my lot', 'N'],
    ['Renovation or works without approval', 'N'], ['Items or rubbish left on common property', 'N']] },
  { id: 'admin', name: 'Levies, insurance & admin', icon: 'FileText', scenarios: [
    ['Insurance claim for damage', 'N'], ['Levy notice or payment query', 'N'], ['Request strata records or by-laws', 'N'],
    ['Renovation / alteration approval request', 'N'], ['Change of owner, tenant or contact details', 'N'],
    ['Item for the next strata committee meeting', 'N']] },
  { id: 'other', name: 'Something else', icon: 'Plus', scenarios: [
    ['Other – urgent safety or damage issue', 'C'], ['Other – not urgent', 'N']] },
];

export const LOCATIONS = ['Inside my lot', 'Driveway / car park', 'Gardens & grounds', 'Building exterior / roof',
  'Bin area', 'Entry, mailboxes & gates', 'Fences & boundaries', 'Other common property'];

export const STATUSES = ['Submitted', 'Acknowledged', 'Assigned', 'In progress', 'On hold', 'Resolved', 'Closed', 'Not strata responsibility', 'Withdrawn'];
export const OPEN = ['Submitted', 'Acknowledged', 'Assigned', 'In progress', 'On hold'];
export const DONE = ['Resolved', 'Closed', 'Not strata responsibility', 'Withdrawn'];
export const STEPS = ['Submitted', 'Acknowledged', 'Assigned', 'In progress', 'Resolved', 'Closed'];

export const SLA = { critRespH: 4, critResolveH: 24, ncRespH: 48, ncResolveH: 240 };

export const ADMIN = { user: 'admin', pin: '8383' };

export const catOf = (id) => CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
