import stairs from '../assets/photos/beige-staircase-white-balusters.jpg'
import deck from '../assets/photos/gray-painted-deck.jpg'
import trowel from '../assets/photos/joint-compound-on-trowel.jpg'
import farmhouse from '../assets/photos/light-blue-farmhouse.jpg'
import painter from '../assets/photos/painter-rolling-by-door-frame.jpg'
import kitchen from '../assets/photos/white-kitchen-blue-island.jpg'
import office from '../assets/photos/white-office-floor.jpg'

export const services = [
  {
    slug: 'interior-painting',
    name: 'Interior painting',
    scope: 'Walls, ceilings, closets',
    description:
      'We cover the floors, move the furniture, and fix the dents and nail holes before the first coat. Walls and ceilings get even coverage and a sharp line where they meet the trim.',
    photo: painter,
    alt: 'Painter in a cap rolling a wall next to a door frame',
    includes: [
      'Bedrooms, living areas, and hallways',
      'Ceilings and closets',
      'Stains sealed before painting',
      'Touch-ups and cleanup at the end',
    ],
  },
  {
    slug: 'exterior-painting',
    name: 'Exterior painting',
    scope: 'Siding, stucco, brick',
    description:
      "Sun, rain, and old paint all work against a new coat. We wash the house, scrape off the loose paint, prime the bare spots, and caulk the gaps. Then we paint when the weather's right.",
    photo: farmhouse,
    alt: 'Two-story home with light blue board and batten siding and white trim',
    includes: [
      'Siding, stucco, and brick',
      'Soffits, fascia, and shutters',
      'Porches and garage doors',
      'Window and door trim',
    ],
  },
  {
    slug: 'cabinet-painting',
    name: 'Cabinet painting',
    scope: 'Kitchens, baths, built-ins',
    description:
      'A new finish costs a lot less than new cabinets. We take the doors off, clean and sand every surface, and use primer and enamel made for cabinets, so the finish is smooth and easy to wipe down.',
    photo: kitchen,
    alt: 'White kitchen cabinets with a light blue island',
    includes: [
      'Kitchens, bathrooms, and built-ins',
      'Doors, drawer fronts, and cabinet boxes',
      'Doors labeled so they go back where they were',
      'Hardware put back or swapped out',
    ],
  },
  {
    slug: 'trim-and-doors',
    name: 'Trim and doors',
    scope: 'Baseboards, crown, casings',
    description:
      'Crisp trim makes the whole room look finished. We sand out the old brush marks, caulk the joints, and leave a smooth coat that holds up to shoes, vacuums, and fingerprints.',
    photo: stairs,
    alt: 'Staircase with white balusters, a white newel post, and painted trim',
    includes: [
      'Baseboards and crown molding',
      'Window and door casings',
      'Interior doors',
      'Front doors',
    ],
  },
  {
    slug: 'decks-and-fences',
    name: 'Decks and fences',
    scope: 'Stain, seal, repaint',
    description:
      'Wood dries out, grays, and splits when it sits in the weather. We wash it, sand the rough boards, and finish it with stain or solid color, depending on the wood and the look you want.',
    photo: deck,
    alt: 'Backyard deck with steps and railings painted gray',
    includes: [
      'Washing and sanding',
      'Clear, semi-transparent, or solid stain',
      'Railings, stairs, and pergolas',
      'Fences and gates',
    ],
  },
  {
    slug: 'drywall-repair',
    name: 'Drywall repair',
    scope: 'Holes, cracks, water stains',
    description:
      "Paint won't hide a bad wall. We patch the holes, retape cracked seams, and match the texture so the repair blends in once it's painted.",
    photo: trowel,
    alt: 'Hands loading joint compound onto a trowel beside a white wall',
    includes: [
      'Dents, nail pops, and holes',
      'Cracks over doors and windows',
      'Water stains sealed',
      'Smooth and textured surfaces',
    ],
  },
  {
    slug: 'commercial-painting',
    name: 'Commercial painting',
    scope: 'Offices, shops, rentals',
    description:
      'We paint offices, storefronts, and rental units, and plan the work around your hours so you can keep the doors open.',
    photo: office,
    alt: 'Open office floor with freshly painted white walls and columns',
    includes: [
      'Evening and weekend work available',
      'Rentals repainted between tenants',
      'Low-odor paint for occupied spaces',
      'Hallways and common areas',
    ],
  },
]
