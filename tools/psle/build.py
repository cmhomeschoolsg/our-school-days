# Builds data/psle.js: The older girl's PSLE practice (sections of real school papers from sgexampapers.com),
# the MOE Science topic map with the CM / Sabbath Mood books for each topic, and Holden's The Sciences
# (PNEU Form II) as a weekly object-lesson reading.  Run:  python3 tools/psle/build.py
# Sources (checked 8 Dec 2026): SEAB PSLE formats examined in 2026 (0001, 0005, 0008, 0009);
# MOE 2023 Primary Science syllabus; sgexampapers.com paper lists; sabbathmoodhomeschool.com guide pages;
# AmblesideOnline PNEU Programme 95 Form II; archive.org (Holden 1902, table of contents).
import json, re, os

SGX = 'https://sgexampapers.com/'

def papers(lvl, subj, exam, year, schools):
    return [{'sc': s, 'y': year, 'x': exam, 'u': SGX + 'primary-%s/%s/%s/%d/%s/' % (lvl, subj, exam, year, s)} for s in schools]

NAMES = {'acs-junior': 'ACS Junior', 'ai-tong': 'Ai Tong', 'catholic': 'Catholic', 'chij': 'CHIJ',
         'henry-park': 'Henry Park', 'maha-bodhi': 'Maha Bodhi', 'methodist-girls': 'Methodist Girls’', 'nan-hua': 'Nan Hua',
         'nanyang': 'Nanyang', 'paya-lebar-methodist-girls': 'Paya Lebar Methodist Girls’', 'pei-chun': 'Pei Chun',
         'raffles-girls': 'Raffles Girls’', 'red-swastika': 'Red Swastika', 'rosyth': 'Rosyth', 'rulang': 'Rulang',
         'singapore-chinese-girls': 'Singapore Chinese Girls’', 'st-hilda': 'St Hilda’s', 'tao-nan': 'Tao Nan'}

# P5 SA2 (year-end) papers: 2025 first, then 2024.  P6 prelims for 2028.
P5 = {
 'english': {2025: ['acs-junior','ai-tong','henry-park','maha-bodhi','nan-hua','nanyang','raffles-girls','red-swastika','rosyth','rulang','st-hilda','tao-nan'],
             2024: ['acs-junior','ai-tong','chij','catholic','henry-park','maha-bodhi','methodist-girls','nan-hua','nanyang','paya-lebar-methodist-girls','pei-chun','raffles-girls','red-swastika','rosyth','singapore-chinese-girls','tao-nan']},
 'maths':   {2025: ['acs-junior','ai-tong','henry-park','maha-bodhi','nan-hua','nanyang','raffles-girls','red-swastika','rosyth','rulang','st-hilda','tao-nan'],
             2024: ['acs-junior','ai-tong','catholic','henry-park','maha-bodhi','methodist-girls','nan-hua','nanyang','pei-chun','red-swastika','rosyth','singapore-chinese-girls','tao-nan']},
 'science': {2025: ['acs-junior','ai-tong','henry-park','maha-bodhi','nan-hua','nanyang','raffles-girls','red-swastika','rosyth','rulang','st-hilda','tao-nan'],
             2024: ['acs-junior','ai-tong','catholic','henry-park','maha-bodhi','methodist-girls','nan-hua','nanyang','pei-chun','raffles-girls','red-swastika','rosyth','singapore-chinese-girls','tao-nan']},
 'chinese': {2025: ['acs-junior','ai-tong','henry-park','maha-bodhi','nan-hua','nanyang','raffles-girls','red-swastika','rosyth','rulang','st-hilda','tao-nan'],
             2024: ['acs-junior','ai-tong','catholic','henry-park','maha-bodhi','methodist-girls','nan-hua','nanyang','pei-chun','raffles-girls','red-swastika','rosyth','singapore-chinese-girls','st-hilda','tao-nan']},
}
P6 = {
 'english': {2025: ['acs-junior','ai-tong','catholic','henry-park','methodist-girls','nan-hua','nanyang','paya-lebar-methodist-girls','raffles-girls','red-swastika','tao-nan'],
             2024: ['acs-junior','catholic','henry-park','methodist-girls','nan-hua','nanyang','pei-chun','raffles-girls','red-swastika','rosyth','singapore-chinese-girls','tao-nan']},
 'chinese': {2025: ['acs-junior','catholic','methodist-girls','nan-hua','nanyang','paya-lebar-methodist-girls','raffles-girls','red-swastika','tao-nan'],
             2024: ['acs-junior','catholic','henry-park','methodist-girls','nan-hua','nanyang','pei-chun','raffles-girls','red-swastika','rosyth','singapore-chinese-girls','tao-nan']},
}

def plist(lvl, table, subj, exam):
    out = []
    for y in (2025, 2024):
        out += papers(lvl, subj, exam, y, table[subj][y])
    return out

# Minutes are the exam's own time shared out by marks (SEAB 2026 formats), rounded.
SUBJ = {
 'eng': {'name': 'English', 'site': 'english', 'icon': '🔤', 'sections': [
    {'id': 'gr', 'label': 'Grammar (multiple choice)', 'where': 'Paper 2, Booklet A', 'marks': 10, 'min': 12},
    {'id': 'voc', 'label': 'Vocabulary and vocabulary cloze (multiple choice)', 'where': 'Paper 2, Booklet A', 'marks': 10, 'min': 12},
    {'id': 'vis', 'label': 'Visual text: a poster or flyer (multiple choice)', 'where': 'Paper 2, Booklet A', 'marks': 5, 'min': 6},
    {'id': 'gcl', 'label': 'Grammar cloze', 'where': 'Paper 2, Booklet B', 'marks': 10, 'min': 12},
    {'id': 'ed', 'label': 'Editing for spelling and grammar', 'where': 'Paper 2, Booklet B', 'marks': 10, 'min': 12},
    {'id': 'ccl', 'label': 'Comprehension cloze', 'where': 'Paper 2, Booklet B', 'marks': 15, 'min': 18},
    {'id': 'syn', 'label': 'Synthesis and transformation (joining or rewriting sentences)', 'where': 'Paper 2, Booklet B', 'marks': 10, 'min': 12},
    {'id': 'comp', 'label': 'Comprehension (open-ended)', 'where': 'Paper 2, Booklet B', 'marks': 20, 'min': 25},
    {'id': 'sit', 'label': 'Situational writing (a letter, email or report)', 'where': 'Paper 1', 'marks': 14, 'min': 20},
    {'id': 'cw', 'label': 'Continuous writing (150 words or more, from one of the pictures)', 'where': 'Paper 1', 'marks': 36, 'min': 50}],
   'note': 'Listening is not here: the school papers come without their recordings. Reading aloud and the conversation are in English oral.'},
 'math': {'name': 'Maths', 'site': 'maths', 'icon': '🔢', 'sections': [
    {'id': 'p1a', 'label': 'Paper 1, Booklet A (multiple choice, no calculator)', 'where': 'Paper 1', 'marks': 0, 'min': 0},
    {'id': 'p1b', 'label': 'Paper 1, Booklet B (short answers, no calculator)', 'where': 'Paper 1', 'marks': 0, 'min': 0},
    {'id': 'p2a', 'label': 'Paper 2, first half (calculator allowed)', 'where': 'Paper 2', 'marks': 0, 'min': 0},
    {'id': 'p2b', 'label': 'Paper 2, second half (calculator allowed)', 'where': 'Paper 2', 'marks': 0, 'min': 0}],
   'perMark': 1.5,
   'note': 'Draw a bar model wherever it helps, and show every step, as in your maths lessons.'},
 'sci': {'name': 'Science', 'site': 'science', 'icon': '🔬', 'sections': [
    {'id': 'a1', 'label': 'Booklet A, first half (multiple choice)', 'where': 'Booklet A', 'marks': 0, 'min': 0},
    {'id': 'a2', 'label': 'Booklet A, second half (multiple choice)', 'where': 'Booklet A', 'marks': 0, 'min': 0},
    {'id': 'b1', 'label': 'Booklet B, first half (written answers)', 'where': 'Booklet B', 'marks': 0, 'min': 0},
    {'id': 'b2', 'label': 'Booklet B, second half (written answers)', 'where': 'Booklet B', 'marks': 0, 'min': 0}],
   'perMark': 1.05,
   'note': 'In written answers, say what you see, then why, using the words of the question.'},
 'zh': {'name': '华文 · Chinese', 'site': 'chinese', 'icon': '字', 'sections': [
    {'id': 'yw', 'label': '语文应用 · Language use (multiple choice)', 'where': '试卷二', 'marks': 30, 'min': 33},
    {'id': 'dw', 'label': '短文填充 · Cloze (multiple choice)', 'where': '试卷二', 'marks': 10, 'min': 11},
    {'id': 'yd1', 'label': '阅读理解一 · Reading 1 (multiple choice)', 'where': '试卷二', 'marks': 10, 'min': 11},
    {'id': 'dh', 'label': '完成对话 · Complete the dialogue', 'where': '试卷二', 'marks': 8, 'min': 9},
    {'id': 'yd2', 'label': '阅读理解二 · Reading 2 (written answers)', 'where': '试卷二', 'marks': 32, 'min': 36}],
   'note': '作文, 口试 and 听力 have their own places in 华文, so they are not here.'},
}
for k, s in SUBJ.items():
    site = s['site']
    s['papers'] = {'p5': plist(5, P5, site, 'sa2')}
    if site in P6:
        s['papers']['p6'] = plist(6, P6, site, 'prelim')
    else:
        s['papers']['p6'] = [{'sc': '', 'y': 0, 'x': 'prelim', 'u': SGX + 'primary-6-%s/?exam=prelim' % site, 'pick': 1}]

# The MOE 2023 Science topics (P3-P6) and where the older girl meets each one.
SMH = 'https://sabbathmoodhomeschool.com/downloads/'
IA = 'https://archive.org/details/'
def bk(t, by, note='', ia=None, smh=None):
    d = {'t': t, 'by': by}
    if note: d['n'] = note
    if ia: d['ia'] = IA + ia
    if smh: d['smh'] = SMH + smh
    return d
HOLDEN = 'The Sciences (1902), PNEU Form II'
TOPICS = [
 {'id': 'living', 'lv': 'P3', 'th': 'Diversity', 't': 'Living and non-living things; groups of living things (plants, animals, fungi, bacteria)',
  'app': 'Fabre: Mushrooms, Spiders, Butterflies · Buckley’s plant lessons',
  'more': [bk('The First Book of Plants', 'Alice Dickinson', 'Sabbath Mood F2 Botany (fungi, algae, mosses, ferns)', smh='botany-study-guide-form-2-grades-4-6/')]},
 {'id': 'materials', 'lv': 'P3', 'th': 'Diversity', 't': 'Materials and what they are like: strong, bendy, floats, waterproof, see-through',
  'app': 'Fabre: Metals, Cotton, Flax and Hemp, Paper, The Fleece · Holden pp. 149–160 (object lesson)'},
 {'id': 'lifecycle', 'lv': 'P3', 'th': 'Cycles', 't': 'Life cycles of plants and animals',
  'app': 'Fabre: Butterflies, The Metamorphosis, Silk · Buckley L4 How a Seed Grows'},
 {'id': 'magnets', 'lv': 'P3', 'th': 'Interactions', 't': 'Magnets: poles, push and pull, making a magnet',
  'app': 'Holden pp. 128–140 Magnetism (object lesson)',
  'more': [bk('Magnets', 'Rocco V. Feravolo', 'Sabbath Mood F2 Physics: Magnets', ia='juniorscienceboo00fera', smh='physics-magnets-study-guide-form-2-grades-4-6/')]},
 {'id': 'matter', 'lv': 'P4', 'th': 'Cycles', 't': 'Matter: solid, liquid, gas; measuring mass and volume',
  'app': 'Holden pp. 73–81 (object lesson) · Fabre: The Kettle, The Boiling Pot',
  'more': [bk('Matter, Molecules, and Atoms', 'Bertha Morris Parker', 'Sabbath Mood F2 Chemistry', ia='bwb_Y0-BTI-927', smh='f2-chemistry/')]},
 {'id': 'plantparts', 'lv': 'P4', 'th': 'Systems', 't': 'Plant parts and what they do',
  'app': 'Buckley L2 The Work Done by Leaves, L3, L14–15'},
 {'id': 'digest', 'lv': 'P4', 'th': 'Systems', 't': 'The human digestive system',
  'app': '',
  'more': [bk('Exploring Creation with Human Anatomy and Physiology', 'Jeannie Fulbright, Brooke Ryan', 'AO Years 5–6; Lesson 4 The Digestive and Renal Systems', ia='exploringcreatio0000jean_s8b5'),
           bk('Men, Microscopes, and Living Things', 'Katherine B. Shippen', 'Sabbath Mood F3–4 Biology (“some anatomy”)', ia='menmicroscopesli0000kath', smh='middle-school-biology-study-guide/')]},
 {'id': 'light', 'lv': 'P4', 'th': 'Energy', 't': 'Light: straight lines, shadows, reflection',
  'app': 'Holden pp. 96–110 Light, Shadows (object lesson)'},
 {'id': 'heat', 'lv': 'P4', 'th': 'Energy', 't': 'Heat and temperature; good and poor conductors of heat',
  'app': 'Holden pp. 73–77, 88–90 (object lesson) · Fabre: The Thermometer'},
 {'id': 'cells', 'lv': 'P5', 'th': 'Systems', 't': 'Cells: the parts of plant and animal cells and what they do',
  'app': ''},
 {'id': 'plantrep', 'lv': 'P5', 'th': 'Cycles', 't': 'Reproduction in plants: pollination, fertilisation, seed dispersal, germination',
  'app': 'Buckley L4–6, L16 · Fabre: The Blossom, Pollen, Fruit, The Bumble-bee'},
 {'id': 'humanrep', 'lv': 'P5', 'th': 'Cycles', 't': 'Reproduction in humans (a sperm joins an egg)',
  'app': '', 'mum': 1,
  'more': [bk('Exploring Creation with Human Anatomy and Physiology', 'Jeannie Fulbright, Brooke Ryan', 'Lesson 14 Growth and Development', ia='exploringcreatio0000jean_s8b5')]},
 {'id': 'water', 'lv': 'P5', 'th': 'Cycles', 't': 'Water cycle: evaporation, condensation, melting, freezing, boiling',
  'app': 'Fabre: Clouds, The Bottle of Cold Water, Rain · Holden pp. 161–171 (object lesson)',
  'more': [bk('Rain, Hail, Sleet & Snow', 'Nancy Larrick', 'Sabbath Mood F2 Weather', smh='elementary-school-weather-study-guide/')]},
 {'id': 'breath', 'lv': 'P5', 'th': 'Systems', 't': 'Breathing and blood: how plants, fish and people take in air and move it round',
  'app': 'Buckley L2 (leaves take in air)',
  'more': [bk('Exploring Creation with Human Anatomy and Physiology', 'Jeannie Fulbright, Brooke Ryan', 'Lessons 6 The Respiratory System, 7 Life in the Blood, 8 The Cardiovascular System', ia='exploringcreatio0000jean_s8b5')]},
 {'id': 'circuit', 'lv': 'P5', 'th': 'Systems', 't': 'Electric circuits: series and parallel, conductors and insulators',
  'app': 'The First Book of Electricity with Sabbath Mood F2 Physics: Energy · Holden pp. 119–128 (object lesson)',
  'more': [bk('The First Book of Electricity', 'Sam and Beryl Epstein', 'Sabbath Mood F2 Physics: Energy (in use)', ia='firstbookofelect0000same', smh='physics-energy/')]},
 {'id': 'photo', 'lv': 'P6', 'th': 'Energy', 't': 'Photosynthesis: how green plants make food from light',
  'app': 'Buckley L2 The Work Done by Leaves',
  'more': [bk('The First Book of Plants', 'Alice Dickinson', 'Sabbath Mood F2 Botany (how a plant uses its food)', smh='botany-study-guide-form-2-grades-4-6/')]},
 {'id': 'energy', 'lv': 'P6', 'th': 'Energy', 't': 'Forms of energy and how one changes into another',
  'app': 'Holden pp. 90–96 steam, 140–147 dynamo (object lesson) · Fabre: The Locomotive'},
 {'id': 'forces', 'lv': 'P6', 'th': 'Interactions', 't': 'Forces: friction, gravity, magnetic force, springs',
  'app': '', 'gap': 'No CM or Sabbath Mood book found that teaches friction and springs. Learn them by doing: Mum can show them as object lessons.',
  'more': [bk('The First Book of Machines', 'Walter Buehr', 'Sabbath Mood F2 Tech & Engineering (levers and machines)', ia='firstbookofmachi0000bueh', smh='machines-study-guide-form-2/')]},
 {'id': 'environ', 'lv': 'P6', 'th': 'Interactions', 't': 'Living things and their surroundings: food chains and webs, habitats, adaptations, people’s effect',
  'app': 'Fabre’s insect chapters · Buckley L9 How Plants Defend Themselves',
  'more': [bk('Men, Microscopes, and Living Things', 'Katherine B. Shippen', 'Sabbath Mood F3–4 Biology (food webs, adaptation)', ia='menmicroscopesli0000kath', smh='middle-school-biology-study-guide/'),
           bk('Handbook of Nature Study', 'Anna Botsford Comstock', 'AO Year 6, for Mum')]},
]

# Holden, The Sciences: Book II Physics, Book III Chemistry, Book IV Meteorology, one reading a week.
# Page numbers are the 1902 Ginn edition's (archive.org: sciencesreadingb00holdrich). PNEU Programme 95 set Form II pp. 73-109 for one term.
# Each reading: (pages, what it is about, MOE topic tags, the words the reading starts with in the book)
HR = [
 ('73–77', 'Solids, liquids and gases; tiny particles; heat makes things grow larger', 'matter heat', 'BOOK II. PHYSICS'),
 ('77–81', 'Gases you cannot see; the diving bell; the air around the earth; balloons', 'matter', 'Most Gases are Invisible.'),
 ('81–86', 'Air is heavy; how a city gets its water; the barometer; measuring mountains', 'matter', 'Air is Heavy.'),
 ('86–90', 'The barometer as a weather-glass; weather forecasts; thermometers', 'heat', 'The Barometer is a Weather-glass.'),
 ('90–94', 'Steam; the steam engine', 'energy heat', 'Steam.'),
 ('94–96', 'The locomotive; the steamship', 'energy', 'The Locomotive.'),
 ('96–101', 'Light: the sun’s rays travel in straight lines', 'light', 'Light.'),
 ('101–104', 'Shadows; eclipses of the sun and moon', 'light', 'Shadows.'),
 ('104–106', 'Reflection and refraction of light; the prism and the spectrum', 'light', 'Reflection of Light.'),
 ('106–110', 'Lenses; spectacles; the microscope', 'light', 'Lenses.'),
 ('110–113', 'Sound; how fast sound and light travel; sound is a shaking', 'energy', 'SOUND'),
 ('113–117', 'Musical instruments; echoes; musical notes', 'energy', 'Musical Instruments.'),
 ('117–119', 'The phonograph', 'energy', 'The phonograph is a machine'),
 ('119–123', 'Electricity: what you need; experiments; Franklin’s kite', 'circuit', 'ELECTRICITY'),
 ('123–128', 'A battery; the telegraph; the telegraph alphabet', 'circuit', 'Now you children have seen the kind of electricity'),
 ('128–133', 'Magnetism: experiments; magnets; lodestones', 'magnets', 'MAGNETISM'),
 ('133–137', 'Electro-magnets; telegraph instruments; electric bells', 'magnets circuit', 'Electro-Magnets.'),
 ('137–140', 'The telephone; the mariner’s compass', 'magnets', 'Fig. 127. THE TELEPHONE'),
 ('140–147', 'The electric light; the dynamo; electric railways; experiments on solids, liquids and gases', 'energy circuit matter', 'The Electric Light.'),
 ('149–152', 'Chemistry: changes, solutions, mixtures, things joining together', 'materials matter', 'BOOK III. CHEMISTRY'),
 ('152–155', 'Why some things join; gunpowder; making bread', 'materials', 'Chemical Affinity.'),
 ('155–158', 'What air is made of: oxygen, nitrogen; burning; hydrogen; water', 'matter', 'Composition of the Air.'),
 ('158–160', 'Elements: metals and non-metals; compounds', 'materials', 'Chemical Elements.'),
 ('161–165', 'The weather: the air, sunset colours, dust in the air, the rainbow', 'water light', 'Fig. 143. DIFFERENT FORMS OF CLOUDS'),
 ('165–168', 'Fog and clouds; dew; how high clouds are; rain', 'water', 'Fog and Clouds.'),
 ('168–171', 'Hail, snow and sleet; frost; rainfall and crops', 'water', 'Hail and Snow and Sleet.'),
 ('171–174', 'Winds; hurricanes; what makes the wind; land and sea breezes', 'water heat', 'Winds.'),
 ('174–179', 'Weather; the seasons; storms; forecasts and signals', 'water', 'Weather.'),
 ('179–184', 'Summer thunderstorms; lightning; thunder; lightning rods', 'circuit', 'Lightning.'),
]
# The book's text (Books II–IV), cleaned from the Internet Archive scan by holden.py (see holden_fixes.py)
HP = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'holden.json'), encoding='utf-8'))
def hblock(kind, t):
    if kind == 'pre': return {'lines': t}
    if kind in ('cap', 'fig', 'note'): return {'cap': t}
    if re.fullmatch(r'(BOOK [IV]+\..*|[A-Z ]{4,})', t): return {'sub': t}
    return {'p': t}
starts = []
for _, _, _, w in HR:
    k = next(i for i, (_, _, t) in enumerate(HP) if t.startswith(w) and (not starts or i > starts[-1]))
    starts.append(k)
starts.append(len(HP))
holden = {'label': 'Object Lesson', 'book': 'The Sciences: Physics, Chemistry and Weather', 'author': 'Edward S. Holden', 'unit': 'reading', 'who': 'emma',
  'source': 'Holden’s The Sciences (Ginn, 1902), the general science book Charlotte Mason’s PNEU set for Form II (Programme 95: “pp. 73–109 … the children should make the experiments where possible”). Books II to IV in full, from the Internet Archive scan (sciencesreadingb00holdrich). The pictures are not in the app; their captions are kept where they stand, in grey. Words the scan’s text had lost were read off the page pictures of the same scan. One reading a week, about 30 weeks.',
  'items': [{'title': 'pp. ' + p + ' · ' + t, 'tags': g.split(),
             'note': 'Do any experiment the reading describes. Draw what you saw in your science notebook and narrate it.',
             'blocks': [hblock(k, x) for k, _, x in HP[starts[n]:starts[n + 1]]]} for n, (p, t, g, _) in enumerate(HR)]}
assert all(it['blocks'] for it in holden['items'])

import importlib.util
_g = importlib.util.spec_from_file_location('guides', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'guides.py'))
guides = importlib.util.module_from_spec(_g); _g.loader.exec_module(guides)
_bank = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bank.json')
BANK = json.load(open(_bank)) if os.path.exists(_bank) else {'papers': []}
out = {'note': 'the older girl’s PSLE practice and Science topic map. Built by tools/psle/build.py.',
       'psleYear': 2028, 'names': NAMES, 'subjects': SUBJ, 'order': ['eng', 'math', 'sci', 'zh'], 'topics': TOPICS,
       'guides': guides.guides(), 'bank': BANK}
root = os.path.join(os.path.dirname(__file__), '..', '..')
with open(os.path.join(root, 'data', 'psle.js'), 'w', encoding='utf-8') as f:
    f.write('// The older girl’s PSLE practice (sections of real school papers from sgexampapers.com), the MOE Science topic map, and Holden’s The Sciences.\n')
    f.write('// Built by tools/psle/build.py.\n')
    f.write('window.PSLE = ' + json.dumps(out, ensure_ascii=False, indent=0) + ';\n')
    f.write('window.BOOKS = window.BOOKS || {};\nwindow.BOOKS.holdenE = ' + json.dumps(holden, ensure_ascii=False) + ';\n')
print('ok', sum(len(s['papers']['p5']) for s in SUBJ.values()), 'P5 papers;', len(TOPICS), 'topics;', len(HR), 'Holden readings')
