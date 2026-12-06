"""WIMVA shop catalogue.

PRICES ARE DEMO PRICES for display only (DEMO_PRICES = True shows a notice on the shop,
cart and checkout). Replace them with real prices and set DEMO_PRICES = False when ready.

stock: 'in'   = in stock
       'out'  = out of stock, can be built to order
added: date the product was added (used for Newest / Oldest sorting)
"""
DEMO_PRICES = True

TYPES = [
    ('windows', 'Windows'),
    ('doors', 'Doors'),
    ('patio', 'Patio rooms & enclosures'),
    ('glass', 'Balustrades & stairs'),
    ('steel', 'Steel & carports'),
    ('outdoor', 'Smokers & outdoor'),
]

PRODUCTS = [
    # Patio rooms
    dict(id='patio-room-anthracite', name='Aluminium patio room, anthracite', type='patio', price=68500, unit='from', stock='out', added='2026-12-06',
         img='anthracite-aluminium-glass-enclosure-patio-room-corner-view-completed-wimva',
         desc='Full-height aluminium and safety-glass enclosure with top-hung vent windows and a lockable door. Sized to your patio.'),
    dict(id='patio-room-bronze', name='Aluminium patio room, dark bronze', type='patio', price=72000, unit='from', stock='out', added='2026-12-06',
         img='dark-bronze-aluminium-glass-enclosure-patio-room-straight-front-marble-floor-wimva',
         desc='Dark bronze frames with stacking glass doors across the front and a top-hung window for airflow.'),
    dict(id='patio-courtyard-enclosure', name='Courtyard glass enclosure', type='patio', price=59500, unit='from', stock='out', added='2026-12-05',
         img='anthracite-aluminium-glass-enclosure-patio-room-front-view-completed-wimva',
         desc='Closes a side courtyard into a bright, usable room. Anthracite aluminium with clear safety glass.'),
    dict(id='patio-lean-to', name='Lean-to glass patio enclosure', type='patio', price=48000, unit='from', stock='out', added='2026-10-14',
         img='anthracite-aluminium-glass-patio-enclosure-lean-to-completed-evening-sa',
         desc='Lean-to enclosure against the house wall with a sloped roof and glass sides.'),
    # Windows
    dict(id='panoramic-5-pane', name='Panoramic 5-pane window', type='windows', price=18500, unit='each', stock='out', added='2026-09-02',
         img='anthracite-aluminium-panoramic-window-5-pane-installed-dark-cladding',
         desc='Wide anthracite aluminium window with five panes for big views. Made to your opening.'),
    dict(id='corner-bay-window', name='Corner bay window', type='windows', price=14200, unit='each', stock='out', added='2026-08-20',
         img='anthracite-aluminium-corner-bay-window-installed-white-wall-red-fascia',
         desc='Wrap-around corner window in anthracite aluminium with opening sashes.'),
    dict(id='white-3-pane', name='White aluminium window, 3-pane', type='windows', price=6900, unit='each', stock='in', added='2026-09-18',
         img='white-aluminium-window-3-pane-residential-sandstone-brick-installed',
         desc='Classic white three-pane window with a top-hung opener. Standard sizes in stock.'),
    dict(id='top-hung-2-pane-frosted', name='Top-hung window, 2-pane frosted', type='windows', price=2450, unit='each', stock='in', added='2026-07-11',
         img='anthracite-aluminium-top-hung-window-frosted-glass-2-pane-wimva',
         desc='Anthracite top-hung window with frosted glass for bathrooms and toilets.'),
    dict(id='top-hung-2-pane-clear', name='Top-hung window, 2-pane clear', type='windows', price=2300, unit='each', stock='in', added='2026-07-11',
         img='anthracite-aluminium-top-hung-window-clear-glass-2-pane-portrait-wimva',
         desc='Anthracite top-hung window with clear glass. Popular for bedrooms and kitchens.'),
    dict(id='sliding-3-pane-bronze', name='Bronze sliding window, 3-pane', type='windows', price=5600, unit='each', stock='in', added='2026-06-30',
         img='bronze-aluminium-sliding-window-3-pane-casement-prepped-wimva',
         desc='Bronze aluminium sliding window with three panes.'),
    # Doors
    dict(id='folding-stacking-doors', name='Folding stacking doors', type='doors', price=42000, unit='from', stock='out', added='2026-10-01',
         img='aluminium-folding-stacking-doors-installed-residential',
         desc='Opens a whole wall to the garden. Panels fold and stack to one side.'),
    dict(id='bifold-black-frosted', name='Bi-fold door, 4-panel frosted', type='doors', price=28500, unit='from', stock='out', added='2026-09-25',
         img='black-aluminium-bifold-door-4-panel-frosted-glass-brick-wall-installation',
         desc='Black aluminium four-panel bi-fold door with frosted glass for privacy.'),
    dict(id='bifold-dark-bronze', name='Bi-fold door, dark bronze', type='doors', price=27900, unit='from', stock='out', added='2026-08-08',
         img='dark-bronze-aluminium-bifold-door-4-panel-installed-residential-exterior',
         desc='Dark bronze four-panel bi-fold door with clear glass.'),
    dict(id='pivot-door-geometric', name='Pivot door, geometric glass', type='doors', price=16800, unit='each', stock='in', added='2026-07-28',
         img='anthracite-aluminium-pivot-door-geometric-glass-panels-wimva',
         desc='Statement entrance door in anthracite with geometric glass panels.'),
    dict(id='pivot-door-composite', name='Pivot door with top-hung windows', type='doors', price=21500, unit='each', stock='out', added='2026-06-12',
         img='anthracite-aluminium-pivot-door-tophung-windows-composite-unit-blue-glass',
         desc='Pivot door and top-hung windows made as one composite unit.'),
    dict(id='flush-door-black', name='Flush door, black', type='doors', price=7950, unit='each', stock='in', added='2026-11-20',
         img='black-aluminium-flush-door-product-yard',
         desc='Solid black aluminium flush door. Clean look, low maintenance.'),
    dict(id='entrance-door-sidelight', name='Entrance door with sidelight', type='doors', price=13400, unit='each', stock='out', added='2026-11-02',
         img='bronze-aluminium-entrance-door-diagonal-pattern-sidelight-product-render',
         desc='Bronze entrance door with a diagonal glass pattern and matching sidelight.'),
    # Balustrades and stairs
    dict(id='frameless-glass-balustrade', name='Frameless glass balustrade', type='glass', price=3200, unit='per metre', stock='out', added='2026-10-20',
         img='white-floating-staircase-glass-balustrade-chrome-standoffs-greenery',
         desc='Toughened glass on chrome standoffs for stairs, landings and balconies.'),
    dict(id='stainless-rod-balustrade', name='Stainless rod balustrade', type='glass', price=1850, unit='per metre', stock='out', added='2026-08-14',
         img='stainless-steel-rod-balustrade-marble-stairs',
         desc='Stainless steel posts with horizontal rods and a round handrail.'),
    dict(id='stainless-bar-balustrade', name='Stainless bar balustrade', type='glass', price=1950, unit='per metre', stock='out', added='2026-08-14',
         img='stainless-steel-horizontal-bar-balustrade-landing-mezzanine-marble-sa',
         desc='Horizontal stainless bars for landings and mezzanines.'),
    dict(id='floating-staircase', name='Steel floating staircase', type='glass', price=38000, unit='from', stock='out', added='2026-05-30',
         img='black-steel-floating-staircase-glass-balustrade-open-plan',
         desc='Mono-stringer steel staircase with open treads. Glass balustrade optional.'),
    dict(id='spiral-staircase', name='Steel spiral staircase', type='glass', price=29500, unit='from', stock='out', added='2026-04-18',
         img='spiral-staircase-steel-mesh-top-view',
         desc='Space-saving spiral staircase in steel with mesh treads.'),
    # Steel
    dict(id='steel-carport', name='Steel carport, double', type='steel', price=16500, unit='from', stock='out', added='2026-09-10',
         img='steel-carport-corrugated-roof-solar-panels-residential-sa-suburb',
         desc='Steel frame carport with corrugated roof sheeting, strong enough for solar panels.'),
    dict(id='carport-pergola', name='Carport with pergola', type='steel', price=24000, unit='from', stock='out', added='2026-09-10',
         img='steel-carport-pergola-corrugated-roof-solar-panels-residential-sa',
         desc='Carport and pergola in one steel structure.'),
    dict(id='louvre-panel', name='Steel louvre cladding panel', type='steel', price=3600, unit='each', stock='in', added='2026-07-04',
         img='charcoal-steel-louvre-cladding-panel-3x4-grid-residential-yard',
         desc='Charcoal steel louvre panel for screening, gates and cladding.'),
    # Outdoor
    dict(id='custom-smoker', name='Custom-built smoker', type='outdoor', price=12500, unit='each', stock='in', added='2026-11-28',
         img='custom-built-smoker-dimensions-spec-sheet',
         desc='Heavy-duty steel offset smoker: 2000 mm long, 1200 mm main chamber, separate firebox and chimney.'),
    dict(id='glass-canopy', name='Glass flat-roof canopy', type='outdoor', price=14000, unit='from', stock='out', added='2026-06-02',
         img='glass-flat-roof-canopy-white-frame-exterior-wimva-project',
         desc='White-framed glass canopy for entrances and patios.'),
]

# Made-to-measure products show a "from" price: the final price depends on size and type.
BASIS = {
    'windows': 'Price depends on the width and height, the window type, the glass and the frame colour.',
    'doors': 'Price depends on the opening size, the door type, the number of panels and the glass.',
    'patio': 'Price depends on the length and height of the area, the glass, and the doors and windows you choose.',
    'glass': 'Price depends on the length or height, the glass thickness and the fittings.',
    'steel': 'Price depends on the size, the roof sheeting and the finish.',
    'outdoor': 'Price depends on the size you need.',
}
FIXED = {'louvre-panel', 'custom-smoker'}   # standard items with one set price
for _p in PRODUCTS:
    if _p['unit'] == 'from':
        _p['unit'] = 'each'
    _p['from'] = _p['id'] not in FIXED
    _p['basis'] = BASIS[_p['type']] if _p['from'] else 'Standard size, fixed price.'
